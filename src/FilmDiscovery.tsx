import { useCallback, useEffect, useId, useRef, useState } from "react";
import { isHistoryTraversal } from "./discovery-scroll";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Play } from "lucide-react";
import { l, visible, type EditorialImage, type Festival, type Film, type Locale } from "./content";
import { ui } from "./copy";
import { EditorialPicture } from "./EditorialPicture";
import { CinematicFilmCard, FilmCardComparison, type FilmCardVariant } from "./CinematicFilmCard";
import { FilmRailCard } from "./FilmRailCard";
import { link } from "./routes";
import { playingGodTrailer } from "./TaxiDriversReading";
import { cinematicExperience, releaseV61 } from "./release-mode";
import { galleryFilmIds, releaseMediaPrefix } from "./release-media";
import { releasedFilmImage, shortlistedDimensions as reviewDimensions } from "./ArchiveVisuals";
import { localMedia, previewMedia, MediaDialog, reviewCopy } from "./LocalReview";

import { photoReviewEnabled } from "./ReviewPhoto";
import { FestivalPreviewPilot } from "./FestivalPreviewPilot";

const selectionImage = {
  filename: "journal-audience-small.webp",
  alt: l("Audience seated in a dark cinema", "Pubblico seduto in una sala buia", "Publikum in einem dunklen Kinosaal"),
  credit: l("2026 festival closing recap · 00:23.30", "Video di chiusura del festival 2026 · 00:23.30", "Festivalrückblick 2026 · 00:23.30"),
};

export function FilmSelectionHero({ locale }: { locale: Locale }) {
  const source = photoReviewEnabled ? "/__v8_photo_review/films-audience-1280.webp" : releaseV61 ? releaseMediaPrefix + selectionImage.filename
    : previewMedia ? localMedia(selectionImage.filename) : undefined;
  return (
    <section className="v8-selection-hero" data-artwork={Boolean(source)}
      aria-labelledby="film-selection-title" aria-describedby="film-selection-status"
      tabIndex={source ? 0 : undefined}>
      {source && <img src={source} alt={selectionImage.alt[locale]} width={640} height={360}
        srcSet={photoReviewEnabled ? "/__v8_photo_review/films-audience-640.webp 640w, /__v8_photo_review/films-audience-1280.webp 1280w, /__v8_photo_review/films-audience-1920.webp 1920w" : undefined}
        sizes="(max-width: 760px) 94vw, 90vw" fetchPriority="high" decoding="async" />}
      <div className="v8-selection-copy">
        <h2 id="film-selection-title">{ui.selection[locale]}</h2>
        <p id="film-selection-status">{ui.coming[locale]}</p>
        {source && <p className="v8-selection-credit">{photoReviewEnabled ? "Photo: Andrea Briscoli" : selectionImage.credit[locale]}</p>}
      </div>
    </section>
  );
}

const copy = {
  title: l(
    "Films from the 2026 archive",
    "Corti dall’archivio 2026",
    "Kurzfilme aus dem Archiv 2026",
  ),
  archive: l(
    "See the full film archive",
    "Tutti i film dell’archivio",
    "Zum vollständigen Filmarchiv",
  ),
  archiveTitle: l("Explore the 2026 selection", "Esplora la selezione 2026", "Die Filmauswahl 2026 entdecken"),
  archiveIntro: l("A look back at the films that shaped our inaugural edition", "Uno sguardo ai film che hanno segnato la prima edizione", "Ein Rückblick auf die Filme, die unsere erste Festivalausgabe geprägt haben"),
  fullArchive: l("Explore the 2026 archive", "Esplora l’archivio 2026", "Das Archiv 2026 entdecken"),
  previous: l("Previous films", "Film precedenti", "Vorherige Filme"),
  next: l("Next films", "Film successivi", "Weitere Filme"),
  keyboard: l(
    "Use the left and right arrow keys to browse films.",
    "Usa le frecce sinistra e destra per sfogliare i film.",
    "Mit der linken und rechten Pfeiltaste durch die Filme blättern.",
  ),
  trailer: l("Trailer", "Trailer", "Trailer"),
  image: l("View image", "Apri immagine", "Bild ansehen"),
};

