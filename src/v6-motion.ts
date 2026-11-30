import { pathRoute } from "./routes";
import { releaseV61 } from "./release-mode";

const preferenceKey = "isfd-local-v6-mode";
const cutKey = "isfd-local-v6-cut";
const reducedMotion = "(prefers-reduced-motion: reduce)";
type Rect = { x: number; y: number; width: number; height: number };
type Origin = Rect & { image: string; viewportWidth: number; viewportHeight: number };
type Cut = { destination: string; kind: "chapter" | "film"; time: number; origin?: Origin };
let arrival: Cut | undefined;

export function activateV6() {
  let mode: "cut" | "fade" | "release" | undefined = releaseV61 ? "release" : undefined;
  try {
    if (!releaseV61) {
      const request = new URLSearchParams(location.search).get("v6");
      const saved = request ?? sessionStorage.getItem(preferenceKey);
      if (saved === "1" || saved === "cut") mode = "cut";
      if (saved === "fade") mode = "fade";
      if (mode) sessionStorage.setItem(preferenceKey, mode);
    }
    const stored = sessionStorage.getItem(cutKey);
    sessionStorage.removeItem(cutKey);
    if (stored) arrival = JSON.parse(stored) as Cut;
  } catch {
    // Explicit preview URLs work without storage.
  }
  if (!mode) return;
  const root = document.documentElement;
  root.dataset.v6 = mode;
  const motion = matchMedia(reducedMotion);
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (motion.matches || location.hash || navigation?.type === "back_forward" ||
      arrival?.destination !== location.pathname || Date.now() - arrival.time >= 10_000) {
    arrival = undefined;
  }
  if (arrival) root.dataset.v6Entrance = arrival.kind;

  document.addEventListener("click", (event) => {
    if (motion.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        !(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>(
      "a[data-v6-film-link], .festival-header nav a, .festival-header .brand, .v5-hero .primary, .archive-promo a, .v6-next a, .v6-related a, .v6-return",
    );
    if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
    const url = new URL(anchor.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || url.hash) return;
    const target = pathRoute(url.pathname)?.route;
    if (!target) return;
    const film = target.page === "films" && target.id;
    if (target.id && !film) return;
    try {
      sessionStorage.setItem(cutKey, JSON.stringify({
        destination: url.pathname,
        kind: film ? "film" : "chapter",
        time: Date.now(),
        origin: film && mode !== "fade" ? sourceFrame(anchor) : undefined,
      } satisfies Cut));
    } catch {
      // Navigation still follows the native anchor.
    }
  });

  window.addEventListener("pagehide", () => {
    arrival = undefined;
    delete root.dataset.v6Entrance;
  });
}

function sourceFrame(anchor: HTMLAnchorElement): Origin | undefined {
  const source = anchor.closest(".cinematic-card-float, .cinematic-card-modal, .cinematic-card");
  const image = source?.querySelector<HTMLImageElement>(".cinematic-card-art img");
  if (!image?.complete || !image.naturalWidth || innerWidth < 761) return;
  const { x, y, width, height } = image.getBoundingClientRect();
  if (x < 0 || y < 0 || x + width > innerWidth || y + height > innerHeight || width < 100) return;
  const rail = anchor.closest(".cinema-rail-track")?.getBoundingClientRect();
  if (rail && (x < rail.left || x + width > rail.right)) return;
  return { x, y, width, height, image: image.getAttribute("src")!, viewportWidth: innerWidth, viewportHeight: innerHeight };
}

export function matchFilmFrame(image: HTMLImageElement) {
  const cut = arrival;
  arrival = undefined;
  const from = cut?.origin;
  const frame = image.parentElement;
  const motion = matchMedia(reducedMotion);
  if (!cut || !from || !frame || motion.matches || document.hidden || !image.animate ||
      Date.now() - cut.time > 1600 || from.image !== image.getAttribute("src") ||
      from.viewportWidth !== innerWidth || from.viewportHeight !== innerHeight) return false;
  const { x, y, width, height } = frame.getBoundingClientRect();
  if (y < 0 || y >= innerHeight || !width || !height) return false;
  const overlay = document.createElement("img");
  overlay.src = image.currentSrc;
  if (!overlay.complete || !overlay.naturalWidth) return false;
  overlay.alt = "";
  overlay.setAttribute("aria-hidden", "true");
  overlay.className = "v6-match-frame";
  Object.assign(overlay.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
  document.body.append(overlay);
  frame.dataset.matching = "";
  const animation = overlay.animate([
    { transform: `translate(${from.x - x}px, ${from.y - y}px) scale(${from.width / width}, ${from.height / height})`, opacity: .9 },
    { transform: "translate(0, 0) scale(1)", opacity: 1 },
  ], { duration: 340, easing: "cubic-bezier(.22,.72,.26,1)", fill: "both" });
  const cancel = () => animation.cancel();
  const cleanup = () => {
    overlay.remove();
    delete frame.dataset.matching;
    motion.removeEventListener("change", cancel);
    window.removeEventListener("resize", cancel);
    window.removeEventListener("pagehide", cancel);
  };
  motion.addEventListener("change", cancel);
  window.addEventListener("resize", cancel);
  window.addEventListener("pagehide", cancel);
  void animation.finished.then(cleanup, cleanup);
  return true;
}
