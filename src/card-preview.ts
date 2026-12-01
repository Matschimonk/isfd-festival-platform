import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { allowsVideoPreview } from "./video-playback";

type Preview = {
  automatic: boolean;
  start: () => boolean;
  stop: () => void;
};

const settleTime = 170;
const holdTime = 250;
const minimumVisibility = .6;
const touchQuery = "(hover: none) and (pointer: coarse)";
const cards = new Map<Element, { preview: Preview; entry?: IntersectionObserverEntry }>();
let observer: IntersectionObserver | undefined;
let settleTimer = 0;
let holdTimer = 0;
let gesture: { node: Element; pointer: number; x: number; y: number } | undefined;
let active: { node: Element; held: boolean } | undefined;
let cleanup: (() => void) | undefined;

function visibility(entry: IntersectionObserverEntry) {
  const { boundingClientRect: card, intersectionRect: visible, rootBounds: viewport } = entry;
  if (!viewport) return entry.intersectionRatio;
  const maximumArea = Math.min(card.width, viewport.width) * Math.min(card.height, viewport.height);
  return maximumArea ? visible.width * visible.height / maximumArea : 0;
}

function canPreview() {
  return allowsVideoPreview(false) && !document.querySelector('.silver-menu[data-open="true"], dialog[open], [aria-modal="true"]');
}

function stop() {
  if (!active) return;
  const { node } = active;
  active = undefined;
  cards.get(node)?.preview.stop();
}

function cancelHold() {
  window.clearTimeout(holdTimer);
  gesture = undefined;
}

function selectPreview() {
  if (!canPreview()) {
    stop();
    return;
  }
  if (gesture || active?.held) return;
  let best: Element | undefined;
  let bestScore = -Infinity;
  for (const [node, { preview, entry }] of cards) {
    if (!preview.automatic || !entry?.rootBounds || visibility(entry) < minimumVisibility) continue;
    // Sample the current center. IntersectionObserver may report no new entry
    // while a card moves within the same visibility threshold.
    const box = node.getBoundingClientRect();
    const viewport = entry.rootBounds;
    const x = (box.left + box.width / 2 - viewport.left) / viewport.width - .5;
    const y = (box.top + box.height / 2 - viewport.top) / viewport.height - .5;
    const score = visibility(entry) - 2 * Math.hypot(x, y);
    if (score > bestScore) {
      best = node;
      bestScore = score;
    }
  }
  if (active?.node === best) return;
  stop();
  if (best && cards.get(best)?.preview.start()) active = { node: best, held: false };
}

function settle() {
  window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(selectPreview, settleTime);
}

function register(node: Element, preview: Preview) {
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const card = cards.get(entry.target);
        if (card) card.entry = entry;
        if (active?.node === entry.target && visibility(entry) < minimumVisibility) stop();
        if (gesture?.node === entry.target && visibility(entry) < minimumVisibility) cancelHold();
      }
      settle();
    }, { threshold: [0, .25, .4, .6, .75, .9, 1] });

    function scroll() {
      cancelHold();
      if (active?.held) stop();
      settle();
    }
    function reset() {
      cancelHold();
      window.clearTimeout(settleTimer);
      stop();
    }
    function preferences() {
      if (canPreview()) settle();
      else reset();
    }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("scroll", scroll, { capture: true, passive: true });
    window.addEventListener("resize", scroll);
    window.addEventListener("pagehide", reset);
    window.addEventListener("pageshow", settle);
    document.addEventListener("visibilitychange", preferences);
    motion.addEventListener("change", preferences);
    cleanup = () => {
      reset();
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", scroll);
      window.removeEventListener("pagehide", reset);
      window.removeEventListener("pageshow", settle);
      document.removeEventListener("visibilitychange", preferences);
      motion.removeEventListener("change", preferences);
    };
  }
  cards.set(node, { preview });
  observer.observe(node);
  return () => {
    if (gesture?.node === node) cancelHold();
    if (active?.node === node) stop();
    cards.delete(node);
    observer?.unobserve(node);
    if (!cards.size) {
      cleanup?.();
      observer?.disconnect();
      observer = undefined;
      cleanup = undefined;
    }
  };
}

export function useTouchPreview<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { enabled = true, automatic = true, start, stop: stopCard }: Partial<Pick<Preview, "automatic">> & {
    enabled?: boolean;
    start: () => boolean;
    stop: () => void;
  },
) {
  const callbacks = useRef({ start, stop: stopCard });
  const blockClick = useRef(false);
  useEffect(() => { callbacks.current = { start, stop: stopCard }; }, [start, stopCard]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled || !("IntersectionObserver" in window)) return;
    const touch = matchMedia(touchQuery);
    let unregister: (() => void) | undefined;
    function update() {
      if (node && touch.matches) {
        unregister ??= register(node, {
          automatic,
          start: () => callbacks.current.start(),
          stop: () => callbacks.current.stop(),
        });
      } else {
        unregister?.();
        unregister = undefined;
      }
    }
    update();
    touch.addEventListener("change", update);
    return () => {
      touch.removeEventListener("change", update);
      unregister?.();
    };
  }, [ref, enabled, automatic]);

  function finish(event: PointerEvent<T>) {
    if (gesture?.pointer === event.pointerId) {
      cancelHold();
      settle();
    }
  }

  return {
    onPointerDownCapture(event: PointerEvent<T>) {
      blockClick.current = false;
      if (event.pointerType !== "touch" || !event.isPrimary || !canPreview() ||
          (event.target instanceof Element && event.target.closest("button, input, select, textarea, video[controls], iframe"))) return;
      const { currentTarget: node, pointerId: pointer, clientX: x, clientY: y } = event;
      const card = cards.get(node);
      if (!card?.entry || visibility(card.entry) < minimumVisibility) return;
      cancelHold();
      gesture = { node, pointer, x, y };
      holdTimer = window.setTimeout(() => {
        if (!canPreview() || !gesture || gesture.node !== node) return;
        if (active?.node !== node) {
          stop();
          if (!card.preview.start()) return;
        }
        active = { node, held: true };
        blockClick.current = true;
      }, holdTime);
    },
    onPointerMoveCapture(event: PointerEvent<T>) {
      if (gesture?.pointer === event.pointerId && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 9) {
        finish(event);
      }
    },
    onPointerCancelCapture: finish,
    onPointerUpCapture: finish,
    onClickCapture(event: MouseEvent<T>) {
      if (!event.detail || !blockClick.current) return;
      blockClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onContextMenuCapture(event: MouseEvent<T>) {
      if (blockClick.current) event.preventDefault();
    },
  };
}
