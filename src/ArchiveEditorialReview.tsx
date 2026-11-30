import { l, type Film, type Locale, type LocalizedContent } from "./content";
import data from "./film-editorial-review.json";

type EditorialDraft = {
  synopsis?: LocalizedContent;
  cast?: string[];
  year?: number;
  genre?: string;
  publicSource?: string;
};

const drafts: Record<string, EditorialDraft> = data;
export const filmEditorialReviewEnabled = import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1";

const copy = {
  title: l("Editorial review", "Revisione editoriale", "Redaktionelle Prüfung"),
  original: l("Italian source text from the 2026 programme file", "Testo italiano originale dal documento di programma 2026", "Italienischer Originaltext aus der Programmunterlage 2026"),
  translation: l("Draft translation from the 2026 programme file", "Bozza di traduzione dal documento di programma 2026", "Übersetzungsentwurf aus der Programmunterlage 2026"),
  source: l("Cross-reference", "Fonte di riscontro", "Vergleichsquelle"),
  genre: l("Genre", "Genere", "Genre"),
  cast: l("Cast for review", "Cast da verificare", "Besetzung zur Prüfung"),
  editionConflict: l(
    "The programme file lists 2025. The Corto Dorico catalogue lists 2024. The release year is pending confirmation.",
    "Il documento di programma indica il 2025. Il catalogo di Corto Dorico indica il 2024. L’anno è da confermare.",
    "Die Programmunterlage nennt 2025, der Katalog von Corto Dorico 2024. Das Erscheinungsjahr wird noch geprüft.",
  ),
  piantone: l("Short editorial summary from the filmmakers’ catalogue", "Breve sintesi editoriale dal catalogo degli autori", "Redaktionelle Kurzfassung nach dem Werkkatalog der Filmschaffenden"),
};

const genres: Record<string, LocalizedContent> = {
  Drammatico: l("Drama", "Drammatico", "Drama"),
  Animazione: l("Animation", "Animazione", "Animation"),
  Surreale: l("Surreal", "Surreale", "Surreal"),
  Commedia: l("Comedy", "Commedia", "Komödie"),
  Dramedy: l("Dramedy", "Dramedy", "Dramedy"),
  Documentario: l("Documentary", "Documentario", "Dokumentarfilm"),
  Thriller: l("Thriller", "Thriller", "Thriller"),
  Fantasy: l("Fantasy", "Fantasy", "Fantasy"),
};

export function archiveEditorialDraft(film: Film) {
  if (filmEditorialReviewEnabled && film.edition === 2026 && film.source && Object.hasOwn(drafts, film.id))
    return drafts[film.id];
}

export function ArchiveEditorialReview({ film, locale }: { film: Film; locale: Locale }) {
  const draft = archiveEditorialDraft(film);
  if (!draft) return null;
  return (
    <section className="archive-editorial-review panel" aria-label={copy.title[locale]}>
      <h2>{copy.title[locale]}</h2>
      {draft.synopsis && !film.synopsis?.[locale] && <>
        <p className="eyebrow">{(film.id === "piantone" ? copy.piantone : locale === "it" ? copy.original : copy.translation)[locale]}</p>
        <p>{draft.synopsis[locale]}</p>
      </>}
      {draft.genre && genres[draft.genre] && <p><strong>{copy.genre[locale]}</strong> · {genres[draft.genre][locale]}</p>}
      {draft.cast?.length && !film.cast?.length && <p><strong>{copy.cast[locale]}</strong> · {draft.cast.join(", ")}</p>}
      {film.id === "a-domani" && <p>{copy.editionConflict[locale]}</p>}
      {draft.publicSource && <a className="text-link" href={draft.publicSource}>{copy.source[locale]}</a>}
    </section>
  );
}
