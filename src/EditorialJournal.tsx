import { ArrowUpRight } from "lucide-react";
import {
  isConfirmedEvent,
  l,
  visible,
  type EditorialImage,
  type Festival,
  type JournalStory,
  type Locale,
} from "./content";
import { ArchiveFilmVisual, ArchiveVisual } from "./ArchiveVisuals";
import { pages } from "./copy";
import { EditorialPicture } from "./EditorialPicture";
import { journalCategories, journalCopy as copy } from "./journal-content";
import { link } from "./routes";
import { TaxiDriversReading } from "./TaxiDriversReading";
import { localMedia, previewMedia } from "./LocalReview";

const artwork: EditorialImage = {
  src: "/images/hero.webp",
  alt: l(
    "Red-and-black graphic with a silhouetted figure",
    "Grafica rossa e nera con una figura in controluce",
    "Rot-schwarzes Motiv mit einer Silhouette",
  ),
  credit: "Italy Short Film Days Berlin · Director’s Preview",
  rights: "approved",
  width: 2100,
  height: 700,
  variants: [
    { src: "/images/editorial/isfd-artwork-768.webp", width: 768 },
    { src: "/images/editorial/isfd-artwork-1280.webp", width: 1280 },
    { src: "/images/hero.webp", width: 2100 },
  ],
};

const recapImage: EditorialImage = {
  src: localMedia("journal-audience.webp"),
  alt: l("Audience seated in a dark cinema", "Pubblico seduto in una sala buia", "Publikum in einem dunklen Kinosaal"),
  credit: "Italy Short Film Days Berlin 2026 · Festival closing recap, 00:23.30",
  rights: "approved",
  width: 1280,
  height: 720,
  variants: [
    { src: localMedia("journal-audience-small.webp"), width: 640 },
    { src: localMedia("journal-audience.webp"), width: 1280 },
  ],
};

function Cover({
  story,
  locale,
  feature = false,
  article = false,
}: {
  story: JournalStory;
  locale: Locale;
  feature?: boolean;
  article?: boolean;
}) {
  const cleared = story.hero?.rights === "approved"
    ? story.hero
    : previewMedia && story.id === "after-the-lights" ? recapImage : undefined;
  const image = cleared ?? (feature || article ? artwork : undefined);
  return (
    <figure className="journal-cover">
      <div className="journal-image" data-category={story.category}>
        {image ? (
          <EditorialPicture
            image={image}
            locale={locale}
            eager={article}
            sizes={
              article
                ? "(max-width: 720px) 94vw, 1100px"
                : feature
                  ? "(max-width: 720px) 94vw, 670px"
                  : "(max-width: 720px) 43vw, 420px"
            }
          />
        ) : (
          <div className="journal-graphic" aria-hidden="true">
            <span />
          </div>
        )}
      </div>
      {image && (
        <figcaption>
          {cleared ? cleared.credit : copy.artwork[locale]}
        </figcaption>
      )}
    </figure>
  );
}

