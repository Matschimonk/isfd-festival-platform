import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { Info, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { l, type Locale, type LocalizedContent } from "./content";
import { useTouchPreview } from "./card-preview";
import { allowsVideoCardHover, allowsVideoPreview, canStartVideoPreview, clearVideoPreview, releasePlayback, resetVideo, startVideo } from "./video-playback";

export const cinematicReview = import.meta.env.VITE_ISFD_V8_MEDIA_REVIEW === "1";
const privateMedia = "/__v8_media_review/";
export const cinematicReviewUrl = (file: string) => privateMedia + file;
const motion = "(prefers-reduced-motion: no-preference)";

const copy = {
  play: l("Play video", "Riproduci il video", "Video abspielen"),
  playCeremony: l("Play award ceremony", "Riproduci la premiazione", "Preisverleihung abspielen"),
  playAtmosphere: l("Play cinema video", "Riproduci il video della sala", "Kinovideo abspielen"),
  details: l("Video details", "Dettagli video", "Videodetails"),
  pause: l("Pause", "Pausa", "Pause"),
  replay: l("Replay", "Ricomincia", "Erneut abspielen"),
  unmute: l("Turn sound on", "Attiva audio", "Ton einschalten"),
  mute: l("Mute", "Disattiva audio", "Stummschalten"),
  failed: l("Video unavailable.", "Video non disponibile.", "Video nicht verfügbar."),
  review: l("Local media review", "Revisione locale del video", "Lokale Videovorschau"),
  archive: l("From the 2026 closing recap · ISFD / TaxiDrivers", "Dal video di chiusura 2026 · ISFD / TaxiDrivers", "Aus dem Festivalrückblick 2026 · ISFD / TaxiDrivers"),
};

type Feature = {
  title: LocalizedContent;
  description: LocalizedContent;
  poster: string;
  source: string;
  mobileSource?: string;
  audio?: boolean;
  hoverPreview?: boolean;
  previewSource?: string;
  reviewOnly?: boolean;
  compact?: boolean;
};

export function CinematicVideoCard({ locale, title, description, poster, source, mobileSource, audio = false, hoverPreview = true, previewSource, reviewOnly = false, compact = false }: Feature & { locale: Locale }) {
  const stage = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [intentional, setIntentional] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const blockedPreview = useRef(false);

  function play(withIntent: boolean, rewind = false, enableSound = false) {
    const node = video.current;
    if (!node || (!withIntent && (blockedPreview.current || !canStartVideoPreview(node)))) return false;
    if (withIntent) setIntentional(true);
    setFailed(false);
    const mainSource = mobileSource && matchMedia("(max-width: 760px)").matches ? mobileSource : source;
    const playbackSource = withIntent ? mainSource : previewSource ?? mainSource;
    if (node.getAttribute("src") !== playbackSource) node.src = playbackSource;
    if (rewind || (node.paused && !playing && node.ended)) node.currentTime = 0;
    const silent = !withIntent || !audio || (!enableSound && muted);
    node.muted = silent;
    setMuted(silent);
    void startVideo(node, withIntent ? "manual" : "preview").catch((error: DOMException) => {
      if (error.name === "AbortError") return;
      if (withIntent) setFailed(true);
      else {
        blockedPreview.current = true;
        clearVideoPreview(node);
      }
    });
    return true;
  }

  const touch = useTouchPreview(stage, {
    enabled: hoverPreview,
    start: () => !intentional && play(false),
    stop: () => { if (video.current) clearVideoPreview(video.current); },
  });

  function activate() {
    const node = video.current;
    if (!node) return;
    if (node.paused || !intentional) play(true);
    else node.pause();
  }

  function stopPreview() {
    if (video.current?.dataset.videoMode === "preview") resetVideo(video.current);
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) stopPreview();
  }

  function changeSound() {
    const node = video.current;
    if (!node) return;
    if (!intentional) {
      play(true, false, true);
      return;
    }
    node.muted = !node.muted;
    setMuted(node.muted);
  }

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const preference = matchMedia(motion);
    const suspend = () => {
      if (document.hidden || (node.dataset.videoMode === "preview" && !allowsVideoPreview(false))) node.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) node.pause();
    });
    if (stage.current) observer.observe(stage.current);
    document.addEventListener("visibilitychange", suspend);
    preference.addEventListener("change", suspend);
    return () => {
      observer.disconnect();
      releasePlayback(node);
      document.removeEventListener("visibilitychange", suspend);
      preference.removeEventListener("change", suspend);
    };
  }, []);

  const canPause = playing && intentional;
  const playLabel = (canPause ? copy.pause : compact ? copy.playCeremony : copy.play)[locale];
  const controls = <div className="v8-cinematic-controls" role="group" aria-label={title[locale]}>
    <button className="v8-media-button" type="button" onClick={activate} aria-label={playLabel}>
      {canPause ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
    </button>
    {audio &&
      <button className="v8-media-button" type="button" aria-label={(muted ? copy.unmute : copy.mute)[locale]} onClick={changeSound}>
        {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      </button>}
    {!compact && started && intentional && <button className="v8-media-button" type="button" aria-label={copy.replay[locale]} onClick={() => play(true, true)}>
      <RotateCcw size={18} aria-hidden="true" />
    </button>}
  </div>;

  return <figure className="v8-cinematic-card" data-compact={compact} ref={stage} data-playing={playing} data-hover-preview={hoverPreview}
    {...touch}
    onPointerEnter={(event) => {
      if (hoverPreview && event.pointerType === "mouse" && !intentional && allowsVideoCardHover()) play(false);
    }}
    onPointerLeave={(event) => { if (event.pointerType === "mouse") stopPreview(); }}
    onFocusCapture={(event) => {
      if (hoverPreview && event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget) &&
        !intentional && video.current?.paused && allowsVideoPreview(false)) play(false);
    }}
    onBlurCapture={handleBlur}>
    <div className="v8-cinematic-screen touch-preview-surface">
      <video ref={video} poster={poster} muted={muted} playsInline preload="none" aria-label={title[locale]}
        onClick={activate}
        onPlaying={() => { setPlaying(true); setStarted(true); }}
        onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onError={() => { if (intentional) setFailed(true); setPlaying(false); }} />
      {!compact && controls}
    </div>
    <figcaption>
      <div className="v8-cinematic-caption">
        {reviewOnly && !compact && <span className="eyebrow">{copy.review[locale]}</span>}
        <strong>{title[locale]}</strong>
        <span>{description[locale]}</span>
        {failed && <span role="status">{copy.failed[locale]}</span>}
      </div>
      {compact && controls}
    </figcaption>
  </figure>;
}

