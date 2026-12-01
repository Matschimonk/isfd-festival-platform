import type { FestivalEvent } from "./content";

export function plannerDay(event: FestivalEvent) {
  return Number.isInteger(event.day) && event.day >= 0 && event.day <= 6 ? event.day : -1;
}

function localTimestamp(date: string | undefined, time: string | undefined) {
  if (!date || !time || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
  // Compare verified festival wall times without applying the visitor's timezone.
  const value = Date.parse(date + "T" + time + ":00Z");
  if (!Number.isFinite(value) || new Date(value).toISOString().slice(0, 10) !== date) return;
  return value;
}

export function confirmedInterval(event: FestivalEvent) {
  if (event.confirmation !== "confirmed" || !event.source) return;
  const range = /^(\d{2}:\d{2})\s*[-–—]\s*(\d{2}:\d{2})$/.exec(event.time ?? "");
  const start = localTimestamp(event.date, range?.[1] ?? event.time);
  const end = localTimestamp(event.endDate ?? event.date, event.endTime ?? range?.[2]);
  if (start === undefined || end === undefined || end <= start) return;
  return { start, end };
}

export function comparePlannerEvents(a: FestivalEvent, b: FestivalEvent) {
  const start = (event: FestivalEvent) => event.confirmation === "confirmed" && event.source
    ? localTimestamp(event.date, event.time?.split(/\s*[-–—]\s*/)[0])
    : undefined;
  // Equal and unscheduled entries stay in the editorial programme order.
  return (start(a) ?? Infinity) - (start(b) ?? Infinity) || 0;
}

export function plannerConflicts(events: FestivalEvent[]) {
  const conflicts = new Map<string, FestivalEvent[]>();
  for (let index = 0; index < events.length; index++) {
    const first = confirmedInterval(events[index]);
    if (!first) continue;
    for (const other of events.slice(index + 1)) {
      const second = confirmedInterval(other);
      if (second && first.start < second.end && second.start < first.end) {
        const add = (event: FestivalEvent, match: FestivalEvent) => {
          const key = event.edition + "/" + event.id;
          conflicts.set(key, [...(conflicts.get(key) ?? []), match]);
        };
        add(events[index], other);
        add(other, events[index]);
      }
    }
  }
  return conflicts;
}
