import { constants, copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readJson } from "./validate-content.mjs";
import {
  baselineCommit, fixturePath, git, listFiles, media, mediaPath, normalizedOrigin, requireCondition,
  root, routes, sha256, shaFile, shaPattern, snapshot, validateManifest, verifyFile,
} from "./release-inputs.mjs";

const baselineOrigin = "https://italyshortfilmdays2027.rawdrivers.org";
const assetPaths = new Map(media.assets.map((asset) => [asset.hostingerPath.slice(1), asset]));
const routePaths = new Map(routes.routes.map((route) => [route.file, route]));
const bundlePaths = new Map(routes.bundles.map((bundle) => [bundle.path, bundle]));
const clientPath = /^assets\/index-[A-Za-z0-9_-]+\.js$/;
const json = (value) => JSON.stringify(value, null, 2) + "\n";

function verifySite(directory, metadata, { baseline = false, hasBuildSitemap = false } = {}) {
  const { indexPolicy, origin } = metadata;
  const files = listFiles(directory);
  const clients = files.filter((path) => clientPath.test(path));
  requireCondition(clients.length === 1, "Expected one client bundle");
  const needsSitemap = hasBuildSitemap || indexPolicy === "public";
  const expected = [
    ...assetPaths.keys(), ...routePaths.keys(),
    ...routes.bundles.map(({ path }) => path).filter((path) => !clientPath.test(path)),
    ...clients, ...(needsSitemap ? ["sitemap.xml"] : []),
  ].sort();
  requireCondition(JSON.stringify(files) === JSON.stringify(expected), "Files differ from the exact V6.2 allowlist");
  for (const [path, entry] of assetPaths) verifyFile(join(directory, path), entry);
  for (const bundle of routes.bundles) {
    if (baseline || !clientPath.test(bundle.path)) verifyFile(join(directory, bundle.path), bundle);
  }

  for (const [path, route] of routePaths) {
    const html = readFileSync(join(directory, path), "utf8");
    const alias = path.split("/")[1] === "journal" && path.split("/").length === 4;
    const robots = indexPolicy === "preview" ? "noindex,nofollow" : alias ? "noindex,follow" : "index,follow";
    requireCondition(html.includes(`name="robots" content="${robots}"`) &&
      html.includes(`src="/${clients[0]}"`), `Invalid robots or client reference: ${path}`);
    if (baseline) {
      requireCondition(sha256(html) === route.sha256, `Unexpected baseline page bytes: ${path}`);
      continue;
    }
    const normalized = html.replace(`src="/${clients[0]}"`, 'src="/assets/[client].js"')
      .replaceAll(origin, baselineOrigin)
      .replace(`name="robots" content="${robots}"`, 'name="robots" content="noindex,nofollow"');
    requireCondition(sha256(normalized) === route.paritySha256, `Rendered page differs from V6.2: ${path}`);
  }
  if (needsSitemap) {
    const xml = readFileSync(join(directory, "sitemap.xml"), "utf8");
    const expectedUrls = routes.routes.filter(({ path }) => path !== "/" && !/^\/(it|de|en)\/journal\/[^/]+\/$/.test(path));
    const actualUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
    requireCondition(JSON.stringify(actualUrls) === JSON.stringify(expectedUrls.map(({ path }) => origin + path).sort()),
      "Sitemap includes missing or unpublished URLs");
  }
  return files;
}

function verifyBuildInfo() {
  const metadata = readJson(join(root, ".prerender/build-info.json"));
  requireCondition(!metadata.photoReview && !metadata.mediaReview, "Media review builds cannot be packaged for release");
  requireCondition(metadata.sourceTreeClean && !git("status", "--porcelain") &&
    git("rev-parse", "HEAD") === metadata.codeSha, "Package requires a clean checkout of the exact built commit");
  requireCondition(metadata.contentSnapshotSha256 === shaFile(fixturePath) && metadata.mediaManifestSha256 === shaFile(mediaPath),
    "A versioned build input changed");
  const { distHashes, ...details } = metadata;
  const dist = join(root, "dist");
  const files = listFiles(dist);
  requireCondition(files.length === Object.keys(distHashes).length &&
    files.every((path) => Object.hasOwn(distHashes, path) && distHashes[path] === shaFile(join(dist, path))),
  "Build output changed after generation");
  return details;
}

