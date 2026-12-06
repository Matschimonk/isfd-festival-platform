import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, validateContent } from "./validate-content.mjs";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const fixturePath = join(root, "editorial/v83.snapshot.json");
export const mediaPath = join(root, "release/v62.media.v1.json");
export const media = readJson(mediaPath);
export const routes = readJson(join(root, "release/v62.routes.v1.json"));
export const snapshot = readJson(fixturePath);
export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const shaFile = (path) => sha256(readFileSync(path));
export const shaPattern = /^[a-f0-9]{64}$/;
export const baselineCommit = "12b6ceba6f203a5957a67612a1086004f182cc3f";

export function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

export function normalizedOrigin(value) {
  const url = new URL(value);
  requireCondition(url.protocol === "https:" && !url.username && !url.password &&
    url.pathname === "/" && !url.search && !url.hash, "Site origin must be a bare HTTPS origin");
  return url.origin;
}

export function git(...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
}

export function listFiles(directory, prefix = "") {
  requireCondition(lstatSync(directory).isDirectory(), `Expected a real directory: ${directory}`);
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = prefix + entry.name;
    if (entry.isDirectory()) files.push(...listFiles(join(directory, entry.name), path + "/"));
    else {
      requireCondition(entry.isFile(), `Symlinks and special files are prohibited: ${path}`);
      files.push(path);
    }
  }
  return files.sort();
}

export function validateManifest() {
  requireCondition(routes.schemaVersion === 1 && media.schemaVersion === 1 &&
    routes.baselineCommit === baselineCommit && media.baselineCommit === baselineCommit &&
    media.publicHost === "hostinger" && shaPattern.test(media.archive.sha256), "Unexpected baseline inputs");
  const ids = new Set();
  const paths = new Set();
  for (const asset of media.assets) {
    requireCondition(/^[a-z0-9][a-z0-9-]+$/.test(asset.id) && !ids.has(asset.id), `Duplicate or invalid asset ID: ${asset.id}`);
    const path = asset.hostingerPath;
    requireCondition(/^\/(images|v61-media|media)\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(webp|svg|mp4)$/.test(path) &&
      !paths.has(path), `Duplicate or unsafe asset path: ${path}`);
    const requiredInput = path.startsWith("/v61-media/") ? "archive" : "tracked-public";
    const requiredKind = path.endsWith(".mp4") ? "video" : path.endsWith(".svg") ? "interface" : "image";
    const expires = asset.rights?.expiresAt;
    requireCondition(asset.input === requiredInput && asset.kind === requiredKind &&
      shaPattern.test(asset.sha256) && [asset.bytes, asset.width, asset.height].every((n) => Number.isSafeInteger(n) && n > 0) &&
      asset.credit?.trim() && asset.rights.status === "approved" &&
      (expires === null || (typeof expires === "string" && Number.isFinite(Date.parse(expires)))) &&
      ["it", "de", "en"].every((locale) => Array.isArray(asset.alt[locale]) && asset.alt[locale].every((alt) => typeof alt === "string")),
    `Invalid media metadata: ${path}`);
    ids.add(asset.id);
    paths.add(path);
  }
  requireCondition(paths.size === 131, "Expected the 131 V6.2 media files");
  const routeFiles = new Set();
  for (const route of routes.routes) {
    requireCondition(/^(?:(?:it|de|en)\/(?:[a-z0-9-]+\/){0,2})?index\.html$/.test(route.file) &&
      route.path === "/" + route.file.slice(0, -"index.html".length) && !routeFiles.has(route.file) &&
      route.locale === (route.path.split("/")[1] || "en") &&
      shaPattern.test(route.sha256) && shaPattern.test(route.paritySha256), `Invalid route entry: ${route.file}`);
    routeFiles.add(route.file);
  }
  requireCondition(routeFiles.size === 259, "Expected the 259 V6.2 routes");
}

export function verifyFile(path, expected) {
  const stat = lstatSync(path);
  requireCondition(stat.isFile() && stat.size === expected.bytes && shaFile(path) === expected.sha256,
    `Invalid bytes or SHA-256: ${path}`);
}

export function validateBuildInputs({ withMedia = false } = {}) {
  validateManifest();
  validateContent(snapshot, media.assets);
  if (!withMedia) return;
  const sources = {
    archive: [join(root, ".release-media"), (path) => path.split("/").at(-1)],
    "tracked-public": [join(root, "public"), (path) => path.slice(1)],
  };
  for (const [input, [directory, filename]] of Object.entries(sources)) {
    const files = listFiles(directory);
    const expected = media.assets.filter((asset) => asset.input === input);
    const identity = input === "tracked-public" ? { ...readJson(join(root, "release/v8.5.identity-provenance.json")).publicFiles, ...readJson(join(root, "release/v8.5.editorial-provenance.json")).publicFiles, ...readJson(join(root, "release/v8.6.artqr-provenance.json")).publicFiles, ...readJson(join(root, "release/v8.6.1.artqr-provenance.json")).publicFiles, ...readJson(join(root, "release/v8.6.2.artqr-provenance.json")).publicFiles } : {};
    for (const [path, metadata] of Object.entries(identity)) verifyFile(join(directory, path), metadata);
    requireCondition(files.length === expected.length + Object.keys(identity).length, `Unexpected files in ${directory}`);
    for (const asset of expected) verifyFile(join(directory, filename(asset.hostingerPath)), asset);
  }
}
