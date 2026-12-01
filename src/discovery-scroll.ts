const railSelector = "[data-discovery-rail]";
const historyKey = "isfdDiscoveryScroll";

export function isHistoryTraversal() {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return navigation?.type === "back_forward";
}

export function installDiscoveryScroll() {
  const rails = () => document.querySelectorAll<HTMLElement>(railSelector);

  // Browsers restore the document position. Keep the nested scroll positions
  // on the same history entry for visits that are rebuilt instead of cached.
  if (isHistoryTraversal()) {
    const positions = history.state?.[historyKey];
    for (const rail of rails()) {
      const left = positions?.[rail.dataset.discoveryRail!];
      if (typeof left === "number" && Number.isFinite(left)) rail.scrollTo({ left, behavior: "instant" });
    }
  }

  window.addEventListener("pagehide", () => {
    const visibleRails = rails();
    if (!visibleRails.length) return;
    const positions = Object.fromEntries(Array.from(visibleRails, rail => [
      rail.dataset.discoveryRail, rail.scrollLeft,
    ]));
    try {
      history.replaceState({ ...history.state, [historyKey]: positions }, "");
    } catch {
      // The browser can still restore the document scroll position.
    }
  });
}