export function CeremonyCinema({ locale }: { locale: Locale }) {
  return <CinematicVideoCard locale={locale}
    title={l("Award ceremony · 2026", "La premiazione · 2026", "Preisverleihung · 2026")}
    description={cinematicReview ? l("Closing montage · ISFD / TaxiDrivers", "Montaggio di chiusura · ISFD / TaxiDrivers", "Abschlussmontage · ISFD / TaxiDrivers")
      : l("Official trailer excerpt · ISFD / TaxiDrivers", "Estratto del trailer ufficiale · ISFD / TaxiDrivers", "Ausschnitt aus dem offiziellen Trailer · ISFD / TaxiDrivers")}
    poster={cinematicReview ? cinematicReviewUrl("ceremony-cut-poster.webp") : "/images/v59/archive-trophy.webp"}
    source={cinematicReview ? cinematicReviewUrl("ceremony-cut.mp4") : "/media/v59/archive-trophy.mp4"}
    audio={cinematicReview} compact />;
}

const clips = {
  discussion: {
    title: l("In conversation · 2026", "In conversazione · 2026", "Im Gespräch · 2026"),
    poster: "discussion-poster.webp", video: "discussion-excerpt.mp4",
  },
  gathering: {
    title: l("Festival gatherings · 2026", "Incontri al festival · 2026", "Begegnungen beim Festival · 2026"),
    poster: "gathering-poster.webp", video: "gathering-excerpt.mp4",
  },
  audience: {
    title: l("In the cinema · 2026", "In sala · 2026", "Im Kino · 2026"),
    poster: "audience-poster.webp", video: "audience-loop.mp4",
  },
};

