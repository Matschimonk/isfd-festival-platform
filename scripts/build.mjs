import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, fixturePath, listFiles, mediaPath, normalizedOrigin, root, shaFile, snapshot, validateBuildInputs } from "./release-inputs.mjs";

const baselineOrigin = "https://italyshortfilmdays2027.rawdrivers.org";
const target = process.env.ISFD_BUILD_TARGET ?? "local-review";
const indexPolicy = process.env.VITE_ISFD_INDEX_POLICY ?? "preview";
const origin = normalizedOrigin(process.env.VITE_SITE_ORIGIN ?? baselineOrigin);
if (!["local-review", "staging", "production-candidate"].includes(target) ||
    !["preview", "public"].includes(indexPolicy) ||
    (indexPolicy === "public" && (target !== "production-candidate" || !process.env.VITE_SITE_ORIGIN))) {
  throw new Error("Public indexing requires production-candidate and an explicit HTTPS origin");
}
if (process.env.VITE_ISFD_DIRECTOR_BUILD === "1") {
  throw new Error("Use the legacy Vite review entry point for a director-only build");
}

const photoReview = process.env.VITE_ISFD_V8_PHOTO_REVIEW === "1";
const mediaReview = process.env.VITE_ISFD_V8_MEDIA_REVIEW === "1";
if ((photoReview || mediaReview) && (target !== "local-review" || indexPolicy !== "preview")) {
  throw new Error("Uncleared media is available only in local-review preview builds");
}
const stampPath = join(root, ".prerender/build-info.json");
rmSync(stampPath, { force: true });
validateBuildInputs({ withMedia: true });
const release = {
  codeSha: git("rev-parse", "HEAD"),
  photoReview,
  mediaReview,
  nodeVersion: process.versions.node,
  sourceTreeClean: !git("status", "--porcelain"),
  contentSnapshotId: snapshot.snapshotId,
  contentSnapshotSha256: shaFile(fixturePath),
  mediaManifestSha256: shaFile(mediaPath),
  target,
  origin,
  indexPolicy,
};

const env = { ...process.env, VITE_ISFD_RELEASE_CANDIDATE: "1", VITE_SITE_ORIGIN: origin, VITE_ISFD_INDEX_POLICY: indexPolicy };
const run = (path, ...args) => execFileSync(process.execPath, [path, ...args], { cwd: root, env, stdio: "inherit" });
run("node_modules/typescript/bin/tsc", "--noEmit");
run("node_modules/vite/bin/vite.js", "build");
run("node_modules/vite/bin/vite.js", "build", "--ssr", "src/prerender.tsx", "--target", "node20", "--outDir", ".prerender");
run(".prerender/prerender.js");
const assets = readFileSync(join(root, "dist/index.html"), "utf8");
if (!assets.includes('name="robots"')) throw new Error("Prerendered home metadata missing");
const dist = join(root, "dist");
const distHashes = Object.fromEntries(listFiles(dist).map((path) => [path, shaFile(join(dist, path))]));
writeFileSync(stampPath, JSON.stringify({ ...release, distHashes }, null, 2) + "\n");
