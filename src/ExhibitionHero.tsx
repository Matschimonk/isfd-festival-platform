import { useEffect, useRef, useState, type ReactNode } from "react";
import { l, type Locale } from "./content";
import { photoReviewEnabled } from "./ReviewPhoto";

const slides = [
  { id: "cinematic", width: 1672, height: 941 },
  { id: "archive", width: 1536, height: 1024 },
  { id: "contemporary", width: 1672, height: 941 },
];
const labels = [
  l("Magazine covers and visual identity", "Copertine e identità visiva", "Magazincover und visuelle Identität"),
  l("Editorial archives and printed pages", "Archivi editoriali e pagine stampate", "Redaktionsarchive und gedruckte Seiten"),
  l("The magazine in an exhibition space", "La rivista nello spazio espositivo", "Das Magazin im Ausstellungsraum"),
];

type Props = { enabled: boolean; visual: string; locale: Locale; children: ReactNode };

export function ExhibitionHero(props: Props) {
  return photoReviewEnabled ? <ReviewExhibitionHero {...props} /> :
    <div className="v8-beyond-hero" data-visual={props.visual}>{props.children}</div>;
}

function ReviewExhibitionHero({ enabled, visual, locale, children }: Props) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | undefined>(undefined);

  useEffect(() => {
    if (!enabled || !stage.current) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage.current);
    const hidden = () => { if (document.hidden) setHovered(false); };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !hovered || manual || !visible || reduced) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 3800);
    return () => window.clearInterval(timer);
  }, [enabled, hovered, manual, visible, reduced]);

  function choose(index: number) {
    setManual(true);
    setActive((index + slides.length) % slides.length);
  }

  return <div ref={stage} className="v8-beyond-hero" data-visual={visual}
    onPointerEnter={enabled ? event => { if (event.pointerType === "mouse") setHovered(true); } : undefined}
    onPointerLeave={enabled ? () => { setHovered(false); setManual(false); setActive(0); } : undefined}
    onTouchStart={enabled ? event => {
      const point = event.touches[0];
      touch.current = { x: point.clientX, y: point.clientY };
    } : undefined}
    onTouchEnd={enabled ? event => {
      const start = touch.current;
      touch.current = undefined;
      if (!start) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start.x;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(point.clientY - start.y) * 1.3) choose(active + (dx < 0 ? 1 : -1));
    } : undefined}>
    {enabled && <div className="v8-exhibition-slides" aria-hidden="true">
      {slides.map(({ id, width, height }, index) => <img key={id}
        src={`/__v8_photo_review/taxidrivers-gallery-${id}-1200.webp`}
        srcSet={`/__v8_photo_review/taxidrivers-gallery-${id}-640.webp 640w, /__v8_photo_review/taxidrivers-gallery-${id}-1200.webp 1200w, /__v8_photo_review/taxidrivers-gallery-${id}-${width}.webp ${width}w`}
        sizes="(max-width: 1440px) 94vw, 1600px" width={width} height={height}
        alt="" data-active={index === active} fetchPriority={index === 0 ? "high" : "low"} decoding="async" />)}
    </div>}
    {children}
    {enabled && <div className="v8-exhibition-slide-controls" role="group"
      aria-label={l("Exhibition views", "Vedute della mostra", "Ausstellungsansichten")[locale]}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault(); choose(active + (event.key === "ArrowLeft" ? -1 : 1));
        }
      }}>
      {slides.map(({ id }, index) => <button key={id} type="button" aria-label={labels[index][locale]}
        aria-pressed={active === index} onClick={() => choose(index)} />)}
    </div>}
  </div>;
}
