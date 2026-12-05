import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, Volume2, VolumeX, Maximize, RotateCcw } from "lucide-react";
import { l, type Film, type Locale } from "./content";
import { heroHeadline, ui, pages, taxiDriversAward } from "./copy";
import { experience } from "./experience-content";
import { link } from "./routes";
import { festivalTrailerUrl } from "./festival-trailer";
import { HeadlineReveal, SilverCard } from "./PublicMotion";
import { releasePlayback, startVideo, whenPlaybackIdle } from "./video-playback";

const media = "/v61-media/";
const awardLabel = l("The Award", "The Award", "Der Preis");
const bestFilm = l("Best Film · 2026", "Miglior film · 2026", "Bester Film · 2026");
const trophyCredit = "Kevin Anthony Lavandero & Glenn Beekhof";
const trophyBy = l("Trophy by", "Statuetta di", "Trophäe von");
const labels = {
  play: l("Play festival video", "Riproduci il video del festival", "Festivalvideo abspielen"),
  pause: l("Pause festival video", "Pausa video del festival", "Festivalvideo pausieren"),
  sound: l("Turn sound on", "Attiva audio", "Ton einschalten"),
  mute: l("Mute sound", "Disattiva audio", "Ton ausschalten"),
  unavailable: l("Video unavailable. Please try again later.", "Video non disponibile. Riprova più tardi.", "Video nicht verfügbar. Bitte später erneut versuchen."),
  details: l("Video details", "Dettagli video", "Videodetails"),
  replay: l("Replay", "Ricomincia", "Neu starten"),
  watch: l("Watch full film", "Guarda il film completo", "Vollständigen Film ansehen"),
  full: l("View fullscreen", "Visualizza a schermo intero", "Vollbild anzeigen"),
  credit: l("From the 2026 festival · ISFD / TaxiDrivers", "Dal festival 2026 · ISFD / TaxiDrivers", "Aus dem Festival 2026 · ISFD / TaxiDrivers"),
};

const destinations = [
  { page: "films", label: l("Films", "Film", "Filme"), anchor: "" },
  { page: "programme", label: pages.programme, anchor: "" },
  { page: "awards", label: pages.awards, anchor: "" },
  { page: "academy", label: l("People & Stories", "Persone e storie", "Menschen & Geschichten"), anchor: "" },
  { page: "programme", label: experience.social, anchor: "#social" },
] as const;

