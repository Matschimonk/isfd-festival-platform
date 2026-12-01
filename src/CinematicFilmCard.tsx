import { releasePlayback } from "./video-playback";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Maximize2, Play } from "lucide-react";
import { l, localizedEditorialText, type EditorialImage, type Film, type Locale } from "./content";
import { MediaDialog } from "./LocalReview";
import { link } from "./routes";
import { cinematicExperience } from "./release-mode";
import { archiveEditorialDraft } from "./ArchiveEditorialReview";
import { playingGodTrailer } from "./TaxiDriversReading";
import { useTouchPreview } from "./card-preview";
import "./cinematic-film-cards.css";

export type FilmCardVariant = "current" | "overlay" | "expanded";

const variants: { value: FilmCardVariant; label: ReturnType<typeof l> }[] = [
  { value: "current", label: l("Current", "Attuale", "Aktuell") },
  { value: "overlay", label: l("A · Cinematic overlay", "A · Testo sull’immagine", "A · Filmtext im Bild") },
  { value: "expanded", label: l("B · Floating preview", "B · Anteprima sospesa", "B · Schwebende Vorschau") },
];

const copy = {
  compare: l("Compare film card designs", "Confronta le schede dei film", "Filmkarten vergleichen"),
  preview: l("Preview", "Anteprima", "Vorschau"),
  details: l("View film", "Scheda del film", "Zum Film"),
  trailer: l("Watch trailer", "Guarda il trailer", "Trailer ansehen"),
  archive: l("2026 archive", "Archivio 2026", "Archiv 2026"),
  original: l("Programme text", "Testo del programma", "Programmtext"),
  translation: l("Draft translation", "Bozza di traduzione", "Übersetzungsentwurf"),
};

export function FilmCardComparison({ locale, variant }: { locale: Locale; variant: FilmCardVariant }) {
  return (
    <nav className="film-card-comparison" aria-label={copy.compare[locale]}>
      {variants.map(({ value, label }) => (
        <a key={value} href={`?film-cards=${value}#film-discovery`}
          aria-current={value === variant ? "true" : undefined}>
          {label[locale]}
        </a>
      ))}
    </nav>
  );
}

type CardProps = {
  film: Film;
  locale: Locale;
  variant: Exclude<FilmCardVariant, "current">;
  image?: EditorialImage;
  trailer?: { url: string; credit: string };
  railMoving?: boolean;
  eager?: boolean;
  onFloatingWheel?: (event: WheelEvent) => void;
};

const finePointer = "(hover: hover) and (pointer: fine)";
const animatedPointer = `${finePointer} and (prefers-reduced-motion: no-preference)`;

function FilmArtwork({ image, locale, preview, eager = false }: Pick<CardProps, "image" | "locale" | "eager"> & { preview?: string }) {
  const [failedSource, setFailedSource] = useState<string>();
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = video.current;
    if (node) return () => releasePlayback(node);
  }, [preview]);
  const allowedImage = image && (image.rights === "approved" ||
    (import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1" && image.src.startsWith("/__isfd_local_review/")));
  return (
    <div className="cinematic-card-art">
      {allowedImage && image && failedSource !== image.src ? (
        <img src={image.src} alt={image.alt[locale]} width={image.width} height={image.height}
          srcSet={image.variants?.map(({ src, width }) => `${src} ${width}w`).join(", ")}
          sizes="(max-width: 620px) 78vw, 460px" loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} onError={() => setFailedSource(image.src)} />
      ) : (
        <span className="cinematic-card-artwork-fallback">{l("Film still unavailable", "Fotogramma non disponibile", "Filmbild nicht verfügbar")[locale]}</span>
      )}
      {preview && allowedImage && (
        <video ref={video} muted playsInline autoPlay preload="none" aria-hidden="true" src={preview}
          onPlaying={(event) => { event.currentTarget.dataset.playing = ""; }}
          onPause={(event) => { delete event.currentTarget.dataset.playing; }}
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime >= 5) event.currentTarget.pause();
          }} />
      )}
    </div>
  );
}

