import { EditorialHeadline } from "./EditorialRec";
import { FestivalLife } from "./FestivalEditorial";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Clapperboard,
  ListChecks,
  Play,
  Mic,
  Headphones,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import {
  l,
  visible,
  plannedEvents,
  filterArchiveFilms,
  type ArchiveMedia,
  type Festival,
  type Film,
  type FilmGenre,
  type Locale,
  type Person,
  type PodcastEpisode,
} from "./content";
import {
  experience as x,
  festivalWeek,
  genres,
  socialHighlights,
} from "./experience-content";
import { pages, ui } from "./copy";
import { TaxiDriversReading } from "./TaxiDriversReading";
import { ArchiveDirectorGallery, ArchiveFilmVisual, ArchiveVisual, hasArchiveFilmVisual } from "./ArchiveVisuals";
import archiveMedia from "./archive-media.json";
import { EditorialPicture } from "./EditorialPicture";
import { cinematicReview, DocumentaryExcerpt } from "./CinematicMedia";
import { useTouchPreview } from "./card-preview";
import { allowsVideoPreview, canStartVideoPreview, releasePlayback, resetVideo, startVideo } from "./video-playback";
import { ArchiveTrailer } from "./ArchiveTrailer";
import { link } from "./routes";
import { clearedTrailer } from "./FilmDiscovery";
import { releaseV61 } from "./release-mode";
import { festivalDayDate, festivalDayLabel, festivalDays } from "./festival-dates";
import { AfterPartyArtwork, afterPartyReferenceLabel, exhibitionArtwork, exhibitionArtworkCredit } from "./BeyondTheScreen";
import { photoReviewEnabled } from "./ReviewPhoto";

type Props = { data: Festival; locale: Locale };
type Titled = { title: string; children: ReactNode; id?: string };

function EditorialSection({ title, children, id }: Titled) {
  return (
    <section className="editorial-section" id={id}>
      {id === "week" || id === "beyond-cinema" ? <EditorialHeadline>{title}</EditorialHeadline> : <h2>{title}</h2>}
      {children}
    </section>
  );
}

function EditorialLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a className="editorial-link" href={href}>
      {children}
      <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
}

export function WeekOverview({ data, locale }: Props) {
  const events = plannedEvents(data);
  return (
    <EditorialSection title={ui.week[locale]} id="week">
      <p>{ui.outline[locale]}</p>
      <div className="editorial-week">
        {festivalDays.map(({ index: i, date }) => {
          const { title, line } = festivalWeek[i];
          return (
          <details key={i} name="festival-week">
            <summary>
              <span className="eyebrow">{festivalDayLabel(date, locale, "full")}</span>
              <strong>{title[locale]}</strong>
              <span className="week-indicator" aria-hidden="true" />
            </summary>
            <div className="week-story">
              <p>{line[locale]}</p>
                {events.some((event) => event.day === i) && <ul className="v8-week-entries">
                  {events.filter((event) => event.day === i).slice(0, 2).map((event) =>
                    <li key={event.id}>{event.title[locale]}</li>
                  )}
                </ul>}
              <EditorialLink href={link(locale, "programme") + "#day-" + i}>
                {x.exploreDay[locale]}
              </EditorialLink>
            </div>
          </details>
          );
        })}
      </div>
    </EditorialSection>
  );
}

const watchPreview = l(
  "Watch preview",
  "Guarda l’anteprima",
  "Vorschau ansehen",
);
const closePreview = l(
  "Close preview",
  "Chiudi l’anteprima",
  "Vorschau schließen",
);