export function DiscoverHero({ locale, awardFilm }: { locale: Locale; awardFilm?: Film }) {
  const video = useRef<HTMLVideoElement>(null);
  const manualPause = useRef(false);
  const canPlay = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [awardVisible, setAwardVisible] = useState(false);
  const [awardHeld, setAwardHeld] = useState(false);
  const [intro, setIntro] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const showDetails = intro || hovered || focused || tapped;
  useEffect(() => {
    setLandscape(new URLSearchParams(location.search).get("hero") === "landscape");
    const timer = window.setTimeout(() => setIntro(false), 4500);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    setFullscreen(typeof node.requestFullscreen === "function");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = true;
    function update() {
      if (!node) return;
      canPlay.current = visible && !document.hidden && !motion.matches && !connection?.saveData && !manualPause.current;
      if (!canPlay.current) {
        node.pause();
        return;
      }
      setLoaded(true);
      if (node.readyState >= 2) void startVideo(node, "hero").catch(() => setPlaying(false));
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        setIntro(false);
        setHovered(false);
        setFocused(false);
        setTapped(false);
      }
      update();
    }, { threshold: 0.15 });
    observer.observe(node);
    const unsubscribe = whenPlaybackIdle(update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      unsubscribe();
      releasePlayback(node);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      node.pause();
    };
  }, []);
  useEffect(() => {
    if (loaded && canPlay.current && video.current) {
      void startVideo(video.current, "hero").catch(() => setPlaying(false));
    }
  }, [loaded]);
  function toggle() {
    const node = video.current;
    if (!node) return;
    if (!node.paused) {
      manualPause.current = true;
      canPlay.current = false;
      node.pause();
    } else {
      manualPause.current = false;
      canPlay.current = true;
      setLoaded(true);
      if (loaded) void startVideo(node, "manual").catch(() => setPlaying(false));
    }
  }
  function syncAward(node: HTMLVideoElement, mediaTime: number) {
    const remaining = node.duration - mediaTime;
    setAwardVisible(!node.paused && !node.seeking &&
      remaining > .30 && remaining <= 2.40 &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches);
  }

  useEffect(() => {
    const node = video.current;
    if (!node?.requestVideoFrameCallback || !awardFilm) return;
    let frameId: number;
    const frame = (_now: number, metadata: VideoFrameCallbackMetadata) => {
      syncAward(node, metadata.mediaTime);
      frameId = node.requestVideoFrameCallback(frame);
    };
    frameId = node.requestVideoFrameCallback(frame);
    return () => node.cancelVideoFrameCallback(frameId);
  }, [awardFilm]);

  return <section className={"v8-discover" + (landscape ? " v8-landscape-comparison" : "")} aria-label={ui.headline[locale]}>
    <div className={"v8-hero-stage" + (playing ? " is-playing" : "")}
      data-details={showDetails ? "visible" : "hidden"}
      onPointerEnter={(event) => { if (event.pointerType === "mouse" && window.innerWidth > 760 && matchMedia("(hover: hover) and (pointer: fine)").matches) setHovered(true); }}
      onPointerLeave={() => { setHovered(false); setIntro(false); }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}
      onKeyDown={(event) => { if (event.key === "Escape") { setIntro(false); setTapped(false); setFocused(false); setHovered(false); } }}>
      <video ref={video} className="v8-hero-video" muted={muted} loop playsInline
        poster={media + "hero-poster.webp"} preload="none"
        src={loaded && !failed ? media + "hero.mp4" : undefined}
        onCanPlay={({ currentTarget }) => {
          if (canPlay.current && !document.hidden && currentTarget.paused) {
            void startVideo(currentTarget, "hero").catch(() => setPlaying(false));
          }
        }}
        onPlaying={() => setPlaying(true)}
        onPause={() => { setPlaying(false); setAwardVisible(false); }}
        onSeeking={() => setAwardVisible(false)}
        onTimeUpdate={({ currentTarget: node }) => {
          if (typeof node.requestVideoFrameCallback !== "function") syncAward(node, node.currentTime);
        }}
        onError={() => { setFailed(true); setPlaying(false); setAwardVisible(false); }}
        aria-label={labels.play[locale]} />
      {awardFilm && <a className="v8-hero-award" href={link(locale, "awards")} data-visible={awardVisible || awardHeld}
        aria-label={`${taxiDriversAward} · ${bestFilm[locale]} · ${awardFilm.title}`}
        onPointerEnter={(event) => { if (awardVisible && event.pointerType === "mouse") setAwardHeld(true); }}
        onPointerLeave={() => setAwardHeld(false)}>
        <img src="/images/v62/trophy-small.webp" alt="" width={480} height={480} decoding="async" />
        <div className="v8-hero-award-copy">
          <p className="v8-award-kicker">{taxiDriversAward} · {bestFilm[locale]}</p>
          <p className="v8-award-title">{awardLabel[locale]}</p>
          <p className="v8-award-film">{awardFilm.title}</p>
          {awardFilm.directors?.length ? <p className="v8-award-director">{awardFilm.directors.join(", ")}</p> : null}
          <p className="v8-award-creators">{trophyBy[locale]} {trophyCredit}</p>
        </div>
        <span className="v8-hero-award-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
      </a>}
      <div className="v8-hero-shade" />
      <div className="v8-hero-text" id="v8-video-details">
        <p className="v8-kicker">ITALY SHORT FILM DAYS BERLIN</p>
        <HeadlineReveal lines={heroHeadline[locale]} label={ui.headline[locale]} />
        <p className="v8-date">
          <strong>{ui.date[locale].replace(/\s+–\s+/g, "–")}</strong>
          <span>{ui.heroDateStatus[locale]}</span>
        </p>
      </div>
      <div className="v8-video-bar">
        <span className="v8-video-credit">{labels.credit[locale]}{failed && <span role="status"> · {labels.unavailable[locale]}</span>}</span>
        <div className="v8-video-controls">
          <button type="button" className="v8-details-toggle" aria-expanded={tapped} aria-controls="v8-video-details"
            onClick={() => { setIntro(false); setFocused(false); setTapped(!tapped); }}>{labels.details[locale]}</button>
          <a className="v8-watch-full" href={festivalTrailerUrl} target="_blank" rel="noreferrer">{labels.watch[locale]}</a>
          {!failed && <button type="button" aria-label={labels.replay[locale]} onClick={() => {
            if (video.current) video.current.currentTime = 0;
            manualPause.current = false;
            canPlay.current = true;
            setLoaded(true);
            if (video.current) void startVideo(video.current, "manual").catch(() => setPlaying(false));
          }}><RotateCcw size={18} /></button>}
          {!failed && <button type="button" onClick={toggle} aria-label={(playing ? labels.pause : labels.play)[locale]}>
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>}
          {!failed && <button type="button" onClick={() => setMuted(!muted)} aria-label={(muted ? labels.sound : labels.mute)[locale]} aria-pressed={!muted}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>}
          {fullscreen && !failed && <button type="button" aria-label={labels.full[locale]}
            onClick={() => { void video.current?.requestFullscreen().catch(() => {}); }}><Maximize size={18} /></button>}
        </div>
      </div>
    </div>
    <nav className="v8-silver-nav shell" aria-label={l("Explore the festival", "Esplora il festival", "Festival entdecken")[locale]}>
      {destinations.map((item, index) => <SilverCard key={item.label.en} index={index}
        href={link(locale, item.page) + item.anchor}>{item.label[locale]}</SilverCard>)}
    </nav>
  </section>;
}