export function DocumentaryExcerpt({ clip, locale }: { clip: keyof typeof clips; locale: Locale }) {
  const { title, poster, video } = clips[clip];
  return <CinematicVideoCard locale={locale}
    title={cinematicReview ? title : l("2026 festival closing recap", "Il racconto del festival 2026", "Festivalrückblick 2026")}
    description={copy.archive} source={cinematicReview ? cinematicReviewUrl(video) : "/v61-media/hero.mp4"}
    poster={cinematicReview ? cinematicReviewUrl(poster) : "/v61-media/lichtblick-crowd.webp"} reviewOnly={cinematicReview} />;
}

export function ProgrammeAtmosphere({ locale }: { locale: Locale }) {
  const overlayId = useId();
  const stage = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [manual, setManual] = useState(false);
  const [intro, setIntro] = useState(true);
  const [details, setDetails] = useState(false);
  const pending = useRef(false);
  const previewBlocked = useRef(false);

  useEffect(() => {
    if (!stage.current || !video.current) return;
    const node = video.current;
    let inViewport = false;
    let introduced = false;
    let introTimer = 0;
    function sync() {
      if (!inViewport || document.hidden) {
        node.pause();
        return;
      }
      if (!introduced && matchMedia(motion).matches) {
        introduced = true;
        introTimer = window.setTimeout(() => setIntro(false), 2300);
      }
      if (node.dataset.videoMode === "preview" && !allowsVideoPreview(false)) node.pause();
      if (stage.current?.matches(":hover") && allowsVideoCardHover()) play("preview");
    }
    const preference = matchMedia(motion);
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      sync();
    });
    observer.observe(stage.current);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      window.clearTimeout(introTimer);
      releasePlayback(node);
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function play(mode: "preview" | "manual") {
    const node = video.current;
    if (!node || (mode === "preview" && (pending.current || !node.paused || previewBlocked.current || !canStartVideoPreview(node)))) return false;
    if (!node.hasAttribute("src")) node.src = cinematicReview ? cinematicReviewUrl(clips.audience.video) : "/v61-media/hero.mp4";
    setManual(mode === "manual");
    pending.current = true;
    void startVideo(node, mode).catch((error: DOMException) => {
      if (mode === "preview" && error.name !== "AbortError") previewBlocked.current = true;
    }).finally(() => { pending.current = false; });
    return true;
  }

  const touch = useTouchPreview(stage, {
    start: () => play("preview"),
    stop: () => { if (video.current) clearVideoPreview(video.current); },
  });

  function stopPreview() {
    const node = video.current;
    if (node?.dataset.videoMode === "preview") node.pause();
  }

  function togglePlayback() {
    if (video.current?.paused || video.current?.dataset.videoMode === "preview") play("manual");
    else { previewBlocked.current = true; video.current?.pause(); }
  }

  const poster = cinematicReview ? cinematicReviewUrl(clips.audience.poster) : "/v61-media/lichtblick-crowd.webp";
  return <section className="v8-programme-cinema touch-preview-surface" ref={stage} aria-label={clips.audience.title[locale]}
    data-overlay={intro || details} data-playing={playing}
    {...touch}
    onPointerEnter={(event) => {
      if (event.pointerType === "mouse" && allowsVideoCardHover()) play("preview");
    }}
    onPointerMove={(event) => {
      if (event.pointerType === "mouse" && video.current?.paused && allowsVideoCardHover()) play("preview");
    }}
    onPointerLeave={(event) => {
      if (event.pointerType === "mouse") { previewBlocked.current = false; stopPreview(); }
    }}
    onFocusCapture={(event) => {
      if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget) &&
        allowsVideoPreview(false)) play("preview");
    }}
    onBlurCapture={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) stopPreview();
    }}>
    <video ref={video} poster={poster}
      muted loop playsInline preload="none" aria-hidden="true"
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <div className="v8-programme-cinema-copy" id={overlayId}>
      <p className="eyebrow">{copy.archive[locale]}</p>
      <h2>{clips.audience.title[locale]}</h2>
    </div>
    <div className="v8-programme-cinema-controls">
      <button className="v8-media-button v8-programme-details" type="button" aria-controls={overlayId}
        aria-expanded={intro || details} aria-label={copy.details[locale]}
        onClick={() => { setIntro(false); setDetails(!(intro || details)); }}>
        <Info size={18} aria-hidden="true" />
      </button>
      <button className="v8-media-button" type="button" aria-label={(playing && manual ? copy.pause : copy.playAtmosphere)[locale]}
        onClick={togglePlayback}>
        {playing && manual ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </div>
  </section>;
}