export function FilmCard({ film, locale, catalogue = false }: { film: Film; locale: Locale; catalogue?: boolean }) {
  const id = useId();
  const tile = useRef<HTMLElement>(null);
  const [previewMode, setPreviewMode] = useState<"preview" | "manual">();
  const previewVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = previewVideo.current;
    if (!node || !previewMode) return;
    node.muted = previewMode === "preview";
    void startVideo(node, previewMode).catch(() => {});
    return () => {
      node.pause();
      releasePlayback(node);
    };
  }, [previewMode]);
  const poster =
    film.discoveryPoster?.rights === "approved"
      ? film.discoveryPoster
      : undefined;
  const trailer = catalogue ? clearedTrailer(film) : undefined;
  const preview =
    film.discoveryPreview?.rights === "approved" && film.discoveryPreview.credit.trim()
      ? film.discoveryPreview
      : undefined;
  const touch = useTouchPreview(tile, {
    enabled: Boolean(preview),
    automatic: Boolean(preview?.src.startsWith("/") && !preview.src.startsWith("//")),
    start: () => {
      if (!tile.current || previewMode === "manual" || !canStartVideoPreview(previewVideo.current ?? tile.current)) return false;
      setPreviewMode("preview");
      return true;
    },
    stop: () => setPreviewMode(mode => mode === "preview" ? undefined : mode),
  });
  return (
    <article className="film-tile" data-frame={film.id.length % 4} ref={tile} {...touch}
      onPointerEnter={(event) => {
        if (preview && !previewMode && event.pointerType === "mouse" && allowsVideoPreview()) setPreviewMode("preview");
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && previewMode === "preview") {
          if (previewVideo.current) resetVideo(previewVideo.current);
          setPreviewMode(undefined);
        }
      }}
      onFocusCapture={(event) => {
        if (preview && !previewMode && event.target.matches(":focus-visible") && allowsVideoPreview(false)) setPreviewMode("preview");
      }}
      onBlurCapture={(event) => {
        if (previewMode === "preview" && !event.currentTarget.contains(event.relatedTarget)) setPreviewMode(undefined);
      }}>
      <a className={preview ? "film-card-link touch-preview-surface" : "film-card-link"} href={link(locale, "films", film.id)}>
        <div className={poster || hasArchiveFilmVisual(film) ? "film-visual" : "film-visual film-visual-text"}>
          {poster ? (
            <EditorialPicture
              image={poster}
              locale={locale}
              sizes="(max-width: 640px) 92vw, 340px"
            />
          ) : <ArchiveFilmVisual film={film} locale={locale} sizes="(max-width: 640px) 92vw, 340px" />}
          <span className="film-year">{film.edition}</span>
          <ArrowUpRight className="card-arrow" size={22} aria-hidden="true" />
        </div>
        <span className="film-name">
          <strong>{film.title}</strong>
          {film.directors?.length ? (
            <small>{film.directors.join(", ")}</small>
          ) : null}
          {catalogue && (film.year || film.minutes || film.country?.[locale]) && <small>{[
            film.year && String(film.year),
            film.minutes && `${film.minutes} min`,
            film.country?.[locale],
          ].filter(Boolean).join(" · ")}</small>}
          {poster && <small>{poster.credit}</small>}
        </span>
      </a>
      {trailer && <div className="v8-catalogue-trailer">
        <a className="editorial-link" href={trailer.url} target="_blank" rel="noreferrer">
          {l("Watch trailer", "Guarda il trailer", "Trailer ansehen")[locale]} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <small>{trailer.credit}</small>
      </div>}
      {preview && (
        <div className="film-preview">
          <button
            type="button"
            aria-expanded={Boolean(previewMode)}
            aria-label={`${(previewMode === "manual" ? closePreview : watchPreview)[locale]}: ${film.title}`}
            aria-controls={id}
            onClick={() => setPreviewMode(previewMode === "manual" ? undefined : "manual")}
          >
            <Play size={16} aria-hidden="true" />
            {(previewMode === "manual" ? closePreview : watchPreview)[locale]}
          </button>
          <div id={id} hidden={!previewMode}>
            {previewMode && (
              <>
                <video ref={previewVideo}
                  src={preview.src}
                  controls
                  playsInline
                  preload="none"
                  aria-label={preview.title[locale]}
                >
                  {preview.captions && (
                    <track
                      kind="captions"
                      src={preview.captions.src}
                      srcLang={preview.captions.locale}
                      label={preview.captions.label}
                    />
                  )}
                </video>
                <small>{preview.credit}</small>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

const catalogueCopy = {
  title: l("2026 Film Archive", "Archivio film 2026", "Filmarchiv 2026"),
  query: l("Search films or directors", "Cerca film o registi", "Filme oder Regie suchen"),
  help: l("Films match any selected option. Search narrows those results.", "Basta una delle opzioni selezionate. La ricerca restringe i risultati.", "Ein ausgewählter Filter genügt. Die Suche schränkt die Ergebnisse ein."),
  unclassified: l("Unclassified", "Non classificati", "Nicht klassifiziert"),
  count: l("Films found", "Film trovati", "Filme gefunden"),
};

export function GenreExplorer({ data, locale }: Props) {
  const [selected, setSelected] = useState<(FilmGenre | "unclassified")[]>([]);
  const [query, setQuery] = useState("");
  const films = filterArchiveFilms(data.films, locale, "", []);
  const available = new Set(films.flatMap((film) => film.verifiedGenres ?? []));
  const results = filterArchiveFilms(films, locale, query, selected);
  const options = [...Object.entries(genres), ["unclassified", catalogueCopy.unclassified]] as [
    FilmGenre | "unclassified", typeof catalogueCopy.unclassified,
  ][];

  return (
    <div id="film-discovery" className="v8-catalogue">
      <EditorialSection title={catalogueCopy.title[locale]} id="genres">
        <div className="v8-catalogue-controls">
          <label htmlFor="archive-film-search">{catalogueCopy.query[locale]}</label>
          <input id="archive-film-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          <p className="genre-help" id="genre-help">
            <ListChecks size={18} aria-hidden="true" /> {catalogueCopy.help[locale]}
          </p>
          {!available.size && <p>{x.genreUnavailable[locale]}</p>}
          <div className="editorial-filters" role="group" aria-label={x.discover[locale]} aria-describedby="genre-help">
            {options.map(([option, label]) => (
              <button type="button" key={option}
                disabled={option === "unclassified" ? !films.some((film) => !film.verifiedGenres?.length) : !available.has(option)}
                aria-pressed={selected.includes(option)}
                onClick={() => setSelected((current) => current.includes(option)
                  ? current.filter((item) => item !== option) : [...current, option])}>
                {label[locale]}
              </button>
            ))}
            <button type="button" disabled={!selected.length} onClick={() => setSelected([])}>{x.clear[locale]}</button>
          </div>
        </div>
        <p id="line-up" role="status">{catalogueCopy.count[locale]} · {results.length}</p>
        {results.length ? <ul className="card-grid film-grid v8-catalogue-grid" id="lineup">
          {results.map((film) => <li key={film.id}><FilmCard catalogue film={film} locale={locale} /></li>)}
        </ul> : <p>{x.genreEmpty[locale]}</p>}
      </EditorialSection>
    </div>
  );
}

export function SocialProgramme({ locale }: { locale: Locale }) {
  const headingPrefix = useId();
  return (
    <section className="editorial-section" id="social" aria-labelledby="social-title">
      <h2 id="social-title">{x.social[locale]}</h2>
      <DocumentaryExcerpt clip="gathering" locale={locale} />
      <div className="editorial-grid v8-social-grid" data-discovery-rail="festival-experience">
        {socialHighlights.map(({ id, day, title, description }) => {
          const date = festivalDayDate(day);
          return (
          <a className="story-card v8-social-card" key={id} href={link(locale, "programme", id)}
            aria-labelledby={`${headingPrefix}-${id}`}>
            <div className={`social-key-visual social-key-visual--${id}`} aria-hidden="true">
              {id === "afterparty" && (photoReviewEnabled ? <AfterPartyArtwork locale={locale} /> : <span>AfterParty</span>)}
              {id === "taxidrivers-exhibition" && (
                <img src={exhibitionArtwork} alt="" width={photoReviewEnabled ? 1672 : 256} height={photoReviewEnabled ? 941 : 600} loading="lazy" decoding="async" />
              )}
            </div>
            <div className="story-copy">
              {date && <p className="eyebrow v8-social-day">
                {festivalDayLabel(date, locale, "full")}
              </p>}
              <h3 id={`${headingPrefix}-${id}`}>{title[locale]}</h3>
              <p>{description[locale]}</p>
              <small className="v8-social-status">{x.proposed[locale]}</small>
              {id === "taxidrivers-exhibition" && <small className="social-visual-credit">{exhibitionArtworkCredit}</small>}
              {id === "afterparty" && photoReviewEnabled &&
                <small className="social-visual-credit">{afterPartyReferenceLabel[locale]}</small>}
              <span className="editorial-link v8-social-card-link" aria-hidden="true">
                {pages.programme[locale]} <ArrowUpRight size={17} aria-hidden="true" />
              </span>
            </div>
          </a>
          );
        })}
      </div>
    </section>
  );
}

function Episode({
  episode,
  locale,
}: {
  episode: PodcastEpisode;
  locale: Locale;
}) {
  return (
    <li>
      {episode.url ? (
        <EditorialLink href={episode.url}>
          {episode.title[locale]}
        </EditorialLink>
      ) : (
        episode.title[locale]
      )}
    </li>
  );
}

export function TalksAndSchools({ data, locale }: Props) {
  const episodes = data.podcasts.filter(
    (episode) => visible(episode) && episode.edition === 2027,
  );
  return (
    <>
      <EditorialSection title={x.talks[locale]} id="talks">
        <p className="eyebrow">{x.proposed[locale]}</p>
        <p>{x.talkIntro[locale]}</p>
        <ul className="editorial-topics">
          {x.talkTopics.map((topic) => (
            <li key={topic.en}>{topic[locale]}</li>
          ))}
        </ul>
        <div className="podcast-feature">
          <div className="podcast-art" aria-hidden="true">
            <Mic size={50} />
          </div>
          <div>
            <h3>{x.talkTopics[3][locale]}</h3>
            {episodes.length ? (
              <ul>
                {episodes.map((episode) => (
                  <Episode key={episode.id} episode={episode} locale={locale} />
                ))}
              </ul>
            ) : (
              <p>{x.podcastPending[locale]}</p>
            )}
          </div>
        </div>
      </EditorialSection>
      <TaxiDriversReading subject="academy" locale={locale} />
      <EditorialSection title={x.young[locale]} id="young-eyes">
        <div className="young-art" aria-hidden="true">
          <Sparkles size={54} />
        </div>
        <p className="eyebrow">{x.proposed[locale]}</p>
        <p>{x.youngIntro[locale]}</p>
        <ul className="editorial-topics">
          {x.youngTopics.map((topic) => (
            <li key={topic.en}>{topic[locale]}</li>
          ))}
        </ul>
        <article className="panel">
          <h3>{x.registration[locale]}</h3>
          <p>{x.registrationPending[locale]}</p>
        </article>
      </EditorialSection>
    </>
  );
}

export function Profile({
  person,
  locale,
  href,
  film,
  archivePortrait,
}: {
  person: Pick<Person, "name" | "role" | "portrait">;
  locale: Locale;
  href?: string;
  film?: Film;
  archivePortrait?: typeof archiveMedia.portraits[number];
}) {
  const portrait =
    person.portrait?.rights === "approved" ? person.portrait : undefined;
  const hasPortrait = Boolean(portrait || archivePortrait);
  return (
    <article className="editorial-profile" data-portrait={hasPortrait}>
      {portrait ? <figure className="profile-art">
        <EditorialPicture image={portrait} locale={locale} sizes="(max-width: 680px) 46vw, 24vw" />
        <figcaption>{portrait.credit}</figcaption>
      </figure> : archivePortrait && <ArchiveVisual asset={archivePortrait.asset} alt={person.name}
        credit={archivePortrait.credit || l("Image courtesy of TaxiDrivers", "Immagine per gentile concessione di TaxiDrivers", "Bild mit freundlicher Genehmigung von TaxiDrivers")[locale]}
        sizes="(max-width: 680px) 46vw, 24vw" />}
      <div className="profile-copy">
        {!hasPortrait && film && <p className="eyebrow">ISFD · {film.edition}</p>}
        <h3>
          {href ? (
            <EditorialLink href={href}>{person.name}</EditorialLink>
          ) : (
            person.name
          )}
        </h3>
        {person.role && <span>{person.role[locale]}</span>}
        {film && <EditorialLink href={link(locale, "films", film.id)}>{film.title}</EditorialLink>}
      </div>
    </article>
  );
}

export function PeopleStories({ data, locale }: Props) {
  const highlights = data.awards.filter(
    (award) =>
      visible(award) &&
      award.edition === 2026 &&
      ["actor", "actress", "director"].includes(award.id),
  );
  const guests = data.people.filter(
    (person) => visible(person) && person.edition === 2026,
  );
  const featuredNames = [...highlights.map(({ recipient }) => recipient), ...guests.map(({ name }) => name)];
  const portraits = releaseV61 ? archiveMedia.portraits.filter(({ name }) => featuredNames.includes(name)) : [];
  return (
    <EditorialSection
      title={
        l("People & Stories", "Persone e storie", "Menschen & Geschichten")[
          locale
        ]
      }
      id="people-stories"
    >
      <p className="eyebrow">{x.featured[locale]}</p>
      <div className="editorial-grid profile-grid v8-people-grid">
        {highlights.map((award) => (
          <Profile
            key={award.id}
            person={{ name: award.recipient, role: award.title }}
            locale={locale}
            href={link(locale, "archive") + "#archive-awards"}
            film={data.films.find((film) => film.id === award.filmId && visible(film))}
            archivePortrait={portraits.find(({ name }) => name === award.recipient)}
          />
        ))}
        {guests.map((person) => (
          <Profile key={person.id} person={person} locale={locale}
            archivePortrait={portraits.find(({ name }) => name === person.name)} />
        ))}
      </div>
      <ArchiveDirectorGallery films={data.films} locale={locale} except={portraits.map(({ name }) => name)} />
      <section className="archive-people">
        {!releaseV61 && <>
        <h3>{l("Filmmakers in the 2026 archive", "Registi nell’archivio 2026", "Filmschaffende im Archiv 2026")[locale]}</h3>
        <div className="editorial-grid">
          {[
            { id: "afternoon-call", asset: "portrait-cellerino", name: "Maddalena Cellerino", credit: "Vasyl Protsiuk" },
            { id: "confessione", asset: "portrait-sorcinelli", name: "Nicola Sorcinelli", credit: "Alessandro Cantarini" },
            { id: "majoneze", asset: "portrait-grandinetti", name: "Giulia Grandinetti", credit: "Arianna Del Grosso" },
          ].map(({ id, asset, name, credit }) => {
            const film = data.films.find((item) => item.id === id && item.edition === 2026 && visible(item));
            if (!film) return null;
            return <article className="archive-person" key={id}>
              <ArchiveVisual asset={asset} alt={name} credit={credit} sizes="(max-width: 740px) 88vw, 31vw" />
              <h4>{name}</h4>
              <EditorialLink href={link(locale, "films", id)}>{film.title}</EditorialLink>
            </article>;
          })}
        </div>
        </>}
        {data.awards.some((award) => award.id === "guests" && award.edition === 2026 && visible(award)) && (
          <div className="archive-guests">
            <h3>Special Guest Awards · 2026</h3>
            <div className="editorial-grid">
              {[
                { asset: "portrait-serraiocco", name: "Sara Serraiocco", credit: "Dirk Vogel" },
                { asset: "portrait-banno", name: "Antonio Bannò", credit: "Luca Carlino" },
              ].map(({ asset, name, credit }) => (
                <article className="archive-person" key={asset}>
                  <ArchiveVisual asset={releaseV61 ? archiveMedia.portraits.find((portrait) => portrait.name === name)?.asset ?? asset : asset} alt={name} credit={credit} sizes="(max-width: 740px) 88vw, 31vw" />
                  <h4><EditorialLink href={link(locale, "awards") + "#winners-2026"}>{name}</EditorialLink></h4>
                  <TaxiDriversReading person={name} locale={locale} />
                </article>
              ))}
            </div>
          </div>
        )}
        <FestivalLife locale={locale} />
        <EditorialLink href={link(locale, "journal")}>{pages.journal[locale]}</EditorialLink>
      </section>
      <EditorialLink href={link(locale, "media")}>
        {pages.media[locale]}
      </EditorialLink>
    </EditorialSection>
  );
}

function ArchiveAsset({
  asset,
  locale,
  data,
}: {
  asset: ArchiveMedia;
  locale: Locale;
  data: Festival;
}) {
  const related = data.films.filter(
    (film) => visible(film) && asset.filmIds?.includes(film.id),
  );
  return (
    <figure className="archive-asset">
      {asset.format === "image" ? (
        <img src={asset.url} loading="lazy" alt={asset.caption[locale]} />
      ) : asset.format === "video" ? (
        <video
          src={asset.url}
          controls
          preload="none"
          aria-label={asset.caption[locale]}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && event.currentTarget.paused && allowsVideoPreview()) {
              void startVideo(event.currentTarget, "preview").catch(() => {});
            }
          }}
          onPointerLeave={(event) => {
            if (event.currentTarget.dataset.videoMode === "preview") resetVideo(event.currentTarget);
          }}
          onPointerDown={(event) => { event.currentTarget.dataset.videoMode = "manual"; }}
        >
          {asset.captions && (
            <track
              kind="captions"
              src={asset.captions.src}
              srcLang={asset.captions.locale}
              label={asset.captions.label}
            />
          )}
        </video>
      ) : (
        <EditorialLink href={asset.url}>{asset.caption[locale]}</EditorialLink>
      )}
      <figcaption>
        {asset.format !== "link" && asset.caption[locale]}{" "}
        <span>{asset.credit}</span>
        {asset.language && (
          <span lang={asset.language}> · {asset.language.toUpperCase()}</span>
        )}
      </figcaption>
      {related.map((film) => (
        <EditorialLink key={film.id} href={link(locale, "films", film.id)}>
          {film.title}
        </EditorialLink>
      ))}
    </figure>
  );
}

export function ArchiveFeature({ data, locale, intro }: Props & { intro?: ReactNode }) {
  const assets = (data.archiveMedia ?? []).filter(
    (asset) =>
      visible(asset) && asset.year === 2026 && asset.rights === "approved",
  );
  const highlights = [
    { kind: "screenings", href: "#archive-screenings", Icon: Clapperboard },
    { kind: "awards", href: "#archive-awards", Icon: Sparkles },
    { kind: "press", href: "#archive-press", Icon: Headphones },
  ] as const;
  const missing = (
    Object.keys(x.archiveKinds) as ArchiveMedia["kind"][]
  ).filter(
    (kind) =>
      !highlights.some((item) => item.kind === kind) &&
      !assets.some((asset) => asset.kind === kind),
  );
  return (
    <>
      {intro ?? (
        <div className="retrospective-intro">
          <ArchiveTrailer locale={locale} />
          <p className="archive-display-intro">{x.archiveIntro[locale]}</p>
        </div>
      )}
      <EditorialSection title={x.archiveMedia[locale]} id="visual-archive">
        <div className="editorial-grid archive-links">
          {highlights.map(({ kind, href, Icon }) => (
            <a key={kind} href={href} className="archive-chapter">
              <Icon size={28} aria-hidden="true" />
              <strong>{x.archiveKinds[kind][locale]}</strong>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
        {assets.length > 0 && (
          <div className="editorial-grid archive-assets">
            {assets.map((asset) => (
              <ArchiveAsset
                key={asset.id}
                asset={asset}
                data={data}
                locale={locale}
              />
            ))}
          </div>
        )}
        {!releaseV61 && missing.length > 0 && (
          <details className="archive-pending">
            <summary>
              {
                l(
                  "Media availability",
                  "Disponibilità dei contenuti",
                  "Verfügbarkeit der Medien",
                )[locale]
              }
            </summary>
            {assets.length === 0 && <p>{x.archivePending[locale]}</p>}
            <ul>
              {missing.map((kind) => (
                <li key={kind}>{x.archiveKinds[kind][locale]}</li>
              ))}
            </ul>
          </details>
        )}
      </EditorialSection>
    </>
  );
}

export function HomeActivities({ locale }: { locale: Locale }) {
  const cards = [
    {
      title: x.talks,
      href: link(locale, "academy") + "#talks",
      Icon: Headphones,
      proposed: true,
    },
    {
      title: x.young,
      href: link(locale, "academy") + "#young-eyes",
      Icon: Sparkles,
      proposed: true,
    },
    {
      title: x.map,
      href: link(locale, "venues") + "#festival-map",
      Icon: MapPin,
    },
    {
      title: x.guests,
      href: link(locale, "festival") + "#guests",
      Icon: Users,
    },
  ];
  return (
    <EditorialSection id="beyond-cinema" title={l("Beyond Cinema", "Oltre il cinema", "Jenseits des Kinos")[locale]}>
      <div className="editorial-grid home-features">
        {cards.map(({ title, href, Icon, proposed }) => (
          <a className="feature-card" href={href} key={href}>
            <span className="feature-art" aria-hidden="true">
              <Icon size={40} />
            </span>
            <span className="feature-text">
              <strong>{title[locale]}</strong>
              {proposed && <small>{x.proposed[locale]}</small>}
            </span>
            <ArrowUpRight size={20} aria-hidden="true" />
          </a>
        ))}
      </div>
    </EditorialSection>
  );
}

export function HomeFestivalFootage({ locale }: { locale: Locale }) {
  return <section className="archive-promo v8-festival-footage" id="beyond-the-screen">
    {cinematicReview ? <DocumentaryExcerpt clip="discussion" locale={locale} /> : <ArchiveTrailer locale={locale} />}
    <div>
      <EditorialHeadline>{l("Beyond the Screen", "Oltre lo schermo", "Jenseits der Leinwand")[locale]}</EditorialHeadline>
      <p className="archive-display-intro">{x.archiveIntro[locale]}</p>
      <EditorialLink href={link(locale, "archive")}>{x.archiveMedia[locale]}</EditorialLink>
    </div>
  </section>;
}
