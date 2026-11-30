import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { l, type Locale } from "./content";
import { pages, ui } from "./copy";
import { PreviewMark } from "./DirectorPreview";
import { localMedia, previewMedia, MediaDialog, reviewCopy } from "./LocalReview";
import { link } from "./routes";
import { releaseV61 } from "./release-mode";
import { releaseMediaPrefix } from "./release-media";

const copy = {
  pauseShort: l("Pause", "Pausa", "Pause"),
  playShort: l("Play", "Riproduci", "Abspielen"),
  recap: l("2026 festival recap", "Riepilogo del festival 2026", "Festivalrückblick 2026"),
  watch: l("Watch trailer", "Guarda il trailer", "Trailer ansehen"),
  play: l("Play background video", "Riproduci il video di sfondo", "Hintergrundvideo abspielen"),
  pause: l("Pause background video", "Pausa video di sfondo", "Pause für das Hintergrundvideo"),
};

export function CinematicHero({ locale }: { locale: Locale }) {
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [wantsMotion, setWantsMotion] = useState(true);
  const [failed, setFailed] = useState(false);
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const resumeAfterTrailer = useRef(false);
  const [first, ...rest] = ui.headline[locale].split(/(?<=\.)\s+/);
  const movingHero = previewMedia || releaseV61;
  const heroMedia = (name: string) => releaseV61 ? releaseMediaPrefix + name : localMedia(name);
  const poster = movingHero ? heroMedia("hero-poster.webp") : "/images/hero.webp";

  useEffect(() => {
    if (!movingHero) return;
    const query = matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)");
    let inView = !releaseV61;
    function update() {
      const allowed = query.matches && inView && !document.hidden;
      if (!allowed) {
        video.current?.pause();
        setPlaying(false);
      }
      setMotionAllowed(allowed);
    }
    const observer = releaseV61 && stage.current && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting && entry.intersectionRatio >= .45;
          update();
        }, { threshold: .45 }) : undefined;
    if (stage.current) observer?.observe(stage.current);
    update();
    query.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer?.disconnect();
      query.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [movingHero]);

  function openTrailer(button: HTMLButtonElement) {
    const background = video.current;
    resumeAfterTrailer.current = !!background && !background.paused;
    background?.pause();
    setOpener(button);
  }

  const showVideo = movingHero && motionAllowed && !failed;
  return (
    <section className="v5-hero">
      <div className="v5-hero-media" ref={stage}>
        <img
          src={poster}
          srcSet={movingHero ? `${heroMedia("hero-poster-small.webp")} 640w, ${poster} 1280w` : undefined}
          sizes={movingHero ? "(max-width: 760px) 90vw, 50vw" : undefined}
          width={movingHero ? 1280 : 2100}
          height={movingHero ? 720 : 700}
          alt=""
          fetchPriority="high"
        />
        {showVideo && (
          <>
            <video
              ref={video}
              aria-hidden="true"
              muted
              autoPlay={wantsMotion && !opener}
              loop
              playsInline
              preload="metadata"
              poster={poster}
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setFailed(true)}
            >
              {!releaseV61 && <source src={heroMedia("hero.webm")} type="video/webm" />}
              <source src={heroMedia("hero.mp4")} type="video/mp4" />
            </video>
            <button
              className="v5-motion-control"
              type="button"
              aria-label={playing ? copy.pause[locale] : copy.play[locale]}
              onClick={() => {
                const node = video.current;
                if (!node) return;
                setWantsMotion(node.paused);
                if (node.paused) void node.play().catch(() => setFailed(true));
                else node.pause();
              }}
            >
              {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              {playing ? copy.pauseShort[locale] : copy.playShort[locale]}
            </button>
          </>
        )}
        {previewMedia && <span className="v5-local-label">{copy.recap[locale]} · {reviewCopy.only[locale]}</span>}
      </div>
      <div className="shell v5-hero-copy">
        <div className="v5-hero-heading">
          <PreviewMark locale={locale} />
          <p className="eyebrow">{ui.date[locale]}</p>
          <h1>
            <span>{first}</span>{rest.length > 0 && <> <span>{rest.join(" ")}</span></>}
          </h1>
        </div>
        <div className="v5-hero-details">
          <div className="hero-actions">
            <a className="primary" href={link(locale, "programme")}>
              {pages.programme[locale]} <ArrowRight size={17} aria-hidden="true" />
            </a>
            {previewMedia ? (
              <button type="button" className="secondary" aria-haspopup="dialog" onClick={(event) => openTrailer(event.currentTarget)}>
                {copy.watch[locale]} <Play size={16} aria-hidden="true" />
              </button>
            ) : (
              <a className="secondary" href={link(locale, "archive")}>
                {ui.archive[locale]} <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
          </div>
          <p className="exact">{ui.exact[locale]}</p>
        </div>
      </div>
      {opener && (
        <MediaDialog
          title={copy.watch[locale]}
          opener={opener}
          locale={locale}
          onClose={() => {
            setOpener(null);
            if (resumeAfterTrailer.current && motionAllowed) {
              void video.current?.play().catch(() => setFailed(true));
            }
          }}
        >
          <video
            className="v5-full-trailer"
            src={localMedia("trailer.mp4")}
            controls
            playsInline
            preload="metadata"
          />
          <p className="v5-dialog-credit">
            {reviewCopy.only[locale]} · Italy Short Film Days Berlin 2026 · TXDRIVRS
          </p>
        </MediaDialog>
      )}
    </section>
  );
}

export function TrophyPresentation({ locale }: { locale: Locale }) {
  if (!previewMedia) return null;
  const title = l("Golden trophy", "Trofeo dorato", "Goldene Trophäe");
  return (
    <figure className="v5-trophy">
      <div className="v5-trophy-images">
        <img className="v5-trophy-day" src={localMedia("trophy-day.webp")}
          srcSet={`${localMedia("trophy-day-small.webp")} 433w, ${localMedia("trophy-day.webp")} 633w`}
          sizes="286px" alt={title[locale]} loading="lazy" />
        <img className="v5-trophy-night" src={localMedia("trophy-night.webp")}
          srcSet={`${localMedia("trophy-night-small.webp")} 640w, ${localMedia("trophy-night.webp")} 1440w`}
          sizes="(max-width: 760px) 90vw, 770px" alt={title[locale]} loading="lazy" />
      </div>
      <figcaption>Italy Short Film Days Berlin 2026 · {reviewCopy.credit[locale]}</figcaption>
    </figure>
  );
}
