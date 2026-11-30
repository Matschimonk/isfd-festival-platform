import { copyFileSync, createReadStream, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

import siteReviewMedia from "./src/site-review-media.json";
import { releaseGalleryFiles, releaseLocalFiles, releaseMediaPrefix } from "./src/release-media";

const reviewPrefix = "/__isfd_local_review/";
const mediaTypes: Record<string, string> = {
  "hero.mp4": "video/mp4",
  "hero.webm": "video/webm",
  "trailer.mp4": "video/mp4",
};
for (const name of [
  "hero-poster", "a-domani", "confessione", "playing-god", "fiji", "fantasmi",
  "maestrale", "trophy-day", "trophy-night", "journal-audience", "journal-cellerino",
  "archive-poster",
]) {
  mediaTypes[`${name}.webp`] = "image/webp";
  mediaTypes[`${name}-small.webp`] = "image/webp";
}

// Available only from the loopback review server, outside the director build allowlist.
const pilotMediaTypes: Record<string, string> = {
  "pilot-festival-preview.mp4": "video/mp4",
  "pilot-festival-poster.webp": "image/webp",
  "archive-short-opening.webp": "image/webp",
  "archive-short-full.mp4": "video/mp4",
};

const isDirectorBuild = process.env.VITE_ISFD_DIRECTOR_BUILD === "1";
const directorOutput = "docs/review/experience-v5/director-build";
const isReleaseCandidate = process.env.VITE_ISFD_RELEASE_CANDIDATE === "1";

function mediaPath(name: string) {
  return fileURLToPath(new URL(`./docs/review/experience-v5/local-media/${name}`, import.meta.url));
}

function directorMedia(): Plugin {
  return {
    name: "isfd-director-build-media",
    apply: "build",
    configResolved(config) {
      if (isDirectorBuild && process.env.VITE_PRESENTATION_PREVIEW !== "1") {
        throw new Error("Use VITE_PRESENTATION_PREVIEW=1 with a director preview build.");
      }
      if (isDirectorBuild && !config.build.ssr) {
        for (const name of Object.keys(mediaTypes)) {
          if (!statSync(mediaPath(name), { throwIfNoEntry: false })?.size) {
            throw new Error(`Missing director preview media: ${name}`);
          }
        }
      }
    },
    writeBundle(options) {
      if (!isDirectorBuild || options.dir !== directorOutput && !options.dir?.endsWith(`/${directorOutput}`)) return;
      const destination = join(options.dir, "director-media");
      mkdirSync(destination, { recursive: true });
      for (const name of Object.keys(mediaTypes)) {
        copyFileSync(mediaPath(name), join(destination, name));
      }
    },
  };
}

function releaseMedia(): Plugin {
  const files = [
    ...releaseLocalFiles.map((name) => ({ name, from: mediaPath(name) })),
    ...releaseGalleryFiles.map((name) => ({
      name,
      from: fileURLToPath(new URL(`./docs/v6-site-content-review/assets/${name}`, import.meta.url)),
    })),
  ];
  let client = false;
  return {
    name: "isfd-release-candidate-media",
    apply: "build",
    configResolved(config) {
      if (isDirectorBuild || process.env.VITE_PRESENTATION_PREVIEW !== "1") {
        throw new Error("Build the V6.1 candidate with VITE_PRESENTATION_PREVIEW=1 and without director-build media.");
      }
      client = !config.build.ssr;
      if (!client) return;
      for (const { name, from } of files) {
        if (!statSync(from, { throwIfNoEntry: false })?.size) {
          throw new Error(`Missing V6.1 candidate derivative: ${name}`);
        }
      }
    },
    writeBundle(options) {
      if (!client || !options.dir) return;
      const destination = join(options.dir, releaseMediaPrefix.slice(1));
      mkdirSync(destination, { recursive: true });
      for (const { name, from } of files) copyFileSync(from, join(destination, name));
    },
  };
}

function localReviewMedia(): Plugin {
  return {
    name: "isfd-local-review-media",
    apply: "serve",
    configureServer(server) {
      const enabled = process.env.VITE_ISFD_LOCAL_REVIEW === "1";
      if (enabled && server.config.server.host !== "127.0.0.1") {
        throw new Error("Start the ISFD review server with --host 127.0.0.1.");
      }
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0];
        if (!url?.startsWith(reviewPrefix)) return next();
        const name = url.slice(reviewPrefix.length);
        const integrationName = name.startsWith("integration-") ? name.slice("integration-".length) : "";
        const integrationImage = Object.hasOwn(siteReviewMedia, integrationName);
        const type = integrationImage ? "image/webp" : Object.hasOwn(mediaTypes, name) ? mediaTypes[name]
          : Object.hasOwn(pilotMediaTypes, name) ? pilotMediaTypes[name] : undefined;
        if (!enabled || !type ||
            !/^127\.0\.0\.1(?::\d+)?$/.test(req.headers.host ?? "") ||
            req.socket.remoteAddress !== "127.0.0.1" ||
            (req.method !== "GET" && req.method !== "HEAD")) {
          res.writeHead(404).end();
          return;
        }
        const path = integrationImage
          ? fileURLToPath(new URL(`./docs/v6-site-content-review/assets/${integrationName}`, import.meta.url))
          : mediaPath(name);
        const file = statSync(path, { throwIfNoEntry: false });
        if (!file?.isFile() || !file.size) {
          res.writeHead(404).end();
          return;
        }
        let start = 0;
        let end = file.size - 1;
        if (req.headers.range) {
          const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
          if (range && (range[1] || range[2])) {
            start = range[1] ? Number(range[1]) : Math.max(0, file.size - Number(range[2]));
            if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
          } else {
            start = file.size;
          }
          if (start > end || start >= file.size) {
            res.writeHead(416, { "Content-Range": `bytes */${file.size}` }).end();
            return;
          }
          res.setHeader("Content-Range", `bytes ${start}-${end}/${file.size}`);
        }
        res.writeHead(req.headers.range ? 206 : 200, {
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-store",
          "Content-Length": end - start + 1,
          "Content-Type": type,
          "Cross-Origin-Resource-Policy": "same-origin",
          "X-Content-Type-Options": "nosniff",
          "X-Robots-Tag": "noindex, nofollow",
        });
        if (req.method === "HEAD") res.end();
        else {
          const stream = createReadStream(path, { start, end });
          stream.on("error", () => res.destroy());
          res.on("close", () => stream.destroy());
          stream.pipe(res);
        }
      });
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [localReviewMedia(), directorMedia(), ...(isReleaseCandidate ? [releaseMedia()] : [])],
  build: isDirectorBuild ? { outDir: directorOutput } : undefined,
  server: {
    fs: {
      deny: [
        "**/.env",
        "**/.env.*",
        "**/*.{crt,pem}",
        "**/.git/**",
        "**/studio/**",
        "**/source-assets/**",
        "**/docs/review/experience-v5/**",
        "**/docs/v6-site-content-review/**",
        "**/docs/v5-editorial-rivista/**",
      ],
    },
  },
});
