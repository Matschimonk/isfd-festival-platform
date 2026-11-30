import { useEffect, useRef, useState } from "react";
import { l, type Locale } from "./content";
import { cinematicReview, cinematicReviewUrl } from "./CinematicMedia";
import { allowsVideoPreview, releasePlayback, startVideo } from "./video-playback";

const caption = l(
  "Gold Cameraman sculpture on a circular plinth · original Blender studio",
  "Cameraman dorato su un basamento circolare · studio Blender originale",
  "Goldene Kameramann-Skulptur auf rundem Sockel · Original aus Blender",
);
const activate = l("Rotate the Cameraman trophy", "Ruota la statuetta Cameraman", "Kameramann-Trophäe drehen");
const still = l("Static trophy view", "Vista statica della statuetta", "Standbild der Trophäe");
const error = l("Video unavailable. The trophy still is shown.", "Video non disponibile. È visibile l’immagine della statuetta.", "Video nicht verfügbar. Das Standbild bleibt sichtbar.");
const alternatives = l("See the trophy from other angles", "Guarda la statuetta da altre angolazioni", "Trophäe aus weiteren Perspektiven");
const angles = [
  { image: "turntable-quarter.webp", alt: l("Cameraman, quarter-turn view", "Cameraman, vista a 90°", "Kameramann, 90°-Ansicht") },
  { image: "turntable-back.webp", alt: l("Cameraman, rear view", "Cameraman, vista posteriore", "Kameramann, Rückansicht") },
  { image: "turntable-three-quarter.webp", alt: l("Cameraman, three-quarter-turn view", "Cameraman, vista a 270°", "Kameramann, 270°-Ansicht") },
];
const instruction = l(
  "Hover, tap or focus the image for one full turn.",
  "Passa sopra, tocca o seleziona l’immagine per una rotazione completa.",
  "Mit Maus, Tipp oder Tastaturfokus eine volle Drehung starten.",
);

export function TrophyReveal({ locale, alt }: { locale: Locale; alt: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const running = useRef(false);
  const [rotationAllowed, setRotationAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  function finish() {
    running.current = false;
    setVisible(false);
    if (video.current) releasePlayback(video.current);
  }

  function rotate(explicit = false) {
    if (!cinematicReview) return;
    const node = video.current;
    if (!node || running.current || !rotationAllowed || failed) return;
    running.current = true;
    if (!node.hasAttribute("src")) node.src = cinematicReviewUrl("cameraman-turntable.mp4");
    if (node.readyState >= HTMLMediaElement.HAVE_METADATA) node.currentTime = 0;
    void startVideo(node, "turntable", explicit).then((started) => {
      if (!started) finish();
    }).catch((reason: DOMException) => {
      finish();
      if (reason.name !== "AbortError") setFailed(true);
    });
  }

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => {
      setRotationAllowed(motion.matches && Boolean(node.canPlayType("video/mp4")));
      if (!motion.matches) node.pause();
    };
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      releasePlayback(node);
    };
  }, []);

  const accessible = cinematicReview && rotationAllowed && !failed;
  const poster = cinematicReview ? cinematicReviewUrl("turntable-poster.webp") : "/images/v62/trophy.webp";
  return <figure className="v8-turntable">
    <button type="button" className="v8-turntable-stage" data-rotating={visible}
      aria-label={accessible ? activate[locale] : `${still[locale]} · ${alt}`}
      disabled={!accessible}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && allowsVideoPreview()) rotate();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible") && allowsVideoPreview(false)) rotate();
      }}
      onClick={() => rotate(true)}>
      <img src={poster} alt={alt} width={432} height={432} decoding="async" />
      {cinematicReview && <video ref={video} muted preload="none" playsInline aria-hidden="true"
        onPlaying={() => setVisible(true)} onEnded={finish} onPause={finish}
        onError={() => { finish(); setFailed(true); }} />}
    </button>
    <figcaption>
      <span>{caption[locale]}</span>
      {accessible && <span>{instruction[locale]}</span>}
      {failed && <span role="status">{error[locale]}</span>}
      {cinematicReview && <details className="v8-turntable-angles">
        <summary>{alternatives[locale]}</summary>
        <ul>{angles.map((angle) => <li key={angle.image}>
          <img src={cinematicReviewUrl(angle.image)} alt={angle.alt[locale]} width={288} height={288} loading="lazy" decoding="async" />
        </li>)}</ul>
      </details>}
    </figcaption>
  </figure>;
}
