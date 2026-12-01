import { readFileSync } from "node:fs";

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
export const contentSchema = readJson(new URL("../editorial/export.v1.schema.json", import.meta.url));
const festival2027 = readJson(new URL("../src/festival-2027.json", import.meta.url));
const plannedDates = new Map(festival2027.dates.map((date) =>
  [(new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7, date],
));

const matchesType = {
  array: Array.isArray,
  boolean: (value) => typeof value === "boolean",
  integer: Number.isSafeInteger,
  object: (value) => value !== null && typeof value === "object" && !Array.isArray(value),
  string: (value) => typeof value === "string",
};
const own = (object, key) => Object.hasOwn(object, key);
const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);

function validateShape(value, schema, path) {
  const fail = (message) => { throw new Error(`${path}: ${message}`); };
  if (schema.$ref) return validateShape(value, contentSchema.$defs[schema.$ref.split("/").at(-1)], path);
  if (schema.anyOf) {
    for (const candidate of schema.anyOf) {
      try {
        validateShape(value, candidate, path);
        return;
      } catch {
        // Try the other supported shape.
      }
    }
    fail("no allowed shape matched");
  }
  if (own(schema, "const") && !equal(value, schema.const)) fail("unexpected value");
  if (schema.enum && !schema.enum.includes(value)) fail("unknown value");
  if (!schema.type) return;
  if (!matchesType[schema.type](value)) fail(`expected ${schema.type}`);

  if (schema.type === "object") {
    for (const key of schema.required) {
      if (!own(value, key)) fail(`missing ${key}`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (!own(schema.properties, key)) fail(`unexpected field ${key}`);
      validateShape(child, schema.properties[key], `${path}.${key}`);
    }
  } else if (schema.type === "array") {
    if (value.length < schema.minItems) fail("too few items");
    if (schema.uniqueItems && new Set(value).size !== value.length) fail("duplicate entries");
    value.forEach((child, i) => validateShape(child, schema.items, `${path}[${i}]`));
  } else if (schema.type === "string") {
    if (value.length < schema.minLength || (schema.pattern && !new RegExp(schema.pattern, "u").test(value))) {
      fail("invalid string");
    }
    if (schema === contentSchema.$defs.https) {
      const url = new URL(value);
      if (url.protocol !== "https:" || url.username || url.password || value.includes("\\")) fail("invalid HTTPS link");
      if (["drive.google.com", "docs.google.com", "drive.usercontent.google.com", "drive.googleusercontent.com"]
          .includes(url.hostname.replace(/\.$/, ""))) fail("Google Drive is private editorial intake");
    }
    if (schema === contentSchema.$defs.date) {
      const date = new Date(value);
      if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value) fail("invalid date");
    }
  } else if (schema.type === "integer" && (value < schema.minimum || value > schema.maximum)) {
    fail("integer outside bounds");
  }
}

function uniqueIds(records, collection) {
  const ids = new Set();
  for (const { id } of records) {
    if (ids.has(id)) throw new Error(`${collection}: duplicate ID ${id}`);
    ids.add(id);
  }
  return ids;
}

export function validateContent(snapshot, assets) {
  validateShape(snapshot, contentSchema, "export");
  const festival = snapshot.festival;
  const ids = Object.fromEntries(Object.entries(festival).map(([name, records]) => [name, uniqueIds(records, name)]));
  const editions = new Set(festival.editions.map(({ year }) => year));
  if (editions.size !== festival.editions.length) throw new Error("Duplicate edition year");
  const media = new Map(assets.map((asset) => [asset.hostingerPath, asset]));
  const check = (condition, record, message) => {
    if (!condition) throw new Error(`${record.id}: ${message}`);
  };
  const checkAsset = (path, record, width, height) => {
    if (!path?.startsWith("/")) return;
    const asset = media.get(path);
    check(asset?.rights.status === "approved", record, `media not approved in manifest: ${path}`);
    if (width !== undefined) check(asset.width === width, record, `width mismatch: ${path}`);
    if (height !== undefined) check(asset.height === height, record, `height mismatch: ${path}`);
  };
  const checkImage = (image, record) => {
    if (!image) return;
    checkAsset(image.src, record, image.width, image.height);
    for (const variant of image.variants ?? []) checkAsset(variant.src, record, variant.width);
  };

  for (const records of Object.values(festival)) {
    for (const record of records) {
      if (record.edition !== undefined) check(editions.has(record.edition), record, "unknown edition");
      if (record.format === "image" || record.format === "video") {
        check(record.url.startsWith("/"), record, "approved images and video require a Hostinger path");
      }
      if (record.venueId) check(ids.venues.has(record.venueId), record, "unknown venue");
      for (const film of record.filmIds ?? (record.filmId ? [record.filmId] : [])) {
        check(ids.films.has(film), record, `unknown film ${film}`);
      }
      if (record.eventId) {
        const event = festival.events.find(({ id }) => id === record.eventId);
        check(event?.confirmation === "confirmed", record, "journal event is unconfirmed");
      }
      if (record.confirmation === "confirmed") {
        check(record.source && record.date && record.time && record.venueId, record, "confirmed event is missing source, schedule or venue");
      }
      if (record.pullQuote) check(record.pullQuoteSource, record, "quote requires a source");
      if (record.reading?.page === "media" && record.reading.id) check(ids.articles.has(record.reading.id), record, "unknown press item");
      for (const image of [record.discoveryPoster, record.portrait, record.hero]) checkImage(image, record);
      for (const path of [record.poster, ...(record.stills ?? []), record.discoveryPreview?.src,
        record.discoveryPreview?.captions?.src, record.captions?.src, record.url]) {
        checkAsset(path, record);
      }
    }
  }
  for (const event of [...festival.events, ...festival.workshops]) {
    if (event.edition !== festival2027.year) continue;
    const date = plannedDates.get(event.day);
    check(
      date ? !event.date || event.date === date : event.day === -1 && event.category === "exhibitions" && !event.date,
      event,
      "event is outside the configured festival programme",
    );
  }
  uniqueIds(snapshot.legacyJournalAliases, "journal aliases");
  for (const alias of snapshot.legacyJournalAliases) {
    check(!ids.journal.has(alias.id), alias, "collides with a journal article");
    check(ids.films.has(alias.filmId), alias, "alias links to an unknown film");
  }
}
