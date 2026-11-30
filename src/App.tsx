import { ProgrammeAtmosphere } from "./CinematicMedia";
import { FestivalLife, MagazinePreview } from "./FestivalEditorial";
import { DiscoverHero } from "./DiscoverHero";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  categories,
  days,
  isConfirmedEvent,
  l,
  localizedEditorialText,
  translate,
  visible,
  type Category,
  type Festival,
  type FestivalEvent,
  type Film,
  type Locale,
  type LocalizedContent,
  type Screening,
} from "./content";
import { mediaKinds, pages, ui } from "./copy";
import {
  ApprovedExcerpts,
  ContactPreview,
  NewsletterPreview,
  PartnersPreview,
  PreviewMark,
  TicketsPreview,
  Trailer,
} from "./DirectorPreview";
import { Brand, Header } from "./Navigation";
import {
  JournalArticle,
  JournalLanding,
} from "./EditorialJournal";
import { discoveryReviewImage, FilmDiscovery, FilmSelectionHero } from "./FilmDiscovery";
import { V6Archive, V6FilmFrame, V6RelatedFilms, V6Trailer } from "./V6Features";
import { TrophyPresentation } from "./CinematicHero";
import { localMedia, previewMedia } from "./LocalReview";
import { MyFestival } from "./MyFestival";
import { ProgrammeTimetable, SaveEvent } from "./ProgrammeTimetable";
import { isSoftLanding, SoftLandingDetail } from "./SoftLanding";
import { BeyondTheScreenDetail, isBeyondTheScreenEvent } from "./BeyondTheScreen";
import {
  ArchiveFeature,
  FilmCard,
  PeopleStories,
  GenreExplorer,
  HomeActivities,
  HomeFestivalFootage,
  WeekOverview,
  Profile,
  TalksAndSchools,
} from "./Experience";
import { ArchiveFilmVisual, ArchiveVisual, ArchiveVenueVisual, FilmDirectorPortraits } from "./ArchiveVisuals";
import { Awards, AwardsPreview } from "./Awards";
import { archiveEditorialDraft, ArchiveEditorialReview, filmEditorialReviewEnabled } from "./ArchiveEditorialReview";
import { playingGodTrailer, TaxiDriversReading } from "./TaxiDriversReading";
import { experience } from "./experience-content";
import { cinematicExperience, releaseV61 } from "./release-mode";

import { link, resolvePage, type Page, type Route } from "./routes";

type T = (text: LocalizedContent) => string;

