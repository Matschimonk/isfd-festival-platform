import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Play, Square } from "lucide-react";
import { allowsVideoPreview, claimPlayback, releasePlayback } from "./video-playback";
import { useTouchPreview } from "./card-preview";
import { ArchiveTrailer } from "./ArchiveTrailer";
import { ArchiveFilmVisual, ArchiveVisual } from "./ArchiveVisuals";
import { localMedia, MediaDialog, reviewCopy } from "./LocalReview";
import { matchFilmFrame } from "./v6-motion";
import { playingGodTrailer } from "./TaxiDriversReading";
import { l, visible, type EditorialImage, type Film, type Locale, type Screening } from "./content";
import { pages, taxiDriversAward, ui } from "./copy";
import { experience } from "./experience-content";
import { link } from "./routes";
import { releaseV61 } from "./release-mode";
import { releaseMediaPrefix } from "./release-media";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const trophyPoster = "/images/v59/archive-trophy.webp";
const trophyExcerpt = "/media/v59/archive-trophy.mp4";
const copy = {
  archive: l("Berlin, June 2026", "Berlino, giugno 2026", "Berlin, Juni 2026"),
  lights: l("The beginning", "L’inizio", "Der Anfang"),
  people: l("People & Stories", "Persone e storie", "Menschen & Geschichten"),
  peopleText: l("Meet the filmmakers and revisit the screenings that brought audiences together in 2026.", "Incontra i registi e rivivi le proiezioni che nel 2026 hanno riunito il pubblico.", "Lerne die Filmschaffenden kennen und entdecke die Vorführungen, die 2026 das Publikum zusammenbrachten."),
  stories: l("Explore RIVISTA", "Esplora RIVISTA", "RIVISTA entdecken"),
  skip: l("Skip to archive records", "Vai ai contenuti d’archivio", "Zum Archivverzeichnis"),
  audience: l("Audience seated in a dark cinema", "Pubblico seduto in una sala buia", "Publikum in einem dunklen Kinosaal"),
  audienceCredit: l("2026 closing recap · 00:23.30", "Video di chiusura 2026 · 00:23.30", "Festivalrückblick 2026 · 00:23.30"),
  artwork: l("TaxiDrivers cameraman artwork", "Grafica dell’operatore TaxiDrivers", "TaxiDrivers-Kameramann-Grafik"),
  related: l("From the same screening", "Dalla stessa proiezione", "Aus derselben Vorführung"),
  loadPlayer: l("Load Vimeo player", "Carica il player Vimeo", "Vimeo-Player laden"),
  openVimeo: l("Open on Vimeo", "Apri su Vimeo", "Auf Vimeo öffnen"),
  loading: l("Loading trailer player…", "Caricamento del player…", "Trailer-Player wird geladen …"),
  unavailableImage: l("Film still unavailable", "Fotogramma non disponibile", "Filmbild nicht verfügbar"),
  short: l("The original trailer", "Il trailer originale", "Der Originaltrailer"),
  asSeen: l("Lichtblick Kino · 2026 closing recap, 00:19", "Lichtblick Kino · video di chiusura 2026, 00:19", "Lichtblick Kino · Festivalrückblick 2026, 00:19"),
  crowd: l("People gather outside Lichtblick Kino", "Persone riunite davanti al Lichtblick Kino", "Menschen vor dem Lichtblick Kino"),
  trophy: l("The golden trophy beside the TaxiDrivers wordmark", "Il trofeo dorato accanto al logo TaxiDrivers", "Die goldene Trophäe neben dem TaxiDrivers-Schriftzug"),
  filmCredit: l("Still from the original festival trailer · ISFD / TaxiDrivers", "Fotogramma dal trailer originale · ISFD / TaxiDrivers", "Standbild aus dem Originaltrailer · ISFD / TaxiDrivers"),
  watch: l("Play trophy excerpt", "Riproduci l’estratto del trofeo", "Trophäenausschnitt abspielen"),
  stop: l("Stop trophy excerpt", "Interrompi l’estratto del trofeo", "Trophäenausschnitt stoppen"),
  failed: l("The excerpt is unavailable.", "L’estratto non è disponibile.", "Der Ausschnitt ist nicht verfügbar."),
  next: l("The next edition", "La prossima edizione", "Die nächste Ausgabe"),
};