const selections = ["a-domani", "confessione", "playing-god", "fiji", "fantasmi", "maestrale"];

const stillDescriptions: Record<string, ReturnType<typeof l>> = {
  "a-domani": l("A person walks along a rocky shore in black and white.", "Una persona cammina lungo una riva rocciosa in bianco e nero.", "Eine Person geht in Schwarz-Weiß an einem felsigen Ufer entlang."),
  confessione: l("Two people lie side by side under an open sky.", "Due persone sono distese fianco a fianco sotto il cielo.", "Zwei Menschen liegen nebeneinander unter freiem Himmel."),
  "playing-god": l("A warm spotlight illuminates figures on a dark stage.", "Un riflettore caldo illumina alcune figure su un palco scuro.", "Ein warmer Scheinwerfer beleuchtet Figuren auf einer dunklen Bühne."),
  fiji: l("A person with a red scarf lifts an arm beside a bed.", "Una persona con un foulard rosso alza un braccio accanto a un letto.", "Eine Person mit rotem Halstuch hebt neben einem Bett einen Arm."),
  fantasmi: l("A face is seen through a chain-link fence.", "Un volto si intravede dietro una rete metallica.", "Ein Gesicht ist hinter einem Maschendrahtzaun zu sehen."),
  maestrale: l("A dark figure stands in a pale illustrated street.", "Una figura scura appare in una strada illustrata dai toni chiari.", "Eine dunkle Figur steht in einer hell gezeichneten Straße."),
};

export function discoveryReviewImage(film: Film, locale: Locale): EditorialImage | undefined {
  const publicStill = releasedFilmImage(film, locale);
  if (publicStill) return { ...publicStill, alt: stillDescriptions[film.id] ?? publicStill.alt };
  const size = previewMedia && reviewDimensions[film.id];
  if (!size) return;
  const image = localMedia;
  return {
    src: image(`${film.id}.webp`),
    alt: stillDescriptions[film.id],
    credit: l("ISFD 2026 festival archive", "Archivio del festival ISFD 2026", "Festivalarchiv ISFD 2026")[locale],
    rights: "pending",
    width: size[0],
    height: size[1],
    variants: [
      { src: image(`${film.id}-small.webp`), width: 640 },
      { src: image(`${film.id}.webp`), width: size[0] },
    ],
  };
}

export function clearedTrailer(film: Film) {
  const trailer = film.approvedTrailer;
  if (!trailer && film.edition === 2026 && film.id === "playing-god") return playingGodTrailer;
  if (trailer?.rights !== "approved" || !trailer.credit.trim())
    return undefined;
  try {
    const url = new URL(trailer.url);
    return url.protocol === "https:" && !url.username && !url.password
      ? { url: url.href, credit: trailer.credit }
      : undefined;
  } catch {
    return undefined;
  }
}

function wheelPixels(event: WheelEvent, delta: number, width: number) {
  return delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1);
}

