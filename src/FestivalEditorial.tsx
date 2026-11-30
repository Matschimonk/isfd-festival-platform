import { l, visible, type Festival, type Locale } from "./content";
import { link } from "./routes";
import { ArchiveVisual } from "./ArchiveVisuals";
import { EditorialReveal } from "./PublicMotion";
import { ReviewPhoto, photoReviewEnabled } from "./ReviewPhoto";
import { experience } from "./experience-content";

export function FestivalLife({ locale }: { locale: Locale }) {
  return <section className="v8-festival-life" aria-labelledby="festival-life-title">
    <div className="v8-section-heading"><p className="eyebrow">ISFD · 2026</p>
      <h2 id="festival-life-title">{l("Cinema brings us together.", "Il cinema ci unisce.", "Kino bringt uns zusammen.")[locale]}</h2>
      <p>{l("Filmmakers and audiences at the first edition in Berlin.", "Cineasti e pubblico alla prima edizione di Berlino.", "Filmschaffende und Publikum bei der ersten Ausgabe in Berlin.")[locale]}</p>
    </div>
    <div className="v8-life-grid">
      <EditorialReveal><ReviewPhoto photo="encounter" locale={locale} />
        <a href={link(locale, "programme") + "#social"}>{experience.social[locale]}</a>
      </EditorialReveal>
      <EditorialReveal><ReviewPhoto photo="portrait" locale={locale} />
        <a href={link(locale, "academy")}>{l("People & Stories", "Persone e storie", "Menschen & Geschichten")[locale]}</a>
      </EditorialReveal>
    </div>
    {!photoReviewEnabled && <p>{l("Explore the films, conversations and community of the festival.", "Esplora i film, le conversazioni e la comunità del festival.", "Entdecke Filme, Gespräche und die Gemeinschaft des Festivals.")[locale]}</p>}
  </section>;
}

const magazineSections = [
  { id: "conversations", title: l("Interviews", "Interviste", "Interviews") },
  { id: "critique", title: l("Reviews", "Recensioni", "Rezensionen") },
  { id: "festival-journal", title: l("Festival coverage", "Dal festival", "Festivalberichte") },
] as const;

const articleCategories = {
  editorial: l("Editorial", "Editoriale", "Editorial"),
  press: l("Press coverage", "Rassegna stampa", "Presseberichte"),
  news: l("Festival news", "Notizie dal festival", "Festivalnachrichten"),
  interview: l("Interview", "Intervista", "Interview"),
  video: l("Video", "Video", "Video"),
};

export function MagazinePreview({ data, locale }: { data: Festival; locale: Locale }) {
  const articles = data.articles.filter(visible);
  const lead = articles.find((article) => article.id === "retrospective");
  const related = articles.filter((article) => article.id !== lead?.id).slice(0, 3);
  const journal = link(locale, "journal");

  return <section id="v8-magazine" className="v8-magazine" aria-label="RIVISTA">
    <header className="v8-magazine-header">
      <p>{l("The festival magazine", "Il magazine del festival", "Das Festivalmagazin")[locale]}</p>
      <a href={journal}>RIVISTA</a>
    </header>
    <nav className="v8-editorial-nav" aria-label={l("Magazine sections", "Sezioni del magazine", "Magazinrubriken")[locale]}>
      {magazineSections.map(({ id, title }) => <a key={id} href={journal + "#" + id}>{title[locale]}</a>)}
      {lead && <a href={link(locale, "media", lead.id)}>{articleCategories.editorial[locale]}</a>}
    </nav>
    {lead && <EditorialReveal>
      <article className="v8-magazine-lead">
        <div className="v8-lead-image">
          {photoReviewEnabled
            ? <ReviewPhoto photo="conversation" locale={locale} />
            : <ArchiveVisual asset="lichtblick-crowd" alt="Lichtblick Kino" credit={l("2026 festival closing recap", "Video di chiusura del festival 2026", "Festivalrückblick 2026")[locale]} />}
        </div>
        <div className="v8-lead-copy">
          <p className="eyebrow">{articleCategories[lead.kind][locale]} · {l("2026 festival archive", "Archivio del festival 2026", "Festivalarchiv 2026")[locale]}</p>
          <h2><a href={link(locale, "media", lead.id)}>{lead.title[locale]}</a></h2>
          <p>{lead.summary[locale]}</p>
          <a className="editorial-link" href={link(locale, "media", lead.id)}>{l("Read the feature", "Leggi l’articolo", "Beitrag lesen")[locale]} <span aria-hidden="true">↗</span></a>
        </div>
      </article>
    </EditorialReveal>}
    {related.length > 0 && <section className="v8-related-reading" aria-labelledby="v8-related-reading">
      <h3 id="v8-related-reading">{l("Related reading", "Letture correlate", "Weiterlesen")[locale]}</h3>
      <div className="v8-magazine-index">
        {related.map((article) => <EditorialReveal key={article.id}>
          <article>
            <p className="eyebrow">{articleCategories[article.kind][locale]}</p>
            <h4><a href={link(locale, "media", article.id)}>{article.title[locale]}</a></h4>
            <p>{article.summary[locale]}</p>
          </article>
        </EditorialReveal>)}
      </div>
    </section>}
    <a className="v8-magazine-more" href={journal}>{l("Explore RIVISTA", "Esplora RIVISTA", "RIVISTA entdecken")[locale]} <span aria-hidden="true">↗</span></a>
  </section>;
}
