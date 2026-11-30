import { copyFileSync, createReadStream, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";

import siteReviewMedia from "./src/site-review-media.json";
import mediaManifest from "./release/v62.media.v1.json";
import { releaseMediaPrefix } from "./src/release-media";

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
  return join(process.env.ISFD_REVIEW_MEDIA_DIR ?? "docs/review/experience-v5/local-media", name);
}

function directorMedia(): Plugin {
  return {
    name: "isfd-director-build-media",
    apply: "build",
    configResolved(config) {
      if (isDirectorBuild && process.env.VITE_ISFD_INDEX_POLICY === "public") {
        throw new Error("Director builds require the preview index policy.");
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
  const files = mediaManifest.assets
    .filter(({ input }) => input === "archive")
    .map(({ hostingerPath }) => hostingerPath.slice(releaseMediaPrefix.length));
  let client = false;
  return {
    name: "isfd-release-candidate-media",
    apply: "build",
    configResolved(config) {
      if (isDirectorBuild) throw new Error("Release and director build modes are mutually exclusive.");
      client = !config.build.ssr;
      if (!client) return;
      for (const name of files) {
        if (!statSync(join(".release-media", name), { throwIfNoEntry: false })?.size) {
          throw new Error(`Missing release derivative: ${name}`);
        }
      }
    },
    writeBundle(options) {
      if (!client || !options.dir) return;
      const destination = join(options.dir, releaseMediaPrefix.slice(1));
      mkdirSync(destination, { recursive: true });
      for (const name of files) copyFileSync(join(".release-media", name), join(destination, name));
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
          ? join(process.env.ISFD_REVIEW_GALLERY_DIR ?? "docs/v6-site-content-review/assets", integrationName)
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

function v8ReviewAssets(): Plugin {
  const photograph = /^(?:(?:encounter|portrait|conversation|foyer|award|screening|speaker)-(?:640|1280)|soft-landing-(?:480|800|1000|mobile)|afterparty-reference-(?:640|1440|mobile)|taxidrivers-cover-[1-6]|films-audience-(?:640|1280|1920)|festival-critique-collage-(?:660|1320|2172)|taxidrivers-gallery-(?:cinematic|contemporary)-(?:640|1200|1672)|taxidrivers-gallery-archive-(?:640|1200|1536))\.webp$/;
  const cinema = /^(?:(?:cameraman|ceremony(?:-cut)?|discussion|audience|gathering|finale|turntable)-poster\.webp|turntable-(?:quarter|back|three-quarter)\.webp|(?:lichtblick-exterior|acud-entrance)-(?:480|1120)\.webp|(?:cameraman-medium-(?:720|540)|cameraman-preview|audience-loop|discussion-excerpt|ceremony-excerpt|gathering-excerpt|ceremony-finale|ceremony-cut|cameraman-turntable)\.mp4)$/;
  return {
    name: "v8-review-assets",
    configurePreviewServer(server) {
      const photos = process.env.VITE_ISFD_V8_PHOTO_REVIEW === "1";
      const movies = process.env.VITE_ISFD_V8_MEDIA_REVIEW === "1";
      if ((photos || movies) && server.config.preview.host !== "127.0.0.1") {
        throw new Error("Start private V8 media review with --host 127.0.0.1.");
      }
      server.middlewares.use((request, response, next) => {
        const match = /^\/__(v8_photo_review|v8_media_review)\/([^/?]+)(?:\?.*)?$/.exec(request.url ?? "");
        if (!match) return next();
        const [, group, name] = match;
        const photo = group === "v8_photo_review";
        const allowed = photo ? photos && photograph.test(name) : movies && cinema.test(name);
        if (!allowed || !/^127\.0\.0\.1(?::\d+)?$/.test(request.headers.host ?? "") ||
            request.socket.remoteAddress !== "127.0.0.1" || !["GET", "HEAD"].includes(request.method ?? "")) {
          response.writeHead(404).end();
          return;
        }
        const path = join(photo ? ".v8-review-media" : ".v8-cinematic-media", name);
        const file = statSync(path, { throwIfNoEntry: false });
        if (!file?.isFile() || !file.size) {
          response.writeHead(404).end();
          return;
        }
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "");
        const start = range?.[1] ? Number(range[1]) : range?.[2] ? Math.max(0, file.size - Number(range[2])) : 0;
        const end = range?.[1] && range[2] ? Math.min(file.size - 1, Number(range[2])) : file.size - 1;
        if (request.headers.range && ((!range?.[1] && !range?.[2]) || start > end || start >= file.size)) {
          response.writeHead(416, { "Content-Range": `bytes */${file.size}` }).end();
          return;
        }
        response.writeHead(range ? 206 : 200, {
          "Content-Type": name.endsWith(".mp4") ? "video/mp4" : "image/webp",
          "Content-Length": end - start + 1,
          "Cache-Control": "private, no-store",
          ...(range ? { "Content-Range": `bytes ${start}-${end}/${file.size}` } : {}),
          "Accept-Ranges": "bytes",
          "X-Robots-Tag": "noindex, nofollow",
        });
        if (request.method === "HEAD") response.end();
        else {
          const stream = createReadStream(path, { start, end });
          stream.on("error", () => response.destroy());
          response.on("close", () => stream.destroy());
          stream.pipe(response);
        }
      });
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [v8ReviewAssets(), localReviewMedia(), directorMedia(), ...(isReleaseCandidate ? [releaseMedia()] : [])],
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
        "**/.v8-review-media/**",
        "**/.v8-cinematic-media/**",
        "**/docs/review/experience-v5/**",
        "**/docs/v6-site-content-review/**",
        "**/docs/v5-editorial-rivista/**",
      ],
    },
  },
});
