// Native and embedded players share one playback slot. An incidental preview
// never interrupts a user-started film or a turntable already in progress.
export type PlaybackMode = "hero" | "ambient" | "preview" | "turntable" | "manual";

let active: { owner: Element; mode: PlaybackMode; stop: () => void } | undefined;
const idleListeners = new Set<() => void>();

export function claimPlayback(owner: Element, mode: PlaybackMode, stop: () => void, explicit = false) {
  const previous = active;
  if (previous && previous.owner !== owner) {
    const occupied = previous.mode === "manual" || previous.mode === "turntable";
    if (mode === "hero" || mode === "ambient" || (occupied && mode !== "manual" && !explicit)) return false;
  }
  active = { owner, mode, stop };
  if (previous?.owner !== owner) previous?.stop();
  return true;
}

export function releasePlayback(owner: Element) {
  if (active?.owner !== owner) return;
  active = undefined;
  queueMicrotask(() => {
    if (!active) idleListeners.forEach((listener) => listener());
  });
}

export function whenPlaybackIdle(listener: () => void) {
  idleListeners.add(listener);
  return () => { idleListeners.delete(listener); };
}

export function allowsVideoPreview(pointer = true) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !document.hidden && !connection?.saveData &&
    matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    (!pointer || matchMedia("(hover: hover) and (pointer: fine)").matches);
}

export function allowsVideoCardHover() {
  return matchMedia("(min-width: 761px)").matches && allowsVideoPreview();
}

export function canStartVideoPreview(owner: Element) {
  return !active || active.owner === owner || (active.mode !== "manual" && active.mode !== "turntable");
}

export function resetVideo(video: HTMLVideoElement) {
  video.pause();
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) video.currentTime = 0;
}

export function clearVideoPreview(video: HTMLVideoElement) {
  if (video.dataset.videoMode !== "preview") return;
  video.pause();
  releasePlayback(video);
  video.removeAttribute("src");
  video.load();
}

function claimNative(video: HTMLVideoElement, mode: PlaybackMode, explicit = false) {
  return claimPlayback(video, mode, () => mode === "preview" ? resetVideo(video) : video.pause(), explicit);
}

export function startVideo(video: HTMLVideoElement, mode: PlaybackMode, explicit = false) {
  if (!claimNative(video, mode, explicit)) return Promise.resolve(false);
  video.dataset.videoMode = mode;
  if (mode === "preview" || mode === "ambient" || mode === "turntable") video.muted = true;
  return video.play().then(() => true, (error) => {
    releasePlayback(video);
    throw error;
  });
}

export function installVideoPlayback() {
  // Capture native controls too, including older archive/film components.
  document.addEventListener("play", (event) => {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement)) return;
    const mode = (video.dataset.videoMode as PlaybackMode | undefined) ?? (video.autoplay ? "preview" : "manual");
    if (!claimNative(video, mode)) video.pause();
  }, true);
  for (const eventName of ["pause", "ended", "emptied", "error"]) {
    document.addEventListener(eventName, (event) => {
      if (event.target instanceof HTMLVideoElement && event.target.paused) releasePlayback(event.target);
    }, true);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active) {
      const previous = active;
      releasePlayback(previous.owner);
      previous.stop();
    }
  });
}
