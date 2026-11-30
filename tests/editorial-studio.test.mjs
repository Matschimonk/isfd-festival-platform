import assert from "node:assert/strict";
import test from "node:test";
import { validate } from "../studio/schema.js";

const fixture = {
  type: "films", id: "pilot-fixture", edition: 2026, status: "published",
  source: "https://example.org/fixture",
  title: { en: "Test film", it: "Film di prova", de: "Testfilm" },
  description: { en: "A short film.", it: "Un cortometraggio.", de: "Ein Kurzfilm." },
};

test("accepts edited EN/IT/DE records and round-trips portable JSON", () => {
  const record = structuredClone(fixture);
  record.description.de = " Ein kurzer Testfilm. ";
  const saved = validate({ version: 1, records: [record] });
  assert.equal(saved.records[0].description.de, "Ein kurzer Testfilm.");
  assert.equal(saved.records[0].description.it, fixture.description.it);
  assert.equal(saved.records[0].description.en, fixture.description.en);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(saved))), saved);
});

test("checks locale completeness, edition identity and published source URLs", () => {
  assert.throws(() => validate({ version: 1, records: [
    { ...fixture, title: { ...fixture.title, de: "" } },
  ] }), /complete title for DE/);
  assert.throws(() => validate({ version: 1, records: [fixture, { ...fixture, edition: 2027 }] }), /duplicate ID/);
  assert.throws(() => validate({ version: 1, records: [{ ...fixture, source: "http://example.org" }] }), /HTTPS source/);
});

test("draft media remains portable while publication requires rights and credit", () => {
  const draft = { ...fixture, type: "media", status: "draft", rights: "pending" };
  assert.equal(validate({ version: 1, records: [draft] }).records[0].rights, "pending");
  assert.throws(() => validate({ version: 1, records: [{ ...draft, status: "published" }] }), /approved rights/);
  const published = { ...draft, status: "published", rights: "approved", credit: "Test credit", url: "https://example.org/fixture.webp" };
  assert.equal(validate({ version: 1, records: [published] }).records[0].credit, "Test credit");
});
