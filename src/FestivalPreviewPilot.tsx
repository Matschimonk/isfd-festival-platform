import { useCallback, useEffect, useRef, useState } from "react";
import { l, type Locale } from "./content";
import { localMedia } from "./LocalReview";

const label = l("2026 festival trailer excerpt · Local review", "Estratto del trailer del festival 2026 · Revisione locale", "Ausschnitt aus dem Festivaltrailer 2026 · Lokale Prüfung");
const play = l("Play muted excerpt", "Riproduci estratto senza audio", "Ausschnitt stumm abspielen");
const pause = l("Pause excerpt", "Metti in pausa l’estratto", "Ausschnitt pausieren");

export function FestivalPreviewPilot({ locale }: { locale: Locale }) {
  const video = useRef<HTMLVideoElement>(null);
  const region = useRef<HTMLElement>(null);
  const hoverQuery = useRef<MediaQueryList | null>(null);
  const intent = useRef<"manual" | "hover" | null>(null);
  const [active, setActive] = useState(false);
  const stop = useCallback(() => {
    intent.current = null;
    video.current?.pause();
    setActive(false);
  }, []);

  function start(mode: "manual" | "hover") {
    const node = video.current;
    if (!node || document.hidden || intent.current) return;
    intent.current = mode;
    node.loop = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node.getAttribute("src")) node.src = localMedia("pilot-festival-preview.mp4");
    setActive(true);
    // Call play inside the input handler to preserve browser user activation.
    node.play().catch(() => { if (intent.current === mode && node.paused) stop(); });
  }

  useEffect(() => {
    const node = region.current;
    if (!node) return;
    const query = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    hoverQuery.current = query;
    const visibility = () => { if (document.hidden) stop(); };
    const changed = () => {
      if (!query.matches && intent.current === "hover") stop();
      if (video.current) video.current.loop = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    };
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); })
      : undefined;
    observer?.observe(node);
    document.addEventListener("visibilitychange", visibility);
    query.addEventListener("change", changed);
    motion.addEventListener("change", changed);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      query.removeEventListener("change", changed);
      motion.removeEventListener("change", changed);
    };
  }, [stop]);

  return (
    <figure
      ref={region}
      className="v5-pilot-preview"
      onKeyDown={(event) => {
        if (event.key === "Escape") stop();
      }}
    >
      <video
        ref={video}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && hoverQuery.current?.matches) start("hover");
        }}
        onPointerLeave={() => { if (intent.current === "hover") stop(); }}
        aria-hidden="true"
        muted
        playsInline
        preload="none"
        width={640}
        height={360}
        poster={localMedia("pilot-festival-poster.webp")}
        onEnded={stop}
        onError={stop}
      />
      <figcaption>{label[locale]}</figcaption>
      <button type="button" onClick={() => { if (intent.current) stop(); else start("manual"); }}>{active ? pause[locale] : play[locale]}</button>
    </figure>
  );
}
