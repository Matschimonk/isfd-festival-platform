import type { FestivalEvent } from "./content";
export const selectionId = (event: FestivalEvent) => `${event.edition}/${event.id}`;
export function weekdaySelection(events: FestivalEvent[], saved: Set<string>) {
  const count = events.filter(event => saved.has(selectionId(event))).length;
  return { count, checked: count > 0 && count === events.length ? true : count > 0 ? "mixed" as const : false };
}
export function toggleWeekday(events: FestivalEvent[], saved: Set<string>) {
  const next = new Set(saved);
  const remove = weekdaySelection(events, saved).checked === true;
  for (const event of events) {
    if (remove) next.delete(selectionId(event));
    else next.add(selectionId(event));
  }
  return next;
}
