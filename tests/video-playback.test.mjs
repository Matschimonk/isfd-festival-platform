import { test } from "node:test";
import assert from "node:assert/strict";
import { allowsVideoCardHover, allowsVideoPreview, claimPlayback, releasePlayback } from "../src/video-playback.ts";

test("new hover previews replace earlier previews and respect a running turntable", () => {
  const first = {};
  const turntable = {};
  const last = {};
  const stopped = [];
  assert.equal(claimPlayback(first, "preview", () => stopped.push("first")), true);
  assert.equal(claimPlayback(turntable, "turntable", () => stopped.push("turntable")), true);
  assert.equal(claimPlayback(last, "preview", () => stopped.push("last")), false);
  assert.deepEqual(stopped, ["first"]);
  releasePlayback(turntable);
  assert.equal(claimPlayback(last, "preview", () => stopped.push("last")), true);
  releasePlayback(last);
});

test("automatic previews respect motion, data and narrow playback controls", (t) => {
  let reduce = false;
  let saveData = false;
  let wide = true;
  const originals = Object.fromEntries(["document", "navigator", "matchMedia"].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.defineProperties(globalThis, {
    document: { configurable: true, value: { hidden: false } },
    navigator: { configurable: true, get: () => ({ connection: { saveData } }) },
    matchMedia: { configurable: true, value: (query) => ({ matches: query.includes("prefers-reduced-motion") ? !reduce : query.includes("min-width") ? wide : true }) },
  });
  t.after(() => {
    for (const [key, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  assert.equal(allowsVideoPreview(), true);
  assert.equal(allowsVideoCardHover(), true);
  wide = false;
  assert.equal(allowsVideoCardHover(), false);
  assert.equal(allowsVideoPreview(false), true);
  wide = true;
  reduce = true;
  assert.equal(allowsVideoPreview(false), false);
  assert.equal(allowsVideoCardHover(), false);
  reduce = false;
  saveData = true;
  assert.equal(allowsVideoPreview(), false);
});