function Panel({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="panel" id={id}>
      <h2>{title}</h2>
      {children}
    </article>
  );
}
function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link" href={href}>
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}
function dateLabel(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}
function FilmList({ films, locale }: { films: Film[]; locale: Locale }) {
  return (
    <ul className="card-grid film-grid">
      {films.filter(visible).map((film) => (
        <li key={film.id}>
          <FilmCard film={film} locale={locale} />
        </li>
      ))}
    </ul>
  );
}
function ScreeningList({
  screenings,
  data,
  locale,
  t,
  filmId,
  showFilmImages = false,
}: {
  screenings: Screening[];
  data: Festival;
  locale: Locale;
  t: T;
  filmId?: string;
  showFilmImages?: boolean;
}) {
  return (
    <div className="card-grid">
      {screenings.map((screening) => {
        const venue = data.venues.find(
          (v) => v.id === screening.venueId && visible(v),
        );
        const films = data.films.filter(
          (f) => screening.filmIds.includes(f.id) && visible(f),
        );
        const leadFilm = showFilmImages ? films[0] : undefined;
        return (
          <Panel
            key={screening.id}
            id={screening.id}
            title={t(screening.title)}
          >
            {leadFilm && <ArchiveFilmVisual film={leadFilm} locale={locale} sizes="(max-width: 720px) 88vw, 570px" />}
            {screening.date && <p>{dateLabel(screening.date, locale)}</p>}
            {venue && (
              <a className="text-link" href={link(locale, "venues", venue.id)}>
                {venue.name}
              </a>
            )}
            {screening.times && screening.times.length > 0 && (
              <p>
                {screening.times.join(" / ")}
                <br />
                <small>{t(ui.historicalTimes)}</small>
              </p>
            )}
            {!filmId && (
              <ul>
                {films.map((f) => (
                  <li key={f.id}>
                    <a href={link(locale, "films", f.id)}>{f.title}</a>
                  </li>
                ))}
              </ul>
            )}
            {screening.source && (
              <External href={screening.source}>{t(ui.source)}</External>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
function EventDetails({
  event,
  data,
  locale,
  t,
}: {
  event: FestivalEvent;
  data: Festival;
  locale: Locale;
  t: T;
}) {
  const venue = data.venues.find((v) => v.id === event.venueId && visible(v));
  if (isSoftLanding(event)) {
    return <SoftLandingDetail event={event} locale={locale} venue={isConfirmedEvent(event) ? venue : undefined}>
      <SaveEvent event={event} locale={locale} showText />
    </SoftLandingDetail>;
  }
  if (isBeyondTheScreenEvent(event)) {
    return <BeyondTheScreenDetail event={event} locale={locale}
      date={event.date ? dateLabel(event.date, locale) : undefined}
      venue={isConfirmedEvent(event) ? venue : undefined}>
      <SaveEvent event={event} locale={locale} showText />
    </BeyondTheScreenDetail>;
  }
  const participants = data.people.filter(
    (p) => event.participants?.includes(p.id) && visible(p),
  );
  const films = data.films.filter((f) => event.filmIds?.includes(f.id));
  return (
    <>
      <div className="eyebrow">
        {event.edition} · {t(days[event.day])} · {t(categories[event.category])}
      </div>
      {event.period && (
        <p>{t(ui[event.period === "day" ? "daytime" : "night"])}</p>
      )}
      <p>
        {[event.date && dateLabel(event.date, locale), event.time]
          .filter(Boolean)
          .join(" · ") || t(ui.outline)}
      </p>
      {event.edition === 2027 && !isConfirmedEvent(event) && (
        <p className="eyebrow">{t(experience.proposed)}</p>
      )}
      {event.edition === 2027 && (
        <SaveEvent event={event} locale={locale} showText />
      )}
      {event.description && <p>{t(event.description)}</p>}
      {venue && (
        <p>
          <a className="text-link" href={link(locale, "venues", venue.id)}>
            {venue.name}
          </a>
        </p>
      )}
      {participants.length > 0 && (
        <p>
          {t(ui.participants)} · {participants.map((p) => p.name).join(", ")}
        </p>
      )}
      {films.length > 0 && <FilmList films={films} locale={locale} />}
      {event.registration && (
        <External href={event.registration}>{t(ui.ticket)}</External>
      )}
    </>
  );
}
function FilmDetails({
  film,
  data,
  locale,
  t,
}: {
  film: Film;
  data: Festival;
  locale: Locale;
  t: T;
}) {
  const synopsis = localizedEditorialText(film.synopsis, locale);
  const v6 = cinematicExperience();
  const v6Still = v6 ? discoveryReviewImage(film, locale) : undefined;
  const draft = archiveEditorialDraft(film);
  const rows = [
    [ui.director, film.directors?.join(", ")],
    [ui.year, film.year ?? draft?.year],
    [ui.country, film.country && t(film.country)],
    [ui.runtime, film.minutes && film.minutes + " min"],
    [ui.original, film.language && t(film.language)],
    [ui.subtitles, film.subtitles && t(film.subtitles)],
    [ui.cast, film.cast?.join(", ")],
    [ui.crew, film.crew?.join(", ")],
  ] as const;
  const screenings = data.screenings.filter(
    (s) => visible(s) && s.filmIds.includes(film.id),
  );
  const awards = data.awards.filter((a) => visible(a) && a.filmId === film.id);
  return (
    <>
      <div className="eyebrow">{film.edition}</div>
      {v6Still ? <V6FilmFrame image={v6Still} locale={locale} /> : <ArchiveFilmVisual film={film} locale={locale} />}
      {film.poster && <img className="detail-image" src={film.poster} alt="" />}
      <dl className="metadata">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      {synopsis ? (
        <p>{synopsis}</p>
      ) : !draft?.synopsis && (
        <p>{t(film.synopsis ? ui.translationPending : ui.unknown)}</p>
      )}
      <FilmDirectorPortraits film={film} locale={locale} />
      {filmEditorialReviewEnabled && <ArchiveEditorialReview film={film} locale={locale} />}
      {film.stills?.map((src) => (
        <img
          className="detail-image"
          key={src}
          src={src}
          alt=""
          loading="lazy"
        />
      ))}
      {v6 && film.id === "playing-god" ? (
        <V6Trailer film={film} image={v6Still} locale={locale} />
      ) : (film.trailer || film.id === "playing-god") && (
        <p>
          <External href={film.trailer || playingGodTrailer.url}>
            {t(ui.trailer)}{!film.trailer && ` · ${playingGodTrailer.credit}`}
          </External>
        </p>
      )}
      {screenings.length > 0 && (
        <section>
          <h2>{t(ui.screening)}</h2>
          <ScreeningList
            screenings={screenings}
            data={data}
            locale={locale}
            t={t}
            filmId={film.id}
          />
        </section>
      )}
      {awards.length > 0 && (
        <section>
          <h2>{t(ui.award)}</h2>
          <ul>
            {awards.map((a) => (
              <li key={a.id}>
                {t(a.title)} · {a.recipient}
              </li>
            ))}
          </ul>
        </section>
      )}
      {v6 && film.edition === 2026 && <V6RelatedFilms film={film} films={data.films} screenings={screenings} locale={locale} />}
      {film.edition === 2026 && <TaxiDriversReading film={film.id} locale={locale} />}
      <p>
        {film.source && <External href={film.source}>{t(ui.source)}</External>}{" "}
        {film.links?.map((url) => (
          <External key={url} href={url}>
            {t(ui.external)}
          </External>
        ))}
      </p>
    </>
  );
}
function Media({
  data,
  locale,
  t,
  featured = false,
}: {
  data: Festival;
  locale: Locale;
  t: T;
  featured?: boolean;
}) {
  const [kind, setKind] = useState<keyof typeof mediaKinds | "all">("all");
  const articles = data.articles.filter(
    (a) => visible(a) && (kind === "all" || a.kind === kind),
  );
  const podcasts = data.podcasts.filter(
    (p) => visible(p) && (kind === "all" || kind === "podcast"),
  );
  return (
    <>
      {!featured && (
        <div className="filters">
          <label>
            {t(ui.category)}
            <select
              aria-label={t(ui.category)}
              value={kind}
              onChange={(e) => setKind(e.target.value as typeof kind)}
            >
              <option value="all">{t(ui.allCategories)}</option>
              {Object.entries(mediaKinds).map(([key, value]) => (
                <option key={key} value={key}>
                  {t(value)}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <div className="card-grid">
        {articles.slice(0, featured ? 2 : undefined).map((a) => (
          <Panel key={a.id} title={t(a.title)}>
            <div className="eyebrow">{t(mediaKinds[a.kind])}</div>
            <p>{t(a.summary)}</p>
            <p>
              <a className="text-link" href={link(locale, "media", a.id)}>
                {t(ui.articleDetails)}
              </a>
            </p>
            <External href={a.url}>{t(ui.read)}</External>
          </Panel>
        ))}
        {podcasts.map((p) => (
          <Panel key={p.id} title={t(p.title)}>
            {p.url && <External href={p.url}>{t(ui.read)}</External>}
          </Panel>
        ))}
      </div>
      {articles.length + podcasts.length === 0 && <p>{t(ui.coming)}</p>}
    </>
  );
}
function Home({ data, locale, t }: { data: Festival; locale: Locale; t: T }) {
  const prize = data.awards.find((award) => award.id === "film" && award.edition === 2026 && visible(award));
  const awardFilm = data.films.find((film) => film.id === prize?.filmId && film.edition === 2026 && visible(film));
  return (
    <>
      <DiscoverHero locale={locale} awardFilm={awardFilm} />
      <div className="shell page-body">
        <WeekOverview data={data} locale={locale} />
        <FilmDiscovery data={data} locale={locale} />
        <HomeActivities locale={locale} />
        <HomeFestivalFootage locale={locale} />
        <FestivalLife locale={locale} />
        <AwardsPreview data={data} locale={locale} />
        <MagazinePreview data={data} locale={locale} />

        <section aria-labelledby="home-media">
          <h2 id="home-media">{t(pages.media)}</h2>
          <Media data={data} locale={locale} t={t} featured />
        </section>
      </div>
    </>
  );
}
export function App({
  data,
  route,
  locale,
}: {
  data: Festival;
  route: Route | null;
  locale: Locale;
}) {
  const t: T = (text) => translate(text, locale);
  useEffect(() => {
    // Dev routes mount after the browser's initial fragment navigation.
    if (import.meta.env.DEV && location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  const { page, id, film, event, venue, article, story, missing } = resolvePage(
    data,
    route,
  );
  const title = missing
    ? t(ui.notFound)
    : (film?.title ??
      (event && t(event.title)) ??
      venue?.name ??
      (article && t(article.title)) ??
      (page === "home"
        ? t(ui.headline)
        : page === "archive"
          ? t(experience.archiveTitle)
          : t(pages[page])));
  const v6 = cinematicExperience();
  const eventHero = event && (isSoftLanding(event) || isBeyondTheScreenEvent(event));
  let body: ReactNode;
  if (missing)
    body = (
      <p>
        <a className="text-link" href={link(locale)}>
          {t(pages.home)}
        </a>
      </p>
    );
  else if (story)
    body = <JournalArticle data={data} locale={locale} story={story} />;
  else if (article)
    body = (
      <article>
        <div className="eyebrow">{t(mediaKinds[article.kind])}</div>
        <p>{t(article.summary)}</p>
        <External href={article.url}>{t(ui.read)}</External>
      </article>
    );
  else if (film)
    body = <FilmDetails film={film} data={data} locale={locale} t={t} />;
  else if (event)
    body = <EventDetails event={event} data={data} locale={locale} t={t} />;
  else if (venue)
    body = (
      <>
        <ArchiveVenueVisual id={venue.id} locale={locale} />
        <p>
          {venue.edition} · {t(ui.city)}
        </p>
        {venue.address && <p>{venue.address}</p>}
        <p>{venue.accessibility ? t(venue.accessibility) : t(ui.access)}</p>
        {venue.map && <External href={venue.map}>{t(ui.map)}</External>}
        {venue.source && (
          <p>
            <External href={venue.source}>{t(ui.source)}</External>
          </p>
        )}
      </>
    );
  else
    switch (page) {
      case "my-festival":
        body = <MyFestival data={data} locale={locale} />;
        break;
      case "programme":
        body = (
          <>
            <ProgrammeAtmosphere locale={locale} />
            <ProgrammeTimetable data={data} locale={locale} />
            <section className="editorial-section" id="programme-archive">
              <h2>{t(ui.archive)}</h2>
              <ScreeningList screenings={data.screenings.filter((item) => item.edition === 2026 && visible(item))}
                data={data} locale={locale} t={t} showFilmImages />
            </section>
          </>
        );
        break;
      case "films":
        body = (
          <>
            <FilmSelectionHero locale={locale} />
            <FilmDiscovery data={data} locale={locale} filmsPage />
            <p>
              <a className="editorial-link" href={link(locale, "programme")}>
                {t(pages.programme)}{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </p>
            <GenreExplorer data={data} locale={locale} />
          </>
        );
        break;
      case "journal":
        body = <JournalLanding data={data} locale={locale} />;
        break;
      case "academy":
        body = (
          <>
            <PeopleStories data={data} locale={locale} />
            <TalksAndSchools data={data} locale={locale} />
            <p>{t(ui.outline)}</p>
            <ul className="card-grid">
              {data.events
                .filter(
                  (e) =>
                    visible(e) &&
                    e.edition === 2027 &&
                    (
                      [
                        "education",
                        "industry",
                        "talks",
                        "workshops",
                        "schools",
                      ] as Category[]
                    ).includes(e.category),
                )
                .map((e) => (
                  <li key={e.id}>
                    <a className="tile" href={link(locale, "programme", e.id)}>
                      {t(e.title)}
                      <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  </li>
                ))}
            </ul>
            {data.workshops.filter(visible).map((w) => (
              <Panel key={w.id} title={t(w.title)}>
                {w.description && <p>{t(w.description)}</p>}
                {w.registration && (
                  <External href={w.registration}>{t(ui.register)}</External>
                )}
              </Panel>
            ))}
          </>
        );
        break;
      case "media":
        body = (
          <>
            {previewMedia && (
              <figure className="v5-edition-poster media-edition-poster">
                <img src={localMedia("archive-poster-small.webp")} width={535} height={756} loading="lazy"
                  alt={t(l("Illustrated poster for the 2026 festival", "Manifesto illustrato del festival 2026", "Illustriertes Plakat der Festivalausgabe 2026"))} />
                <figcaption>Italy Short Film Days Berlin 2026 · Artwork Madame</figcaption>
              </figure>
            )}
            <Media data={data} locale={locale} t={t} />
          </>
        );
        break;
      case "venues":
        body = (
          <>
            <section className="map-preview panel" id="festival-map">
              <h2>{t(experience.map)}</h2>
              <p>{t(experience.mapIntro)}</p>
            </section>
            <h2>{t(ui.historical)}</h2>
            <ul className="card-grid v8-venue-grid">
              {data.venues.filter(visible).map((v) => (
                <li key={v.id}>
                  <ArchiveVenueVisual id={v.id} locale={locale} />
                  <a className="tile" href={link(locale, "venues", v.id)}>
                    {v.name}
                    <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </>
        );
        break;
      case "tickets":
        body = <TicketsPreview locale={locale} />;
        break;
      case "partners":
        body = <PartnersPreview locale={locale} />;
        break;
      case "contact":
        body = <ContactPreview locale={locale} />;
        break;
      case "newsletter":
        body = <NewsletterPreview locale={locale} />;
        break;
      case "festival":
        body = (
          <>
            <ArchiveVisual asset="lichtblick-crowd" alt="Lichtblick Kino"
              credit={t(l("2026 festival closing recap · 00:19", "Video di chiusura del festival 2026 · 00:19", "Festivalrückblick 2026 · 00:19"))} />
            <p>{t(ui.mission)}</p>
            <section id="guests">
              <h2>{t(experience.guests)}</h2>
              <p>{t(experience.guestPending)}</p>
              <ul className="editorial-topics">
                {experience.guestRoles.map((role) => (
                  <li key={role.en}>{t(role)}</li>
                ))}
              </ul>
            </section>
            <div className="card-grid">
              <Panel title={t(ui.people)}>
                <p>{t(ui.dates)}</p>
                {data.people.filter(visible).map((p) => (
                  <Profile key={p.id} person={p} locale={locale} />
                ))}
              </Panel>
              <Panel title={t(ui.partners)} id="partners">
                {data.partners.filter(visible).map((p) => (
                  <p key={p.id}>
                    {p.url ? (
                      <External href={p.url}>{p.name}</External>
                    ) : (
                      p.name
                    )}{" "}
                    · {p.edition}
                  </p>
                ))}
              </Panel>
            </div>
            <p>
              <a className="text-link" href={link(locale, "archive")}>
                {t(ui.archive)} <ArrowRight size={17} />
              </a>
            </p>
          </>
        );
        break;
      case "awards":
        body = <Awards data={data} locale={locale} />;
        break;
      case "archive": {
        const edition = data.editions.find(
          (e) => e.year === 2026 && visible(e),
        );
        body = (
          <>
            {v6 ? <ArchiveFeature data={data} locale={locale} intro={<V6Archive locale={locale} />} /> : (
              <>
                <Trailer locale={locale} />
                <ApprovedExcerpts data={data} locale={locale} edition={2026} />
                <ArchiveFeature data={data} locale={locale} />
              </>
            )}
            {v6 && (
              <>
                <Trailer locale={locale} />
                <ApprovedExcerpts data={data} locale={locale} edition={2026} />
              </>
            )}
            {edition && (
              <div className="eyebrow" id="2026">
                {t(edition.label)}
              </div>
            )}
            {previewMedia && (
              <figure className="v5-edition-poster">
                <img
                  src={localMedia("archive-poster-small.webp")}
                  srcSet={`${localMedia("archive-poster-small.webp")} 535w, ${localMedia("archive-poster.webp")} 1070w`}
                  sizes="(max-width: 760px) 85vw, 430px"
                  width={1070} height={1512} loading="lazy"
                  alt={t(l("Illustrated poster for the 2026 festival", "Manifesto illustrato del festival 2026", "Illustriertes Plakat der Festivalausgabe 2026"))}
                />
                <figcaption>Italy Short Film Days Berlin 2026 · Artwork Madame</figcaption>
              </figure>
            )}
            <section id="archive-screenings">
              <h2>{t(ui.screening)}</h2>
              <ScreeningList
                screenings={data.screenings.filter(
                  (s) => s.edition === 2026 && visible(s),
                )}
                data={data}
                locale={locale}
                t={t}
              />
            </section>
            <section id="archive-awards">
              <h2>{t(ui.award)}</h2>
              <a className="editorial-link" href={link(locale, "awards")}>{t(pages.awards)}</a>
              <TrophyPresentation locale={locale} />
              <ul className="card-grid">
                {data.awards
                  .filter((a) => a.edition === 2026 && visible(a))
                  .map((a) => {
                    const film = data.films.find(
                      (item) => item.id === a.filmId && visible(item),
                    );
                    return (
                      <li className="panel" key={a.id}>
                        <strong>{t(a.title)}</strong>
                        <p>{a.recipient}</p>
                        {film && (
                          <a
                            className="text-link"
                            href={link(locale, "films", film.id)}
                          >
                            {film.title}
                          </a>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </section>
            <section id="archive-press">
              <h2>{t(experience.archiveKinds.press)}</h2>
              <Media data={data} locale={locale} t={t} />
            </section>
            <section id="archive-films">
              <h2>{t(ui.lineup)}</h2>
              <FilmList
                films={data.films.filter((f) => f.edition === 2026)}
                locale={locale}
              />
            </section>
          </>
        );
        break;
      }
    }
  return (
    <>
      <a className="skip-link" href="#content">
        {t(ui.skip)}
      </a>
      <Header locale={locale} page={page} id={id} missing={missing} />
      <main id="content" tabIndex={-1} data-section={page}>
        {page === "home" && !missing ? (
          <Home data={data} locale={locale} t={t} />
        ) : (
          <div className="shell page-body">
            {id && !missing && !eventHero && (
              <a className={v6 ? "text-link back v6-return" : "text-link back"} href={link(locale, page) + (v6 && film ? "#film-discovery" : "")}>
                ← {t(pages[page])}
              </a>
            )}
            <PreviewMark locale={locale} />
            {!story && !eventHero && !(page === "journal" && !id && !missing) && (
              <h1 className={page === "journal" ? "journal-title" : undefined}>
                {title}
              </h1>
            )}
            {body}
          </div>
        )}
      </main>
      <footer className="shell footer">
        <Brand locale={locale} />
        <span>{t(ui.date)}</span>
        <a href={link(locale, "archive")}>{t(ui.archive)}</a>
      </footer>
    </>
  );
}
