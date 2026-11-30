import assert from "node:assert/strict";
import { test } from "node:test";
import { assertMediaEligible } from "../scripts/release.mjs";
import { media, snapshot, validateBuildInputs } from "../scripts/release-inputs.mjs";
import { validateContent } from "../scripts/validate-content.mjs";

test("accepts the pinned V6.2 projection and retains its editorial boundaries", () => {
  validateBuildInputs();
  const { films, events, journal, screenings } = snapshot.festival;
  assert.equal(films.length, 30);
  assert.equal(screenings.length, 4);
  assert.equal(screenings.flatMap(({ times }) => times).length, 6);
  assert.ok(films.every(({ verifiedGenres }) => !verifiedGenres?.length));
  assert.ok(events.every(({ confirmation }) => confirmation !== "confirmed"));
  assert.deepEqual(journal, []);
  assert.equal(snapshot.legacyJournalAliases.length, 4);
});

test("rejects drafts, studio metadata and malformed localized or related records", () => {
  const checks = [
    [(copy) => { copy.festival.films[0].status = "draft"; }, /unexpected value/],
    [(copy) => { copy.festival.films[0].privateEvidence = "private"; }, /unexpected field/],
    [(copy) => { delete copy.festival.editions[0].label.de; }, /missing de/],
    [(copy) => { copy.festival.screenings[0].filmIds.push("missing-film"); }, /unknown film/],
    [(copy) => { copy.festival.films[0].poster = "/images/unapproved.webp"; }, /media not approved/],
    [(copy) => { copy.festival.films[0].verifiedGenres = ["guess"]; }, /unknown value/],
    [(copy) => { copy.festival.events[0].confirmation = "confirmed"; }, /missing source, schedule or venue/],
    [(copy) => { copy.festival.events[0].registration = "https://user:password@example.com/"; }, /invalid HTTPS/],
    [(copy) => { copy.festival.events[0].date = "2027-02-30"; }, /invalid date/],
    [(copy) => { copy.festival.films[0].trailer = "https://drive.google.com/file/example"; }, /private editorial intake/],
    [(copy) => { copy.legacyJournalAliases[0].body = ["study draft"]; }, /unexpected field/],
  ];
  for (const [mutate, expected] of checks) {
    const copy = structuredClone(snapshot);
    mutate(copy);
    assert.throws(() => validateContent(copy, media.assets), expected);
  }
});

test("publishing and recovery eligibility reject withdrawn or expired media", () => {
  const now = Date.parse("2026-11-20T12:00:00Z");
  const ledger = { schemaVersion: 1, asOf: "2026-11-20T00:00:00Z", withdrawn: [] };
  const asset = structuredClone(media.assets[0]);
  assert.doesNotThrow(() => assertMediaEligible([asset], ledger, now));
  for (const selector of [{ assetId: asset.id }, { hostingerPath: asset.hostingerPath }, { sha256: asset.sha256 }]) {
    assert.throws(() => assertMediaEligible([asset], { ...ledger, withdrawn: [selector] }, now), /Withdrawn/);
  }
  asset.rights.expiresAt = "2026-11-19T00:00:00Z";
  assert.throws(() => assertMediaEligible([asset], ledger, now), /expired/);
  assert.throws(() => assertMediaEligible([], { ...ledger, withdrawn: [{}] }, now), /Malformed/);
});