export function V6FilmFrame({ image, locale }: { image: EditorialImage; locale: Locale }) {
  const still = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState<"match" | "mask" | "static" | "unavailable">();

  useEffect(() => {
    const image = still.current;
    if (!image) return;
    let handled = false;
    const reveal = () => {
      if (handled) return;
      handled = true;
      if (!image.naturalWidth || !image.naturalHeight) {
        setReady("unavailable");
      } else if (!matchMedia(motionPreference).matches) {
        setReady("static");
      } else {
        setReady(matchFilmFrame(image) ? "match" : "mask");
      }
    };
    image.addEventListener("load", reveal);
    image.addEventListener("error", reveal);
    // The handler can attach after the request completed successfully or failed.
    if (image.complete) reveal();
    return () => {
      image.removeEventListener("load", reveal);
      image.removeEventListener("error", reveal);
    };
  }, [image.src]);

  return (
    <figure className="v6-film">
      <div className="v6-film-image" data-ready={ready}>
        <img ref={still} src={image.src} alt={image.alt[locale]} width={image.width} height={image.height}
          srcSet={image.variants?.map(({ src, width }) => `${src} ${width}w`).join(", ")}
          sizes="(max-width: 760px) 90vw, (max-width: 1100px) 85vw, 960px"
          fetchPriority="high" decoding="async" hidden={ready === "unavailable"} />
        {ready === "unavailable" && <p className="v6-film-fallback">{copy.unavailableImage[locale]}</p>}
      </div>
      <figcaption className={ready === "unavailable" ? "v6-film-credit-unavailable" : undefined}>{image.credit}{!releaseV61 && ` · ${reviewCopy.only[locale]} · ${reviewCopy.credit[locale]}`}</figcaption>
    </figure>
  );
}

function TrophyExcerpt({ locale }: { locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const excerpt = useRef<HTMLVideoElement>(null);
  const dwell = useRef<number | undefined>(undefined);
  const visible = useRef(false);
  const [active, setActive] = useState<"hover" | "manual" | undefined>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = useId();

  function stop() {
    window.clearTimeout(dwell.current);
    if (excerpt.current) releasePlayback(excerpt.current);
    setActive(undefined);
    setPlaying(false);
  }

  useEffect(() => {
    const node = stage.current;
    const observer = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible.current = entry.isIntersecting && entry.intersectionRatio >= .4;
          if (!visible.current) stop();
        }, { threshold: .4 })
      : undefined;
    if (node) observer?.observe(node);
    const changeVisibility = () => { if (document.hidden) stop(); };
    const preference = matchMedia(motionPreference);
    const changeMotion = () => { if (!preference.matches) stop(); };
    document.addEventListener("visibilitychange", changeVisibility);
    preference.addEventListener("change", changeMotion);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", changeVisibility);
      preference.removeEventListener("change", changeMotion);
      window.clearTimeout(dwell.current);
    };
  }, []);

  return (
    <figure className="v6-trophy">
      <div className="v6-trophy-media" id={id} ref={stage}
        onPointerEnter={(event) => {
          if (active || failed || !visible.current || event.pointerType !== "mouse" ||
            !allowsVideoPreview()) return;
          dwell.current = window.setTimeout(() => setActive("hover"), 420);
        }}
        onPointerLeave={() => {
          window.clearTimeout(dwell.current);
          if (active === "hover") stop();
        }}>
        <img src={trophyPoster} alt={copy.trophy[locale]} width={960} height={540} loading="lazy" decoding="async" />
        {active && (
          <video ref={excerpt} src={trophyExcerpt} playsInline muted autoPlay aria-hidden="true"
            data-video-mode={active === "hover" ? "preview" : "manual"}
            data-playing={playing || undefined}
            onPlaying={() => setPlaying(true)}
            onEnded={stop}
            onError={() => { stop(); setFailed(true); }} />
        )}
      </div>
      <figcaption>{copy.filmCredit[locale]}</figcaption>
      {failed ? <p role="status">{copy.failed[locale]}</p> : (
        <button className="v6-excerpt-button" type="button" aria-controls={id}
          onClick={() => active ? stop() : setActive("manual")}>
          {active ? <Square size={14} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {(active ? copy.stop : copy.watch)[locale]}
        </button>
      )}
    </figure>
  );
}