function freshDirectory(destination, build) {
  const scratch = mkdtempSync(join(dirname(destination), ".isfd-release-"));
  try {
    // Reserve the name without removing an existing release.
    mkdirSync(destination);
    try {
      build(scratch);
      renameSync(scratch, destination);
    } catch (error) {
      rmdirSync(destination);
      throw error;
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function copyEntry(from, to, expected) {
  const destination = join(to, expected.path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(from, expected.path), destination, constants.COPYFILE_EXCL);
  verifyFile(destination, expected);
}

function classify(path) {
  if (path === "index.html") return "root";
  if (assetPaths.has(path)) return "media";
  if (bundlePaths.has(path) || clientPath.test(path)) return "bundle";
  if (path === "sitemap.xml") return "sitemap";
  if (routePaths.has(path)) return "page";
  throw new Error(`Unknown release path: ${path}`);
}

function packageRelease(destination, baselineDirectory) {
  const baseline = Boolean(baselineDirectory);
  const source = baselineDirectory ?? join(root, "dist");
  const metadata = baseline
    ? {
      codeSha: baselineCommit, sourceTreeClean: true, contentSnapshotId: snapshot.snapshotId,
      contentSnapshotSha256: shaFile(fixturePath), mediaManifestSha256: shaFile(mediaPath),
      target: "baseline-recovery", origin: baselineOrigin, indexPolicy: "preview",
    }
    : verifyBuildInfo();
  validateManifest();
  const files = verifySite(source, metadata, { baseline, hasBuildSitemap: !baseline })
    .filter((path) => path !== "sitemap.xml" || metadata.indexPolicy === "public")
    .map((path) => {
      const bytes = readFileSync(join(source, path));
      return { path, type: classify(path), bytes: bytes.length, sha256: sha256(bytes) };
    });
  const manifest = { schemaVersion: 1, ...metadata, baselineCommit, files };
  freshDirectory(destination, (scratch) => {
    const site = join(scratch, "site");
    for (const entry of files) copyEntry(source, site, entry);
    writeFileSync(join(scratch, "release-manifest.json"), json(manifest));
  });
  console.log(`Packaged ${files.length} verified files (${metadata.target}), manifest SHA-256 ${shaFile(join(destination, "release-manifest.json"))}`);
}

export function assertMediaEligible(assets, ledger, now = Date.now()) {
  const timestamp = Date.parse(ledger.asOf);
  requireCondition(ledger.schemaVersion === 1 && Array.isArray(ledger.withdrawn) &&
    typeof ledger.asOf === "string" && Number.isFinite(timestamp) && timestamp <= now, "Invalid current rights ledger");
  for (const item of ledger.withdrawn) {
    requireCondition(item && typeof item === "object" && Object.keys(item).length > 0 &&
      Object.entries(item).every(([key, value]) => ({
        assetId: /^[a-z0-9][a-z0-9-]+$/, hostingerPath: /^\/(images|v61-media|media)\//, sha256: shaPattern,
      })[key]?.test(value) && typeof value === "string"), "Malformed withdrawal entry");
  }
  const withdrawn = {
    ids: new Set(ledger.withdrawn.map((item) => item.assetId)),
    paths: new Set(ledger.withdrawn.map((item) => item.hostingerPath)),
    digests: new Set(ledger.withdrawn.map((item) => item.sha256)),
  };
  for (const asset of assets) {
    const expires = asset.rights.expiresAt === null ? Infinity : Date.parse(asset.rights.expiresAt);
    requireCondition(asset.rights.status === "approved" && expires > now &&
      !withdrawn.ids.has(asset.id) && !withdrawn.paths.has(asset.hostingerPath) && !withdrawn.digests.has(asset.sha256),
    `Withdrawn, expired or unapproved media: ${asset.hostingerPath}`);
  }
}

function rehearse(mode, artifact, digest, ledgerPath, name) {
  requireCondition(shaPattern.test(digest) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name ?? ""), "An expected manifest digest and a rehearsal name are required");
  validateManifest();
  const manifestPath = join(artifact, "release-manifest.json");
  requireCondition(shaFile(manifestPath) === digest, "Release manifest does not match the reviewed digest");
  const manifest = readJson(manifestPath);
  requireCondition(manifest.schemaVersion === 1 && manifest.baselineCommit === baselineCommit &&
    manifest.origin === normalizedOrigin(manifest.origin) && /^[a-f0-9]{40}$/.test(manifest.codeSha) &&
    manifest.mediaManifestSha256 === shaFile(mediaPath) && manifest.contentSnapshotSha256 === shaFile(fixturePath) &&
    ["local-review", "staging", "production-candidate", "baseline-recovery"].includes(manifest.target) &&
    (manifest.indexPolicy === "preview" || (manifest.indexPolicy === "public" && manifest.target === "production-candidate")),
  "Unexpected release metadata");
  const isBaseline = manifest.target === "baseline-recovery";
  requireCondition(mode === "rollback" || !isBaseline, "Use rollback mode to rehearse a baseline recovery");
  const site = join(artifact, "site");
  const paths = verifySite(site, manifest, { baseline: isBaseline });
  requireCondition(JSON.stringify(manifest.files.map(({ path }) => path)) === JSON.stringify(paths), "Release manifest file set mismatch");
  for (const entry of manifest.files) {
    requireCondition(classify(entry.path) === entry.type, `Invalid phase assignment for ${entry.path}`);
    verifyFile(join(site, entry.path), entry);
  }
  const ledger = readJson(ledgerPath);
  assertMediaEligible(media.assets, ledger);
  const rehearsal = join(root, ".release-rehearsal");
  mkdirSync(rehearsal, { recursive: true });
  listFiles(rehearsal);
  freshDirectory(join(rehearsal, name), (scratch) => {
    const stage = join(scratch, "site");
    const phases = ["media", "bundle", "page", "sitemap", "root"];
    const checks = phases.map((phase) => {
      const entries = manifest.files.filter((entry) => entry.type === phase);
      for (const entry of entries) copyEntry(site, stage, entry);
      return { phase, verifiedFiles: entries.length };
    });
    assertMediaEligible(media.assets, readJson(ledgerPath));
    writeFileSync(join(scratch, "rehearsal.json"), json({ mode, manifestSha256: digest, phases: checks }));
  });
  console.log(`${mode}: ${paths.length} verified files staged locally, media first and root last`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [mode, ...args] = process.argv.slice(2);
    if (mode === "package" && args.length <= 1) packageRelease(resolve(args[0] ?? ".release-artifact"));
    else if (mode === "package-baseline" && args.length === 2) packageRelease(resolve(args[1]), resolve(args[0]));
    else if (["stage", "rollback"].includes(mode) && args.length === 4) rehearse(mode, ...args);
    else throw new Error("Usage: package [OUTPUT] | package-baseline V62_DIRECTORY OUTPUT | stage/rollback ARTIFACT SHA256 RIGHTS_LEDGER NAME");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