export function FilmDiscovery({
  data,
  locale,
  cinematicPilot = false,
  filmsPage = false,
}: {
  data: Festival;
  locale: Locale;
  cinematicPilot?: boolean;
  filmsPage?: boolean;
}) {
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  const v6 = cinematicExperience();
  const requestedVariant = cinematicPilot && import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1"
    ? new URLSearchParams(location.search).get("film-cards")
    : null;
  const comparison: FilmCardVariant | null =
    requestedVariant === "current" || requestedVariant === "overlay" || requestedVariant === "expanded"
      ? requestedVariant : null;
  const variant = comparison ?? (v6 ? "expanded" : null);
  const experiment = variant === "overlay" || variant === "expanded" ? variant : null;
  const drag = useRef<{
    pointerId: number;
    x: number;
    left: number;
    moved: boolean;
  } | null>(null);
  const blockClick = useRef(false);
  const [lightbox, setLightbox] = useState<{
    film: Film;
    opener: HTMLButtonElement;
  } | null>(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const verified = data.films.filter(
    (film) => visible(film) && film.edition === 2026 && film.source,
  );
  const leadFilms = selections.flatMap((id) => verified.find((film) => film.id === id) ?? []);
  const films = releaseV61
    ? [...leadFilms, ...verified.filter((film) => !selections.includes(film.id) && galleryFilmIds.includes(film.id))]
    : leadFilms;

  const [railMoving, setRailMoving] = useState(false);
  const railIdleTimer = useRef(0);

  const noteRailMotion = useCallback((node: HTMLUListElement, manualWheel = false) => {
    if (experiment !== "expanded") return;
    if (!node.hasAttribute("data-preview-scrolling")) {
      node.dataset.previewScrolling = "";
      setRailMoving(true);
    }
    if (manualWheel) node.dataset.previewFreeScroll = "";
    window.clearTimeout(railIdleTimer.current);
    railIdleTimer.current = window.setTimeout(() => {
      delete node.dataset.previewFreeScroll;
      delete node.dataset.previewScrolling;
      setRailMoving(false);
    }, 180);
  }, [experiment]);

  const wheelFromPreview = useCallback((event: WheelEvent) => {
    const node = track.current;
    if (!node || event.ctrlKey || event.defaultPrevented) return;
    const delta = event.shiftKey
      ? event.deltaX || event.deltaY
      : Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : 0;
    if (!delta) return;
    const max = node.scrollWidth - node.clientWidth;
    const left = Math.max(0, Math.min(max, node.scrollLeft + wheelPixels(event, delta, node.clientWidth)));
    noteRailMotion(node, true);
    if (left === node.scrollLeft) return;
    if (event.cancelable) event.preventDefault();
    node.scrollLeft = left;
  }, [noteRailMotion]);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    function measure() {
      if (!node) return;
      const start = node.scrollLeft < 2;
      const end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 2;
      setEnds((previous) =>
        previous.start === start && previous.end === end
          ? previous
          : { start, end },
      );
    }
    function scroll() {
      if (!node) return;
      noteRailMotion(node);
      measure();
    }
    function wheel(event: WheelEvent) {
      if (!node || event.ctrlKey) return;
      // Let native horizontal gestures move the scrollport itself.
      if (event.deltaX) {
        noteRailMotion(node);
        return;
      }
      if (!event.shiftKey || !event.deltaY) return;
      const max = node.scrollWidth - node.clientWidth;
      const destination = Math.max(
        0,
        Math.min(max, node.scrollLeft + wheelPixels(event, event.deltaY, node.clientWidth)),
      );
      if (Math.abs(destination - node.scrollLeft) < 1) return;
      noteRailMotion(node, true);
      event.preventDefault();
      node.scrollLeft = destination;
    }
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    node.addEventListener("scroll", scroll, { passive: true });
    node.addEventListener("wheel", wheel, { passive: false });
    measure();
    return () => {
      resize.disconnect();
      node.removeEventListener("scroll", scroll);
      node.removeEventListener("wheel", wheel);
      window.clearTimeout(railIdleTimer.current);
    };
  }, [films.length, noteRailMotion]);

  function slide(direction: -1 | 1 | "start" | "end") {
    const node = track.current;
    if (!node) return;
    const first =
      (node.firstElementChild as HTMLElement | null)?.offsetLeft ?? 0;
    const positions = [...node.children].map(
      (card) => (card as HTMLElement).offsetLeft - first,
    );
    const max = node.scrollWidth - node.clientWidth;
    const left =
      direction === "start"
        ? 0
        : direction === "end"
          ? max
          : direction === 1
            ? (positions.find((position) => position > node.scrollLeft + 2) ??
              max)
            : (positions
                .reverse()
                .find((position) => position < node.scrollLeft - 2) ?? 0);
    if (Math.abs(left - node.scrollLeft) > 1) noteRailMotion(node);
    node.scrollTo({
      left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  function stopDrag(node: HTMLUListElement, pointerId: number) {
    if (drag.current?.pointerId !== pointerId) return;
    blockClick.current = drag.current.moved;
    drag.current = null;
    node.removeAttribute("data-dragging");
    if (node.hasPointerCapture(pointerId))
      node.releasePointerCapture(pointerId);
  }

  const revealHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const node = revealHeading.current;
    if (!cinematicPilot || !node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.pilotEntered = "";
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [cinematicPilot, films.length]);

  useEffect(() => {
    if (variant && location.hash === "#film-discovery" && !isHistoryTraversal()) {
      document.getElementById("film-discovery")?.scrollIntoView({ behavior: "instant" });
    }
  }, [variant]);

  if (!films.length) return null;
  const archiveLink = (
    <a className="editorial-link" href={filmsPage ? `${link(locale, "archive")}#archive-films` : `${link(locale, "films")}#genres`}>
      {(filmsPage ? copy.fullArchive : copy.archive)[locale]} <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  );
  return (
    <section
      className="cinema-rail"
      id={filmsPage ? "archive-film-carousel" : "film-discovery"}
      aria-labelledby={`${id}-title`}
    >
      <div className="cinema-rail-header">
        <div>
          <h2 ref={revealHeading} id={`${id}-title`}>{(filmsPage ? copy.archiveTitle : copy.title)[locale]}</h2>
          {filmsPage && <p>{copy.archiveIntro[locale]}</p>}
          {previewMedia && <p className="v5-rail-review">{reviewCopy.only[locale]}</p>}
        </div>
        <div className="cinema-rail-controls cinema-interactive">
          <button
            type="button"
            aria-label={copy.previous[locale]}
            aria-controls={id}
            aria-disabled={ends.start}
            onClick={() => !ends.start && slide(-1)}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={copy.next[locale]}
            aria-controls={id}
            aria-disabled={ends.end}
            onClick={() => !ends.end && slide(1)}
          >
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      {variant === "expanded" && !filmsPage ? (
        <div className="film-card-review-controls">
          {comparison && <FilmCardComparison locale={locale} variant={comparison} />}
          {archiveLink}
        </div>
      ) : comparison && <FilmCardComparison locale={locale} variant={comparison} />}
      <ul
        ref={track}
        id={id}
        className="cinema-rail-track"
        data-discovery-rail={filmsPage ? "archive-films" : "selected-films"}
        data-film-card-variant={experiment ?? undefined}
        aria-labelledby={`${id}-title`}
        aria-description={copy.keyboard[locale]}
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.target !== event.currentTarget ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
          )
            return;
          const directions = {
            ArrowLeft: -1,
            ArrowRight: 1,
            Home: "start",
            End: "end",
          } as const;
          const direction = directions[event.key as keyof typeof directions];
          if (direction === undefined) return;
          event.preventDefault();
          slide(direction);
        }}
        onPointerDown={(event) => {
          if (
            event.pointerType !== "mouse" ||
            event.button !== 0 ||
            !event.isPrimary
          )
            return;
          blockClick.current = false;
          drag.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            left: event.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state || state.pointerId !== event.pointerId) return;
          if (!event.buttons)
            return stopDrag(event.currentTarget, event.pointerId);
          const delta = event.clientX - state.x;
          if (!state.moved && Math.abs(delta) < 7) return;
          if (!state.moved) {
            state.moved = true;
            event.currentTarget.dataset.dragging = "";
            noteRailMotion(event.currentTarget);
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          event.currentTarget.scrollLeft = state.left - delta;
        }}
        onPointerUp={(event) => stopDrag(event.currentTarget, event.pointerId)}
        onPointerCancel={(event) =>
          stopDrag(event.currentTarget, event.pointerId)
        }
        onLostPointerCapture={(event) =>
          stopDrag(event.currentTarget, event.pointerId)
        }
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!blockClick.current || !event.detail) return;
          blockClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {films.map((film, index) => {
          const poster =
            film.discoveryPoster?.rights === "approved"
              ? film.discoveryPoster
              : undefined;
          const still = previewMedia ? reviewDimensions[film.id] : undefined;

          const trailer = clearedTrailer(film);
          if (experiment) {
            const reviewImage = discoveryReviewImage(film, locale);
            const image = reviewImage && !releaseV61 ? {
              ...reviewImage,
              credit: `${reviewImage.credit} · ${reviewCopy.credit[locale]}`,
            } : reviewImage ?? poster;
            return <CinematicFilmCard key={film.id} film={film} locale={locale}
              variant={experiment} image={image} trailer={trailer} eager={index < selections.length}
              railMoving={experiment === "expanded" && railMoving}
              onFloatingWheel={experiment === "expanded" ? wheelFromPreview : undefined} />;
          }
          const award = data.awards.find(
            (award) =>
              visible(award) &&
              award.source &&
              award.edition === film.edition &&
              award.filmId === film.id,
          );
          const luminousSynopsis =
            cinematicPilot && film.id === "playing-god" ? film.synopsis?.[locale] : undefined;
          const runtime = film.minutes ? `${film.minutes} min` : undefined;
          return (
            <FilmRailCard
              key={film.id}
              title={film.title}
              href={link(locale, "films", film.id)}
              byline={[film.directors?.join(", "), runtime].filter(Boolean).join(" · ")}
              tone={index % 4}
              credit={poster && !still ? poster.credit : undefined}
              luminousSynopsis={luminousSynopsis}
              media={
                <span className={`cinema-film-frame${still ? " v5-film-still" : ""}`}>
                  {still ? (
                    <img src={localMedia(`${film.id}-small.webp`)}
                      srcSet={`${localMedia(`${film.id}-small.webp`)} 640w, ${localMedia(`${film.id}.webp`)} ${still[0]}w`}
                      sizes="(max-width: 760px) 68vw, 30vw"
                      alt="" width={still[0]} height={still[1]} loading="lazy" decoding="async" draggable={false} />
                  ) : poster ? (
                    <EditorialPicture
                      image={poster}
                      locale={locale}
                      sizes="(max-width: 560px) 68vw, 264px"
                    />
                  ) : (
                    <span className="cinema-film-graphic" aria-hidden="true">
                      <span>{film.title}</span>
                    </span>
                  )}
                  <span className="cinema-film-reveal" aria-hidden="true">
                    {[runtime, award?.title[locale] ?? film.edition]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              }
            >
              {(still || poster) && (
                <button
                  type="button"
                  className="v5-image-trigger"
                  aria-haspopup="dialog"
                  aria-label={`${copy.image[locale]} · ${film.title}`}
                  onClick={(event) => setLightbox({ film, opener: event.currentTarget })}
                >
                  <Maximize2 size={16} aria-hidden="true" /> {copy.image[locale]}
                </button>
              )}
              {trailer && (
                <>
                  <a
                    className="cinema-trailer-link"
                    href={trailer.url}
                    aria-label={`${copy.trailer[locale]} · ${film.title}`}
                    draggable={false}
                  >
                    <Play size={15} aria-hidden="true" />
                    {copy.trailer[locale]}
                  </a>
                  <small className="cinema-credit">{trailer.credit}</small>
                </>
              )}
            </FilmRailCard>
          );
        })}
      </ul>
      {!experiment && cinematicPilot && import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1" && (
        <FestivalPreviewPilot locale={locale} />
      )}
      {lightbox && (
        <MediaDialog
          title={lightbox.film.title}
          opener={lightbox.opener}
          locale={locale}
          onClose={() => setLightbox(null)}
        >
          <figure className="v5-lightbox">
            {previewMedia && reviewDimensions[lightbox.film.id] ? (
              <img
                src={localMedia(`${lightbox.film.id}.webp`)}
                alt={stillDescriptions[lightbox.film.id][locale]}
              />
            ) : lightbox.film.discoveryPoster?.rights === "approved" ? (
              <EditorialPicture image={lightbox.film.discoveryPoster} locale={locale} sizes="90vw" eager />
            ) : null}
            <figcaption>
              <strong>{lightbox.film.title}</strong>
              {lightbox.film.directors?.length ? ` · ${lightbox.film.directors.join(", ")}` : ""}
              <small>
                {previewMedia && reviewDimensions[lightbox.film.id]
                  ? `ISFD 2026 · ${reviewCopy.credit[locale]}`
                  : lightbox.film.discoveryPoster?.credit}
              </small>
            </figcaption>
          </figure>
        </MediaDialog>
      )}
      {(variant !== "expanded" || filmsPage) && archiveLink}
    </section>
  );
}
