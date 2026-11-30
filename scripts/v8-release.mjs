import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import {
  baselineCommit, fixturePath, git, listFiles, media, mediaPath, requireCondition, root,
  routes, shaFile, shaPattern, snapshot, validateBuildInputs, verifyFile,
} from "./release-inputs.mjs";

const target = {
  origin: "https://dear-darkgreen-goose-89.hostingersite.com",
  documentRoot: "~/domains/dear-darkgreen-goose-89.hostingersite.com/public_html",
};
const filesByRoute = new Map(routes.routes.map((entry) => [entry.file, entry]));
const approvedMedia = new Map(media.assets.map((asset) => [asset.hostingerPath.slice(1), asset]));
const fontFiles = new Map(routes.bundles.filter(({ path }) => /\.(woff2?|ttf)$/.test(path))
  .map((entry) => [entry.path, entry]));
const generated = /^assets\/[a-zA-Z0-9_-]+-[a-zA-Z0-9_-]+\.(js|css)$/;
const reviewReference = /\/__(?:v8_(?:photo|media)_review|isfd_local_review)\/|\/director-media\//;
const json = (value) => JSON.stringify(value, null, 2) + "\n";
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

function fileType(file) {
  if (approvedMedia.has(file)) return "media";
  if (fontFiles.has(file) || generated.test(file)) return "bundle";
  if (filesByRoute.has(file)) return file === "index.html" ? "root" : "page";
  throw new Error(`Unexpected V8 staging file: ${file}`);
}

