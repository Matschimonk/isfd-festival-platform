import { festivalDayDate, festivalYear } from "./festival-dates.ts";

export const locales = ["it", "de", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const isLocale = (value: unknown): value is Locale =>
  locales.some((locale) => locale === value);
export const localeNames: Record<Locale, string> = {
  it: "Italiano",
  de: "Deutsch",
  en: "English",
};
export const openGraphLocales: Record<Locale, string> = {
  it: "it_IT",
  de: "de_DE",
  en: "en_GB",
};
export type LocalizedContent = Record<Locale, string>;
export const l = (en: string, it: string, de: string): LocalizedContent => ({
  en,
  it,
  de,
});
export type EditorialStatus = "draft" | "verified" | "published";
interface RecordBase {
  id: string;
  status: EditorialStatus;
  source?: string;
}
export interface FestivalEdition extends RecordBase {
  year: number;
  label: LocalizedContent;
  starts?: string;
  ends?: string;
}
export interface EditorialImage {
  src: string;
  alt: LocalizedContent;
  credit: string;
  rights: "approved" | "pending";
  width?: number;
  height?: number;
  variants?: { src: string; width: number }[];
}
export interface EditorialPreview {
  src: string;
  title: LocalizedContent;
  credit: string;
  rights: "approved" | "pending";
  captions?: { src: string; locale: Locale; label: string };
}
export interface Person extends RecordBase {
  edition?: number;
  portrait?: EditorialImage;
  name: string;
  role?: LocalizedContent;
}
export interface Venue extends RecordBase {
  name: string;
  edition: number;
  address?: string;
  map?: string;
  accessibility?: LocalizedContent;
}
export type FilmGenre =
  | "experimental"
  | "classic"
  | "innovative"
  | "comedy"
  | "documentary";
export interface Film extends RecordBase {
  verifiedGenres?: FilmGenre[];
  discoveryPoster?: EditorialImage;
  discoveryPreview?: EditorialPreview;
  approvedTrailer?: {
    url: string;
    credit: string;
    rights: "approved" | "pending";
  };
  title: string;
  directors?: string[];
  edition: number;
  year?: number;
  country?: LocalizedContent;
  minutes?: number;
  language?: LocalizedContent;
  subtitles?: LocalizedContent;
  synopsis?: Partial<LocalizedContent>;
  poster?: string;
  stills?: string[];
  trailer?: string;
  cast?: string[];
  crew?: string[];
  links?: string[];
}
export interface Screening extends RecordBase {
  edition: number;
  date?: string;
  times?: string[];
  venueId?: string;
  filmIds: string[];
  title: LocalizedContent;
}
export type Category =
  | "press"
  | "education"
  | "industry"
  | "screenings"
  | "community"
  | "talks"
  | "workshops"
  | "schools"
  | "exhibitions"
  | "social";
export interface FestivalEvent extends RecordBase {
  edition: number;
  day: number;
  date?: string;
  time?: string;
  endTime?: string;
  endDate?: string;
  category: Category;
  venueId?: string;
  title: LocalizedContent;
  description?: LocalizedContent;
  participants?: string[];
  filmIds?: string[];
  registration?: string;
  period?: "day" | "night";
  confirmation?: "concept" | "confirmed";
  softLanding?: {
    endsAt: string;
    capacity: readonly [number, number];
    invitations: LocalizedContent;
    body: LocalizedContent[];
    artwork?: EditorialImage & { mobileSrc: string };
  };
}
export const isConfirmedEvent = (event: FestivalEvent) =>
  event.confirmation === "confirmed" && Boolean(event.source);
export interface Workshop extends FestivalEvent {
  facilitator?: string;
}
export interface TicketOffer extends RecordBase {
  edition: number;
  label: LocalizedContent;
  url?: string;
  kind: "pass" | "screening" | "registration";
}
export interface PodcastEpisode extends RecordBase {
  title: LocalizedContent;
  url?: string;
  edition?: number;
}
export interface NewsArticle extends RecordBase {
  title: LocalizedContent;
  summary: LocalizedContent;
  url: string;
  kind: "press" | "interview" | "video" | "news" | "editorial";
}
export type JournalCategory =
  | "interviews"
  | "festival"
  | "backstage"
  | "perspectives";
export interface JournalStory extends RecordBase {
  category: JournalCategory;
  featured?: boolean;
  demo?: boolean;
  title: LocalizedContent;
  subtitle: LocalizedContent;
  author: LocalizedContent;
  date: string;
  hero?: EditorialImage;
  body: LocalizedContent[];
  pullQuote?: LocalizedContent;
  pullQuoteSource?: string;
  filmId?: string;
  eventId?: string;
  reading?: {
    page: "archive" | "media";
    id?: string;
    anchor?: string;
    label: LocalizedContent;
  };
}
export interface Award extends RecordBase {
  edition: number;
  title: LocalizedContent;
  recipient: string;
  filmId?: string;
}
export interface Partner extends RecordBase {
  name: string;
  edition: number;
  url?: string;
}
export interface ArchiveMedia extends RecordBase {
  year: number;
  kind:
    | "featured"
    | "gallery"
    | "clips"
    | "aftermovie"
    | "interviews"
    | "screenings"
    | "awards"
    | "backstage"
    | "press";
  format: "image" | "video" | "link";
  url: string;
  caption: LocalizedContent;
  credit: string;
  rights: "pending" | "approved";
  captions?: EditorialPreview["captions"];
  language?: Locale;
  filmIds?: string[];
}
export interface Festival {
  archiveMedia?: ArchiveMedia[];
  editions: FestivalEdition[];
  events: FestivalEvent[];
  films: Film[];
  screenings: Screening[];
  venues: Venue[];
  awards: Award[];
  articles: NewsArticle[];
  journal?: JournalStory[];
  people: Person[];
  partners: Partner[];
  tickets: TicketOffer[];
  workshops: Workshop[];
  podcasts: PodcastEpisode[];
}
export interface FestivalRepository {
  getFestival(): Promise<Festival>;
}
export const visible = ({ status }: RecordBase) => status === "published";
export const translate = (copy: LocalizedContent, locale: Locale) =>
  copy[locale];
export const localizedEditorialText = (
  copy: Partial<LocalizedContent> | undefined,
  locale: Locale,
) => copy?.[locale]?.trim() || undefined;
export const categories: Record<Category, LocalizedContent> = {
  press: l("Press", "Stampa", "Presse"),
  education: l("Education", "Formazione", "Filmbildung"),
  industry: l("Industry", "Industria", "Filmbranche"),
  screenings: l("Screenings", "Proiezioni", "Vorführungen"),
  community: l("Community", "Comunità", "Begegnungen"),
  talks: l("Talks", "Incontri", "Gespräche"),
  workshops: l("Workshops", "Laboratori", "Workshops"),
  schools: l("Schools", "Scuole", "Schulen"),
  exhibitions: l("Exhibitions", "Mostre", "Ausstellungen"),
  social: l("Social events", "Eventi sociali", "Gemeinsame Veranstaltungen"),
};
export function publicFestivalEvent(event: FestivalEvent) {
  if (!visible(event)) return false;
  if (event.edition !== festivalYear) return true;
  if (event.day === -1) return event.category === "exhibitions" && !event.date;
  const date = festivalDayDate(event.day);
  return Boolean(date && (!event.date || event.date === date));
}

/** The currently planned edition, shared by Discover and the visitor planner. */
export function plannedEvents(data: Festival) {
  return data.events.filter((event) => publicFestivalEvent(event) && event.edition === festivalYear);
}

export function filterArchiveFilms(
  films: Film[],
  locale: Locale,
  query: string,
  selected: readonly (FilmGenre | "unclassified")[],
) {
  const normalize = (value: string) => value.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const term = normalize(query.trim());
  return films.filter((film) => {
    if (film.edition !== 2026 || !visible(film)) return false;
    const tags = film.verifiedGenres?.length ? film.verifiedGenres : ["unclassified"] as const;
    return (!selected.length || selected.some((genre) => tags.some((tag) => tag === genre))) &&
      normalize([film.title, ...(film.directors ?? []), film.synopsis?.[locale]].join(" ")).includes(term);
  });
}