function FilmInformation({ film, locale, trailer, extended = false }: Pick<CardProps, "film" | "locale" | "trailer"> & { extended?: boolean }) {
  const synopsis = localizedEditorialText(film.synopsis, locale);
  const draft = archiveEditorialDraft(film);
  const previewSynopsis = extended && !synopsis && film.id !== "a-domani" && draft?.synopsis?.[locale];
  const officialTrailer = trailer ?? (film.id === "playing-god" ? playingGodTrailer : undefined);
  const metadata = [film.directors?.join(", "), film.minutes && `${film.minutes} min`,
    film.year ?? draft?.year ?? (film.edition === 2026 ? copy.archive[locale] : film.edition)].filter(Boolean);
  return (
    <>
      <p className="cinematic-card-meta">{metadata.join(" · ")}</p>
      {synopsis && <p className="cinematic-card-synopsis">{synopsis}</p>}
      {previewSynopsis && <p className="cinematic-card-synopsis">
        <small>{(locale === "it" ? copy.original : copy.translation)[locale]}</small>{previewSynopsis}
      </p>}
      <div className="cinematic-card-actions">
        <a href={link(locale, "films", film.id)}
          data-v6-film-link={cinematicExperience() && extended ? "" : undefined}>
          {copy.details[locale]} <ArrowUpRight size={15} aria-hidden="true" /></a>
        {officialTrailer && <a href={officialTrailer.url} aria-label={`${copy.trailer[locale]} · ${officialTrailer.credit}`}>
          <Play size={14} aria-hidden="true" /> {copy.trailer[locale]}
        </a>}
      </div>
    </>
  );
}

function approvedPreview(preview: Film["discoveryPreview"]) {
  if (preview?.rights !== "approved" || !preview.credit.trim()) return;
  try {
    const url = new URL(preview.src, window.location.origin);
    if (!url.username && !url.password && (url.protocol === "https:" || url.origin === location.origin)) {
      return url.href;
    }
  } catch {
    return;
  }
}

const collapseDuration = 180;

function floatingPlacement(card: HTMLLIElement): CSSProperties | undefined {
  const section = card.closest(".cinema-rail");
  const controls = section?.querySelector(".film-card-review-controls") ??
    section?.querySelector(".cinema-rail-header");
  const navigationBottom = controls?.getBoundingClientRect().bottom ?? 0;
  const stickyBottom = document.querySelector(".festival-header")?.getBoundingClientRect().bottom ?? 0;
  const followingTop = section?.nextElementSibling?.getBoundingClientRect().top ?? Infinity;
  const gutter = 26;
  const minTop = Math.max(gutter, navigationBottom + 10, stickyBottom + 10);
  const maxBottom = Math.min(window.innerHeight - gutter, followingTop - 10);
  const aspect = .90;
  const viewportWidth = document.documentElement.clientWidth;
  const width = Math.floor(Math.min(
    viewportWidth - 2 * gutter,
    (maxBottom - minTop) / aspect,
    Math.max(card.offsetWidth + 12, 290),
    420,
  ));
  if (width < 256) return;
  const height = Math.floor(width * aspect);
  const rect = card.getBoundingClientRect();
  const left = Math.max(gutter, Math.min(viewportWidth - width - gutter, rect.left + (rect.width - width) / 2));
  const top = Math.max(minTop, Math.min(maxBottom - height, rect.top - 14));
  return {
    width, height, left, top,
    "--float-offset-x": `${rect.left - left}px`,
    "--float-offset-y": `${rect.top - top}px`,
    "--float-scale-x": card.offsetWidth / width,
    "--float-scale-y": card.offsetHeight / height,
  } as CSSProperties;
}

