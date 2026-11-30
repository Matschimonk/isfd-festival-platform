import assert from "node:assert/strict";
import test from "node:test";
import { filterArchiveFilms } from "../src/content.ts";

test("archive search intersects inclusive genre choices without guessing unclassified films", () => {
  const films = [
    { id: "one", title: "Città aperta", edition: 2026, status: "published", verifiedGenres: ["classic"] },
    { id: "two", title: "Un altro film", directors: ["Anna Città"], edition: 2026, status: "published", verifiedGenres: ["documentary"] },
    { id: "three", title: "Città senza genere", edition: 2026, status: "published" },
    { id: "draft", title: "Città", edition: 2026, status: "draft", verifiedGenres: ["classic"] },
    { id: "next", title: "Città 2027", edition: 2027, status: "published", verifiedGenres: ["classic"] },
  ];
  const results = (term, options) => filterArchiveFilms(films, "it", term, options).map(({ id }) => id);
  assert.deepEqual(results("citta", ["classic", "documentary"]), ["one", "two"]);
  assert.deepEqual(results("aperta", ["classic", "documentary"]), ["one"]);
  assert.deepEqual(results("città", ["unclassified"]), ["three"]);
  assert.deepEqual(results("", []), ["one", "two", "three"]);
});
