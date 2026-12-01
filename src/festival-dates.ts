import festival from "./festival-2027.json" with { type: "json" };
import type { Locale, LocalizedContent } from "./content";

export const festivalYear = festival.year;
export const festivalStart = festival.dates[0];
export const festivalEnd = festival.dates[festival.dates.length - 1];
export const festivalLength = festival.dates.length;

const utcDate = (date: string) => new Date(date + "T00:00:00Z");
const formatLocale = (locale: Locale) => locale === "en" ? "en-GB" : locale;

// Keep the existing Monday-based indices for links and saved programme entries.
export const festivalDays = festival.dates.map((date) => ({
  index: (utcDate(date).getUTCDay() + 6) % 7,
  date,
}));

export function festivalDayDate(index: number | undefined) {
  return festivalDays.find((day) => day.index === index)?.date;
}

export function festivalDayLabel(date: string, locale: Locale, style: "short" | "long" | "full" = "long") {
  const options: Intl.DateTimeFormatOptions = style === "full"
    ? { weekday: "long", day: "numeric", month: "long" }
    : { weekday: style };
  return new Intl.DateTimeFormat(formatLocale(locale), { ...options, timeZone: "UTC" })
    .format(utcDate(date));
}

export const festivalDates: LocalizedContent = Object.fromEntries(
  (["en", "it", "de"] as const).map((locale) => [
    locale,
    new Intl.DateTimeFormat(formatLocale(locale), {
      year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
    }).formatRange(utcDate(festivalStart), utcDate(festivalEnd))
      // ICU versions differ on dash spacing. Keep prerendering and hydration identical.
      .replace(/\s+–\s+/g, "\u2009–\u2009"),
  ]),
) as LocalizedContent;