function StoryCard({
  story,
  locale,
  feature = false,
  topLevel = false,
}: {
  story: JournalStory;
  locale: Locale;
  feature?: boolean;
  topLevel?: boolean;
}) {
  const Heading = topLevel ? "h2" : "h3";
  return (
    <article
      className={feature ? "journal-card journal-feature" : "journal-card"}
    >
      <Cover story={story} locale={locale} feature={feature} />
      <div className="journal-card-copy">
        <p className="journal-rubric">
          {journalCategories[story.category][locale]}
        </p>
        <Heading>
          <a href={link(locale, "journal", story.id)}>{story.title[locale]}</a>
        </Heading>
        <p className="journal-story-deck">{story.subtitle[locale]}</p>
        <p className="journal-card-byline">{copy.by[locale]} {story.author[locale]}</p>
        {feature && (
          <a
            className="editorial-link"
            href={link(locale, "journal", story.id)}
            aria-label={`${copy.read[locale]} · ${story.title[locale]}`}
          >
            {copy.read[locale]} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export function JournalTeaser({
  data,
  locale,
}: {
  data: Festival;
  locale: Locale;
}) {
  const stories = (data.journal ?? []).filter((story) => visible(story) && !story.demo);
  const featured = stories.find((story) => story.featured) ?? stories[0];
  const archiveFilm = data.films.find((film) => film.id === "afternoon-call" && film.edition === 2026 && visible(film));
  return (
    <section className="journal-home" aria-labelledby="journal-home-title">
      <div className="cinema-rail-header">
        <h2 id="journal-home-title">{pages.journal[locale]}</h2>
        <a className="editorial-link" href={link(locale, "journal")}>
          {copy.open[locale]} <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
      {featured ? <StoryCard story={featured} locale={locale} feature /> : archiveFilm && (
        <div className="rivista-home-feature">
          <div>
            <p className="journal-rubric">{l("2026 film archive", "Archivio film 2026", "Filmarchiv 2026")[locale]}</p>
            <h3>Maddalena Cellerino</h3>
            <a className="editorial-link" href={link(locale, "films", archiveFilm.id)}>{archiveFilm.title} <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <ArchiveVisual asset="portrait-cellerino" alt="Maddalena Cellerino" credit="Vasyl Protsiuk" sizes="(max-width: 720px) 94vw, 42vw" />
        </div>
      )}
    </section>
  );
}

const rivistaSections = [
  { id: "conversations", title: l("Conversations", "Conversazioni", "Gespräche"),
    categories: ["interviews"], film: "afternoon-call" },
  { id: "critique", title: l("Festival Critique", "Critica del festival", "Festivalkritik"),
    categories: ["perspectives"], film: "playing-god" },
  { id: "festival-journal", title: l("Festival Journal", "Diario del festival", "Festivaltagebuch"),
    categories: ["festival", "backstage"], film: undefined },
] as const;

export function JournalLanding({ data, locale }: { data: Festival; locale: Locale }) {
  const stories = (data.journal ?? []).filter((story) => visible(story) && !story.demo);
  const context = l("The Festival Magazine", "Il magazine del festival", "Das Festivalmagazin");
  const filmLabel = l("2026 film archive", "Archivio film 2026", "Filmarchiv 2026");
  return (
    <section className="rivista-landing" aria-label={pages.journal[locale]}>
      <p className="journal-deck">{context[locale]}</p>
      <nav className="rivista-nav" aria-label={pages.journal[locale]}>
        {rivistaSections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.title[locale]}</a>)}
      </nav>
      {rivistaSections.map((section) => {
        const matching = stories.filter((story) => section.categories.some((category) => category === story.category));
        const film = data.films.find((item) => item.id === section.film && item.edition === 2026 && visible(item));
        return <section key={section.id} id={section.id} className="rivista-section" aria-labelledby={`${section.id}-title`}>
          <div className="rivista-copy">
            <h2 id={`${section.id}-title`}>{section.title[locale]}</h2>
            {film ? <>
              {section.id === "conversations" && <p className="rivista-person">Maddalena Cellerino</p>}
              <a className="editorial-link" href={link(locale, "films", film.id)}>{film.title} <ArrowUpRight size={16} aria-hidden="true" /></a>
              <p>{filmLabel[locale]}</p>
            </> : <a className="editorial-link" href={link(locale, "archive")}>{pages.archive[locale]}</a>}
            <TaxiDriversReading subject={section.id} locale={locale} />
          </div>
          <div className="rivista-visuals">
            {section.id === "conversations" && <ArchiveVisual asset="portrait-cellerino" alt="Maddalena Cellerino" credit="Vasyl Protsiuk" sizes="(max-width: 720px) 82vw, 42vw" />}
            {film && <ArchiveFilmVisual film={film} locale={locale} />}
            {!film && previewMedia && <figure className="archive-visual">
              <EditorialPicture image={recapImage} locale={locale} sizes="(max-width: 720px) 94vw, 52vw" />
              <figcaption>{recapImage.credit}</figcaption>
            </figure>}
          </div>
          {matching.map((story) => <StoryCard key={story.id} story={story} locale={locale} />)}
        </section>;
      })}
    </section>
  );
}

export function JournalArticle({
  data,
  locale,
  story,
}: {
  data: Festival;
  locale: Locale;
  story: JournalStory;
}) {
  const films = data.films.filter(visible);
  const film = films.find((item) => item.id === story.filmId);
  if (story.demo) {
    const archiveTitle = l("From the 2026 archive", "Dall’archivio 2026", "Aus dem Archiv 2026");
    return <article className="journal-article rivista-archive-article">
      <header className="journal-article-header">
        <p className="journal-rubric">RIVISTA</p>
        <h1>{archiveTitle[locale]}</h1>
      </header>
      {film && <>
        <ArchiveFilmVisual film={film} locale={locale} />
        <p><a className="editorial-link" href={link(locale, "films", film.id)}>{film.title}</a></p>
        {film.directors?.length && <p>{film.directors.join(", ")}</p>}
      </>}
      <a className="editorial-link" href={link(locale, "archive")}>{pages.archive[locale]}</a>
    </article>;
  }
  const event = data.events.find(
    (item) =>
      visible(item) && item.id === story.eventId && isConfirmedEvent(item),
  );
  const stories = (data.journal ?? []).filter((story) => visible(story) && !story.demo);
  const index = stories.findIndex((item) => item.id === story.id);
  const previous = stories[index - 1];
  const next = stories[index + 1];
  const related = story.reading;
  const reading =
    related &&
    (related.page === "archive" ||
      data.articles.some((item) => visible(item) && item.id === related.id))
      ? `${link(locale, related.page, related.id)}${related.anchor ? `#${related.anchor}` : ""}`
      : undefined;
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${story.date}T00:00:00Z`));
  const credit = (label: string, value: string) => `${label} · ${value}`;
  return (
    <article className="journal-article">
      <header className="journal-article-header">
        <p className="journal-rubric">
          {journalCategories[story.category][locale]}{" "}
        </p>
        <h1>{story.title[locale]}</h1>
        <p className="journal-deck">{story.subtitle[locale]}</p>
        <p className="journal-byline">
          <span>
            {copy.by[locale]} {story.author[locale]}
          </span>
          <span>
            <time dateTime={story.date}>{date}</time>
          </span>
        </p>
      </header>
      <Cover story={story} locale={locale} article />
      <div className="journal-reading">
        <div className="journal-prose">
          {story.body.map((paragraph, i) => (
            <div key={i}>
              <p>{paragraph[locale]}</p>
              {i === 0 && story.pullQuote && story.pullQuoteSource && (
                <blockquote cite={story.pullQuoteSource}>{story.pullQuote[locale]}</blockquote>
              )}
            </div>
          ))}
          {reading && related && (
            <p>
              <a className="editorial-link" href={reading}>
                {related.label[locale]}{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </p>
          )}
          {event && (
            <p>
              <a
                className="editorial-link"
                href={link(locale, "programme", event.id)}
              >
                {credit(copy.event[locale], event.title[locale])}{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </p>
          )}
        </div>
        {film && (
          <aside
            className="journal-film-note"
            aria-labelledby="journal-film-note"
          >
            <h2 id="journal-film-note">{copy.film[locale]}</h2>
            <a href={link(locale, "films", film.id)}>
              {film.title} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            {film.directors?.length && <p>{film.directors.join(", ")}</p>}
            <p>
              {[
                film.minutes && `${film.minutes} min`,
                `${pages.archive[locale]} ${film.edition}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </aside>
        )}
      </div>
      <nav className="journal-pagination" aria-label={copy.related[locale]}>
        <a className="journal-back" href={link(locale, "journal")}>
          {copy.open[locale]} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
        {previous && (
          <a href={link(locale, "journal", previous.id)}>
            <span>{copy.previous[locale]}</span>
            <strong>{previous.title[locale]}</strong>
          </a>
        )}
        {next && (
          <a href={link(locale, "journal", next.id)}>
            <span>{copy.next[locale]}</span>
            <strong>{next.title[locale]}</strong>
          </a>
        )}
      </nav>
    </article>
  );
}
