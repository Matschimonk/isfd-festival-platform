import { test } from "node:test";
import assert from "node:assert/strict";
import { selectionId, weekdaySelection, toggleWeekday } from "../src/planner-selection.ts";
const events = [0, 1, 2].map(id => ({ id: String(id), edition: 2027, day: 0 }));
test("weekday selection has none, partial and all states and toggles actual event IDs", () => {
  const saved = new Set(["2026/other"]);
  assert.equal(weekdaySelection(events, saved).checked, false);
  const partial = new Set([...saved, selectionId(events[0])]);
  assert.deepEqual(weekdaySelection(events, partial), { count: 1, checked: "mixed" });
  const all = toggleWeekday(events, partial);
  assert.deepEqual(weekdaySelection(events, all), { count: 3, checked: true });
  assert.equal(all.size, 4);
  assert.deepEqual([...toggleWeekday(events, all)], ["2026/other"]);
  assert.equal(partial.size, 2, "does not mutate prior selection");
});
test("multiple weekday selections stay independent and ignore temporary UI filters", () => {
  const tuesday = [{ id: "tue", edition: 2027, day: 1 }];
  const monday = toggleWeekday(events, new Set());
  const both = toggleWeekday(tuesday, monday);
  assert.equal(both.size, 4);
  const tuesdayOnly = toggleWeekday(events, both);
  assert.deepEqual([...tuesdayOnly], ["2027/tue"]);
  assert.equal(toggleWeekday(events, new Set([...monday, ...monday])).size, 0);
  assert.deepEqual(weekdaySelection([], new Set()), { count: 0, checked: false });
});
