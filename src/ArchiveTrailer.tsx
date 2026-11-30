import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { l, type Locale } from "./content";
import { localMedia, MediaDialog } from "./LocalReview";
import { releaseV61 } from "./release-mode";
import { releaseMediaPrefix } from "./release-media";
import { festivalTrailerUrl } from "./festival-trailer";

const trophyPoster = "/images/v59/archive-trophy.webp";
const trophyPreview = "/media/v59/archive-trophy.mp4";
const openingPoster = import.meta.env.DEV ? localMedia("archive-short-opening.webp") : "";
const fullTrailer = import.meta.env.DEV ? localMedia("archive-short-full.mp4") : "";
const playbackPreference = "(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const copy = {
  caption: l("Original 2026 festival trailer · ISFD / TaxiDrivers", "Trailer originale del festival 2026 · ISFD / TaxiDrivers", "Originaltrailer des Festivals 2026 · ISFD / TaxiDrivers"),
  opening: l("A collage from the festival trailer’s opening", "Collage di immagini dall’apertura del trailer del festival", "Bildcollage aus dem Auftakt des Festivaltrailers"),
  trophy: l("The golden TaxiDrivers trophy beside the festival trailer’s wordmark", "Il trofeo dorato TaxiDrivers accanto al logo del trailer", "Die goldene TaxiDrivers-Trophäe neben dem Schriftzug des Festivaltrailers"),
  watch: l("Watch the full short trailer", "Guarda il trailer breve completo", "Den vollständigen Kurztrailer ansehen"),
  posterCredit: l("2026 festival poster · Artwork Madame", "Manifesto del festival 2026 · Artwork Madame", "Festivalplakat 2026 · Artwork Madame"),
  posterAlt: l("Illustrated poster by Madame for the 2026 festival", "Manifesto illustrato da Madame per il festival 2026", "Illustriertes Plakat von Madame für das Festival 2026"),
  official: l("Watch the official trailer", "Guarda il trailer ufficiale", "Offiziellen Trailer ansehen"),
  flashes: l("The full trailer contains repeated flashes.", "Il trailer completo contiene lampi di luce ripetuti.", "Der vollständige Trailer enthält wiederholte Lichtblitze."),
};

export function ArchiveTrailer({ locale, stillOnly = false }: { locale: Locale; stillOnly?: boolean }) {
  const screen = useRef<HTMLDivElement>(null);
  const [eligible, setEligible] = useState(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [openingFailed, setOpeningFailed] = useState(false);
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (stillOnly || !screen.current || typeof IntersectionObserver === "undefined") return;
    const query = window.matchMedia(playbackPreference);
    let inView = false;
    const update = () => {
      const visible = inView && query.matches && !document.hidden;
      setEligible(visible);
      if (!visible) setStarted(false);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.55;
      update();
    }, { threshold: 0.55 });
    observer.observe(screen.current);
    query.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [stillOnly]);

  const paleOpening = openingPoster && !openingFailed;
  const festivalPoster = releaseV61 && stillOnly;
  return (
    <figure className="archive-trailer">
      <div className="archive-trailer-screen" data-festival-poster={festivalPoster || undefined} ref={screen}>
        <img
          src={festivalPoster ? releaseMediaPrefix + "archive-poster-small.webp" : paleOpening ? openingPoster : trophyPoster}
          alt={(festivalPoster ? copy.posterAlt : paleOpening ? copy.opening : copy.trophy)[locale]}
          width={festivalPoster ? 535 : 960}
          height={festivalPoster ? 756 : 540}
          loading="lazy"
          decoding="async"
          onError={paleOpening ? () => setOpeningFailed(true) : undefined}
        />
        {eligible && !failed && !opener && (
          <video
            src={trophyPreview}
            autoPlay
            muted
            playsInline
            aria-hidden="true"
            data-started={started}
            onPlaying={() => setStarted(true)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption>
        <span>{(festivalPoster ? copy.posterCredit : copy.caption)[locale]}</span>
        {festivalPoster && <a className="editorial-link" href={festivalTrailerUrl}>{copy.official[locale]}</a>}
        {fullTrailer && (
          <button type="button" aria-haspopup="dialog" onClick={(event) => {
            setStarted(false);
            setOpener(event.currentTarget);
          }}>
            <Play size={16} aria-hidden="true" /> {copy.watch[locale]}
          </button>
        )}
      </figcaption>
      {fullTrailer && opener && (
        <MediaDialog title={copy.watch[locale]} opener={opener} locale={locale} onClose={() => setOpener(null)}>
          <p>{copy.flashes[locale]}</p>
          <video className="archive-trailer-dialog-video" src={fullTrailer} poster={trophyPoster} controls playsInline preload="metadata" />
          <p>{copy.caption[locale]}</p>
        </MediaDialog>
      )}
    </figure>
  );
}