function verifyMarkup(markup, route, available) {
  const canonicalPath = route.path === "/" ? "/en/" : route.path;
  requireCondition(markup.includes(`<html lang="${route.locale}"`) &&
    markup.includes('<meta name="robots" content="noindex,nofollow" />') &&
    markup.includes(`<link rel="canonical" href="${target.origin}${canonicalPath}" />`) &&
    markup.includes('<div id="root"><'), `Invalid prerender metadata: ${route.file}`);
  for (const locale of ["en", "it", "de"]) {
    const alternate = canonicalPath.replace(/^\/[a-z]{2}\//, `/${locale}/`);
    requireCondition(markup.includes(`hreflang="${locale}" href="${target.origin}${alternate}"`),
      `Missing ${locale} alternate: ${route.file}`);
  }
  requireCondition(!reviewReference.test(markup), `Review media reference: ${route.file}`);
  const references = [
    ...Array.from(markup.matchAll(/\b(?:href|src|poster)="([^"]*)"/g), (match) => match[1]),
    ...Array.from(markup.matchAll(/\bsrcSet="([^"]*)"/gi), (match) => match[1])
      .flatMap((set) => set.split(",").map((url) => url.trim().split(/\s+/)[0])),
  ];
  for (const reference of references) {
    if (!reference.startsWith("/") && !reference.startsWith(target.origin + "/")) continue;
    const url = new URL(reference.replaceAll("&amp;", "&"), target.origin);
    if (url.origin !== target.origin) continue;
    const path = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    requireCondition(available.has(path.slice(1)), `Missing local path ${path} in ${route.file}`);
  }
}

function checkSite(directory, files) {
  const available = new Set(files);
  for (const expected of [...filesByRoute.keys(), ...approvedMedia.keys(), ...fontFiles.keys()]) {
    requireCondition(available.has(expected), `Required staging file missing: ${expected}`);
  }
  requireCondition(files.some((file) => /^assets\/index-.*\.js$/.test(file)) &&
    files.some((file) => /^assets\/index-.*\.css$/.test(file)), "Missing V8 client bundles");
  for (const path of files) {
    const entry = approvedMedia.get(path) ?? fontFiles.get(path);
    if (entry) verifyFile(join(directory, path), entry);
    if (generated.test(path)) {
      const source = readFileSync(join(directory, path), "utf8");
      requireCondition(!reviewReference.test(source), `Private review reference in bundle: ${path}`);
    }
    const route = filesByRoute.get(path);
    if (route) verifyMarkup(readFileSync(join(directory, path), "utf8"), route, available);
  }
}

function packageStage(destination) {
  const build = readJson(join(root, ".prerender/build-info.json"));
  requireCondition(!build.photoReview && !build.mediaReview && build.sourceTreeClean &&
    git("rev-parse", "HEAD") === build.codeSha && !git("status", "--porcelain"),
    "A clean checkout and a build with both private review modes disabled are required");
  requireCondition(build.target === "staging" && build.origin === target.origin && build.indexPolicy === "preview" &&
    /^22\./.test(build.nodeVersion) && build.contentSnapshotSha256 === shaFile(fixturePath) &&
    build.mediaManifestSha256 === shaFile(mediaPath), "Unexpected V8 staging build inputs");
  validateBuildInputs({ withMedia: true });
  const dist = join(root, "dist");
  const input = listFiles(dist);
  requireCondition(input.length === Object.keys(build.distHashes).length && input.every((file) =>
    build.distHashes[file] === shaFile(join(dist, file))), "Build output changed since prerender");
  const files = input.filter((file) => file !== "sitemap.xml");
  const inventory = files.map((path) => {
    const type = fileType(path);
    return { path, type, bytes: readFileSync(join(dist, path)).length, sha256: build.distHashes[path] };
  });
  checkSite(dist, files);
  const manifest = {
    schemaVersion: 1, release: "ISFD V8", codeSha: build.codeSha, cleanTree: true,
    nodeVersion: build.nodeVersion, packageLockSha256: shaFile(join(root, "package-lock.json")),
    contentSnapshotId: snapshot.snapshotId, contentSnapshotSha256: build.contentSnapshotSha256,
    v62RecoveryCommit: baselineCommit, approvedMediaManifestSha256: build.mediaManifestSha256,
    origin: target.origin, documentRoot: target.documentRoot, target: "staging", indexPolicy: "preview",
    excluded: ["sitemap.xml", "private Briscoli photography", "new cinematic excerpts and original trailers", "local venue derivatives", "publishing gateway and credentials"],
    routes: routes.routes.map(({ path, file, locale }) => ({ path, file, locale })),
    approvedMedia: media.assets.map(({ id, hostingerPath, sha256, credit, rights }) => ({ id, hostingerPath, sha256, credit, rights })),
    files: inventory,
  };

  const temporary = mkdtempSync(join(dirname(destination), ".isfd-release-"));
  try {
    const site = join(temporary, "site");
    for (const entry of inventory) {
      const path = join(site, entry.path);
      mkdirSync(dirname(path), { recursive: true });
      copyFileSync(join(dist, entry.path), path);
      verifyFile(path, entry);
    }
    writeFileSync(join(temporary, "release-manifest.json"), json(manifest));
    mkdirSync(destination); // Refuse to replace an existing candidate.
    try {
      renameSync(temporary, destination);
    } catch (error) {
      rmSync(destination, { recursive: false });
      throw error;
    }
  } finally {
    rmSync(temporary, { force: true, recursive: true });
  }
  console.log(`V8 staging: ${files.length} files · manifest SHA-256 ${shaFile(join(destination, "release-manifest.json"))}`);
}

function verifyStage(directory, digest) {
  const manifestPath = join(directory, "release-manifest.json");
  requireCondition(shaPattern.test(digest) && shaFile(manifestPath) === digest, "Unexpected staging manifest digest");
  const manifest = readJson(manifestPath);
  requireCondition(manifest.target === "staging" && manifest.indexPolicy === "preview" && manifest.origin === target.origin &&
    manifest.documentRoot === target.documentRoot && manifest.cleanTree === true && /^[0-9a-f]{40}$/.test(manifest.codeSha) &&
    manifest.approvedMediaManifestSha256 === shaFile(mediaPath) && manifest.contentSnapshotSha256 === shaFile(fixturePath),
    "Unexpected staging manifest metadata");
  const site = join(directory, "site");
  const files = listFiles(site);
  requireCondition(files.length === manifest.files.length && files.every((file, index) => file === manifest.files[index].path),
    "Staging file set changed");
  for (const entry of manifest.files) {
    requireCondition(fileType(entry.path) === entry.type, `Invalid staging file type: ${entry.path}`);
    verifyFile(join(site, entry.path), entry);
  }
  checkSite(site, files);
  console.log(`Verified ${files.length} staging files and ${filesByRoute.size} localized/root pages`);
}

try {
  const [mode, path, digest] = process.argv.slice(2);
  requireCondition(path, "Usage: node scripts/v8-release.mjs package OUTPUT | verify PACKAGE MANIFEST_SHA256");
  if (mode === "package" && !digest && !existsSync(path)) packageStage(resolve(path));
  else if (mode === "verify" && digest) verifyStage(resolve(path), digest);
  else throw new Error("Expected a new package path or an existing package and exact manifest digest");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