export function V6Archive({ locale }: { locale: Locale }) {
  const section = useRef<HTMLElement>(null);
  const title = useId();
  useEffect(() => {
    if (!section.current || typeof IntersectionObserver === "undefined" ||
      !matchMedia(motionPreference).matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        target.dataset.v6Seen = "";
        observer.unobserve(target);
      }
    }, { threshold: .3 });
    for (const frame of section.current.querySelectorAll(".v6-reveal")) observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="v6-chapters" id="archive-stories" ref={section} aria-labelledby={title}>
      <div className="v6-archive-lead">
        <div className="v6-reveal">
          <ArchiveVisual asset="lichtblick-crowd" alt={copy.crowd[locale]} credit={copy.asSeen[locale]}
            sizes="(max-width: 760px) 90vw, 55vw" />
        </div>
        <div className="v6-archive-copy">
          <p className="eyebrow">{copy.archive[locale]}</p>
          <h2 id={title}>{copy.lights[locale]}</h2>
          <p>{experience.archiveIntro[locale]}</p>
          <a className="editorial-link" href="#visual-archive">{copy.skip[locale]} <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </div>
      <section className="v6-people">
        <div className="v6-people-copy">
          <p className="eyebrow">{copy.archive[locale]}</p>
          <h3>{copy.people[locale]}</h3>
          <p>{copy.peopleText[locale]}</p>
          <a className="editorial-link v6-return" href={link(locale, "journal")}>{copy.stories[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className="v6-people-images">
          <div className="v6-reveal">
            <ArchiveVisual asset="portrait-cellerino" alt="Maddalena Cellerino"
              credit="Maddalena Cellerino · Vasyl Protsiuk" sizes="(max-width: 760px) 36vw, 245px" />
          </div>
          <figure className="archive-visual v6-reveal">
            <img src={releaseV61 ? releaseMediaPrefix + "journal-audience-small.webp" : localMedia("journal-audience-small.webp")} alt={copy.audience[locale]}
              width={640} height={360} loading="lazy" decoding="async" />
            <figcaption>{copy.audienceCredit[locale]}</figcaption>
          </figure>
        </div>
      </section>
      <div className="v6-archive-pair">
        <section className="v6-reveal">
          <h3>{copy.short[locale]}</h3>
          <ArchiveTrailer locale={locale} stillOnly />
        </section>
        <section className="v6-reveal">
          <div className="v6-award-heading">
            <h3>{taxiDriversAward}</h3>
            <img src="/images/v59/taxidrivers-cameraman.webp" alt={copy.artwork[locale]}
              width={256} height={600} loading="lazy" decoding="async" />
          </div>
          <TrophyExcerpt locale={locale} />
          <a className="editorial-link" href={link(locale, "awards")}>{pages.awards[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
      </div>
      <div className="v6-next">
        <div>
          <p className="eyebrow">{ui.date[locale]}</p>
          <h3>{copy.next[locale]}</h3>
          <p>{ui.exact[locale]}</p>
        </div>
        <a className="editorial-link" href={link(locale, "programme")}>{pages.programme[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export function V6RelatedFilms({ film, films, screenings, locale }: {
  film: Film; films: Film[]; screenings: Screening[]; locale: Locale;
}) {
  const id = useId();
  const peers = new Set(screenings.flatMap((screening) => screening.filmIds));
  const related = films.filter((candidate) =>
    candidate.id !== film.id && candidate.edition === film.edition &&
    visible(candidate) && peers.has(candidate.id)).slice(0, 3);
  if (!related.length) return null;
  return (
    <section className="v6-related" aria-labelledby={id}>
      <h2 id={id}>{copy.related[locale]}</h2>
      <ul data-discovery-rail="related-films">
        {related.map((other) => (
          <li key={other.id}>
            <ArchiveFilmVisual film={other} locale={locale} sizes="(max-width: 720px) 86vw, 29vw" />
            <a href={link(locale, "films", other.id)}>
              <strong>{other.title}</strong>
              <span>{[other.directors?.join(", "), other.minutes && `${other.minutes} min`].filter(Boolean).join(" · ")}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function V6Trailer({ film, image, locale }: { film: Film; image?: EditorialImage; locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const [preview, setPreview] = useState(false);
  const [player, setPlayer] = useState<"loading" | "ready">();
  const title = `${film.title} · ${ui.trailer[locale]}`;
  const embed = "https://player.vimeo.com/video/999583855?dnt=1&autoplay=1";

  function stopPreview() {
    if (!preview) return;
    setPreview(false);
    if (stage.current) releasePlayback(stage.current);
  }

  function startPreview(pointer: boolean) {
    const node = stage.current;
    if (!node || opener || preview || !allowsVideoPreview(pointer) ||
        !claimPlayback(node, "preview", () => setPreview(false))) return false;
    setPreview(true);
    return true;
  }

  const touch = useTouchPreview(stage, {
    enabled: !opener,
    automatic: false,
    start: () => startPreview(false),
    stop: stopPreview,
  });

  function open(trigger: HTMLButtonElement) {
    const node = stage.current;
    if (!node) return;
    setPreview(false);
    claimPlayback(node, "manual", () => setPlayer(undefined));
    setOpener(trigger);
    setPlayer("loading");
  }

  function close() {
    if (stage.current) releasePlayback(stage.current);
    setOpener(null);
    setPlayer(undefined);
  }

  useEffect(() => {
    const node = stage.current;
    if (node) return () => releasePlayback(node);
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (!preview || !node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function suspend() {
      if (!motion.matches || !node) return;
      releasePlayback(node);
      setPreview(false);
    }
    motion.addEventListener("change", suspend);
    suspend();
    return () => motion.removeEventListener("change", suspend);
  }, [preview]);

  return (
    <>
      <div className="v8-film-trailer-card touch-preview-surface" ref={stage} {...touch} onPointerEnter={(event) => {
        if (event.pointerType === "mouse") startPreview(true);
      }} onPointerLeave={(event) => { if (event.pointerType === "mouse") stopPreview(); }} onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) startPreview(false);
      }} onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) stopPreview();
      }}>
        {image && <img src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />}
        {preview && <iframe src={embed + "&muted=1&controls=0"} title={title}
          aria-hidden="true" tabIndex={-1} allow="autoplay" referrerPolicy="strict-origin-when-cross-origin" />}
        <button className="v8-media-button v6-film-trailer-button" type="button" aria-haspopup="dialog"
          aria-label={title} title={ui.trailer[locale]} onClick={(event) => open(event.currentTarget)}>
          <Play size={18} aria-hidden="true" />
        </button>
      </div>
      {opener && (
        <MediaDialog title={title} opener={opener} locale={locale} onClose={close}>
          <div className="v6-trailer-screen">
            {image && <img src={image.src} alt="" width={image.width} height={image.height} />}
            {!player && <button className="v6-excerpt-button" type="button" onClick={() => open(opener)}>
              <Play size={18} aria-hidden="true" /> {copy.loadPlayer[locale]}
            </button>}
            {player === "loading" && <p className="v6-trailer-loading" role="status">{copy.loading[locale]}</p>}
            {player && <iframe src={embed}
              title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              data-ready={player === "ready" || undefined} onLoad={() => setPlayer("ready")} />}
          </div>
          <p className="v6-trailer-credit">
            {playingGodTrailer.credit} · <a className="editorial-link" href={playingGodTrailer.url}
              target="_blank" rel="noopener noreferrer">{copy.openVimeo[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
          </p>
        </MediaDialog>
      )}
    </>
  );
}