export function CinematicFilmCard(props: CardProps) {
  const { film, locale, variant, image, railMoving = false, onFloatingWheel } = props;
  const card = useRef<HTMLLIElement>(null);
  const floating = useRef<HTMLElement>(null);
  const openTimer = useRef(0);
  const mediaTimer = useRef(0);
  const closeTimer = useRef(0);
  const removeTimer = useRef(0);
  const suppressHover = useRef(false);
  const keyboardPreview = useRef(false);
  const wasMoving = useRef(false);
  const [position, setPosition] = useState<CSSProperties>();
  const [closing, setClosing] = useState(false);
  const [preview, setPreview] = useState<string>();
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [touchExpanded, setTouchExpanded] = useState(false);
  const [touchSource, setTouchSource] = useState<string>();
  const touch = useTouchPreview(card, {
    enabled: !opener,
    automatic: film.discoveryPreview?.rights === "approved" && image?.rights === "approved" &&
      film.discoveryPreview.src.startsWith("/") && !film.discoveryPreview.src.startsWith("//"),
    start: () => {
      const source = image?.rights === "approved" ? approvedPreview(film.discoveryPreview) : undefined;
      setTouchSource(source);
      setTouchExpanded(true);
      return true;
    },
    stop: () => {
      setTouchSource(undefined);
      setTouchExpanded(false);
    },
  });

  const collapse = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(mediaTimer.current);
    window.clearTimeout(closeTimer.current);
    setPreview(undefined);
    if (!floating.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPosition(undefined);
      return;
    }
    if (removeTimer.current) return;
    if (floating.current.contains(document.activeElement)) {
      card.current?.querySelector<HTMLButtonElement>(".cinematic-card-trigger")?.focus({ preventScroll: true });
    }
    setClosing(true);
    removeTimer.current = window.setTimeout(() => {
      removeTimer.current = 0;
      setClosing(false);
      setPosition(undefined);
    }, collapseDuration);
  }, []);

  function leaveCard(relatedTarget: EventTarget | null) {
    if (relatedTarget instanceof Node &&
      (floating.current?.contains(relatedTarget) || card.current?.contains(relatedTarget))) return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(mediaTimer.current);
    setHovering(false);
    setPreview(undefined);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(collapse, 50);
  }

  const enterCard = useCallback((pointerType: string) => {
    const node = card.current;
    if (!node || (pointerType === "keyboard" && window.innerWidth <= 760) ||
      (pointerType !== "keyboard" && (pointerType !== "mouse" || !window.matchMedia(finePointer).matches)) ||
      suppressHover.current || node.parentElement?.hasAttribute("data-preview-scrolling")) return;
    keyboardPreview.current = pointerType === "keyboard";
    setDismissed(false);
    setHovering(true);
    window.clearTimeout(closeTimer.current);
    if (variant === "expanded") {
      if (floating.current && !removeTimer.current) return;
      window.clearTimeout(openTimer.current);
      openTimer.current = window.setTimeout(() => {
        if (node.parentElement?.matches("[data-dragging], [data-preview-scrolling]")) return;
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top >= window.innerHeight) return;
        const placement = floatingPlacement(node);
        if (placement) setPosition(placement);
      }, 220);
    }
    const source = approvedPreview(film.discoveryPreview);
    if (source && window.matchMedia(animatedPointer).matches) {
      window.clearTimeout(mediaTimer.current);
      mediaTimer.current = window.setTimeout(() => {
        if (!node.parentElement?.matches("[data-dragging], [data-preview-scrolling]")) setPreview(source);
      }, 700);
    }
  }, [film.discoveryPreview, variant]);

  useEffect(() => () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(mediaTimer.current);
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(removeTimer.current);
  }, []);

  useEffect(() => {
    if (variant !== "expanded") return;
    if (railMoving) {
      collapse();
    } else if (wasMoving.current && !opener && card.current?.matches(":hover, :focus-within")) {
      enterCard(card.current.matches(":focus-within") ? "keyboard" : "mouse");
    }
    wasMoving.current = railMoving;
  }, [collapse, enterCard, opener, railMoving, variant]);

  useEffect(() => {
    const node = floating.current;
    if (!node || !onFloatingWheel) return;
    node.addEventListener("wheel", onFloatingWheel, { passive: false });
    return () => node.removeEventListener("wheel", onFloatingWheel);
  }, [onFloatingWheel, position]);

  useEffect(() => {
    if (opener || (!hovering && !position && !preview)) return;
    function close(event?: Event) {
      if (event?.target instanceof Node && floating.current?.contains(event.target)) return;
      if (keyboardPreview.current && card.current?.contains(document.activeElement) && !suppressHover.current) {
        // A focus change can scroll the page before the delayed preview opens.
        // Start the placement timer again once that scroll and the rail have settled.
        if (position) collapse();
        enterCard("keyboard");
      } else {
        collapse();
      }
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        suppressHover.current = true;
        setDismissed(true);
        collapse();
      }
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function motionChanged() {
      if (motion.matches) {
        window.clearTimeout(mediaTimer.current);
        setPreview(undefined);
      }
    }
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("keydown", key);
    motion.addEventListener("change", motionChanged);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("keydown", key);
      motion.removeEventListener("change", motionChanged);
    };
  }, [collapse, enterCard, hovering, position, preview, opener]);

  return (
    <li ref={card} className="cinema-rail-item cinematic-card" data-film={film.id} {...touch}
      data-expanded={position ? "" : undefined} data-dismissed={dismissed ? "" : undefined}
      data-touch-preview={touchExpanded ? "" : undefined}
      onPointerEnter={(event) => enterCard(event.pointerType)}
      onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) enterCard("keyboard"); }}
      onBlurCapture={(event) => {
        if (event.relatedTarget instanceof Node &&
            (card.current?.contains(event.relatedTarget) || floating.current?.contains(event.relatedTarget))) return;
        keyboardPreview.current = false;
        suppressHover.current = false;
        leaveCard(event.relatedTarget);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "touch") return;
        if (keyboardPreview.current && card.current?.contains(document.activeElement)) return;
        if (!(event.relatedTarget instanceof Node && floating.current?.contains(event.relatedTarget))) {
          suppressHover.current = false;
          setDismissed(false);
        }
        leaveCard(event.relatedTarget);
      }}
      onPointerDown={(event) => {
        if (event.target instanceof Element && event.target.closest("button, a")) {
          window.clearTimeout(openTimer.current);
          window.clearTimeout(mediaTimer.current);
        }
      }}>
      <div className="cinematic-card-image">
        <FilmArtwork image={image} locale={locale} eager={props.eager} preview={touchSource ?? (variant === "overlay" ? preview : undefined)} />
        <button className="cinematic-card-trigger" type="button" aria-haspopup="dialog"
          aria-label={`${copy.preview[locale]} · ${film.title}`}
          onClick={(event) => {
            window.clearTimeout(closeTimer.current);
            window.clearTimeout(openTimer.current);
            window.clearTimeout(mediaTimer.current);
            window.clearTimeout(removeTimer.current);
            removeTimer.current = 0;
            setClosing(false);
            suppressHover.current = true;
            setDismissed(true);
            setHovering(false);
            setPosition(undefined);
            setPreview(undefined);
            setOpener(event.currentTarget);
          }}>
          <Maximize2 size={17} aria-hidden="true" />
        </button>
        <div className="cinematic-card-copy">
          {cinematicExperience() ? (
            <a className="cinematic-card-title v6-card-title touch-preview-surface" href={link(locale, "films", film.id)}
              data-v6-film-link="">{film.title}</a>
          ) : <strong className="cinematic-card-title">{film.title}</strong>}
          <div className="cinematic-card-extra"><div><FilmInformation {...props} /></div></div>
        </div>
      </div>
      {position && createPortal(
        <aside ref={floating} className="cinematic-card-float" style={position} aria-label={film.title}
          data-closing={closing ? "" : undefined} inert={closing || undefined}
          onPointerDown={(event) => {
            event.stopPropagation();
            if (event.pointerType !== "mouse") collapse();
          }}
          onPointerEnter={() => window.clearTimeout(closeTimer.current)}
          onPointerLeave={(event) => {
            suppressHover.current = false;
            leaveCard(event.relatedTarget);
          }}>
          <FilmArtwork image={image} locale={locale} preview={preview} />
          <div className="cinematic-card-float-copy">
            <h3>{film.title}</h3>
            <FilmInformation {...props} extended />
          </div>
        </aside>,
        document.body,
      )}
      {opener && <MediaDialog title={film.title} opener={opener} locale={locale} onClose={() => setOpener(null)}>
        <div className="cinematic-card-modal">
          <FilmArtwork image={image} locale={locale} />
          {image?.credit && <p className="cinematic-card-credit">{image.credit}</p>}
          <FilmInformation {...props} extended />
        </div>
      </MediaDialog>}
    </li>
  );
}
