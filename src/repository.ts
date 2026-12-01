import snapshot from "../editorial/v83.snapshot.json";
import type { Festival, FestivalRepository, JournalStory } from "./content";
import { ui } from "./copy";
import { festivalStart, festivalEnd, festivalYear } from "./festival-dates";

// The build validates the entire projection and its references before Vite
// packages this identical snapshot for prerendering and hydration.
const legacyAliases: JournalStory[] = snapshot.legacyJournalAliases.map((alias) => ({
  ...alias,
  category: alias.category as JournalStory["category"],
  status: "published",
  demo: true,
  title: { it: "RIVISTA", de: "RIVISTA", en: "RIVISTA" },
  subtitle: { it: "", de: "", en: "" },
  author: { it: "ISFD", de: "ISFD", en: "ISFD" },
  body: [],
}));

function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

const festival = freeze({
  ...(snapshot.festival as Festival),
  editions: snapshot.festival.editions.map((edition) => edition.year === festivalYear
    ? { ...edition, label: ui.date, starts: festivalStart, ends: festivalEnd }
    : edition) as Festival["editions"],
  journal: [...snapshot.festival.journal, ...legacyAliases],
});

export const repository: FestivalRepository = {
  async getFestival() {
    // Existing loopback-only review tools still use their historical fixture.
    if (import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1") {
      const { repository: localReview } = await import("./archive");
      return localReview.getFestival();
    }
    return festival;
  },
};
