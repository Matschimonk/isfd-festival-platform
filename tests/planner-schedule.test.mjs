import { test } from "node:test";
import assert from "node:assert/strict";
import { confirmedInterval, plannerConflicts, plannerDay, comparePlannerEvents } from "../src/planner-schedule.ts";

const event = (id, time, extra = {}) => ({
  id, edition: 2027, day: 0, date: "2027-06-07", time, endTime: "12:00",
  confirmation: "confirmed", source: "https://example.com/verified",
  title: { en: id, it: id, de: id }, ...extra,
});
test("only complete verified intervals produce genuine conflicts", () => {
  const a = event("a", "10:00");
  const b = event("b", "11:00", { endTime: "13:00" });
  const touching = event("c", "12:00", { endTime: "13:00" });
  assert.deepEqual(plannerConflicts([a, b]).get("2027/a").map(e => e.id), ["b"]);
  assert.equal(plannerConflicts([a, touching]).size, 0);
  for (const incomplete of [{ confirmation: "concept" }, { source: undefined }, { time: undefined }, { endTime: undefined }, { date: "2027-02-30" }]) {
    assert.equal(confirmedInterval(event("pending", "10:00", incomplete)), undefined);
  }
  assert.equal(plannerConflicts([a, event("b", "11:00", { date: "2027-06-08" })]).size, 0);
});
test("weekday grouping and chronological order preserve provisional uncertainty", () => {
  assert.equal(plannerDay(event("x", undefined, { day: undefined })), -1);
  assert.equal(plannerDay(event("x", undefined, { day: 6 })), 6);
  assert.ok(comparePlannerEvents(event("late", "11:00"), event("early", "10:00")) > 0);
  assert.ok(comparePlannerEvents(event("confirmed", "11:00"), event("pending", "09:00", { confirmation: "concept" })) < 0);
});
