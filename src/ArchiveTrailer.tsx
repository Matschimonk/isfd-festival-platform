import { ArrowUpRight } from "lucide-react";
import { l, type Locale } from "./content";
import { localMedia } from "./LocalReview";
import { releaseV61 } from "./release-mode";
import { releaseMediaPrefix } from "./release-media";
import { festivalTrailerUrl } from "./festival-trailer";
import { CinematicVideoCard } from "./CinematicMedia";

const trophyPoster = "/images/v59/archive-trophy.webp";
const trophyPreview = "/media/v59/archive-trophy.mp4";
const fullTrailer = import.meta.env.DEV ? localMedia("archive-short-full.mp4") : "";

const copy = {
  title: l("2026 festival trailer", "Trailer del festival 2026", "Festivaltrailer 2026"),
  caption: l("Original 2026 festival trailer · ISFD / TaxiDrivers", "Trailer originale del festival 2026 · ISFD / TaxiDrivers", "Originaltrailer des Festivals 2026 · ISFD / TaxiDrivers"),
  trophy: l("The golden TaxiDrivers trophy beside the festival trailer’s wordmark", "Il trofeo dorato TaxiDrivers accanto al logo del trailer", "Die goldene TaxiDrivers-Trophäe neben dem Schriftzug des Festivaltrailers"),
  posterCredit: l("2026 festival poster · Artwork Madame", "Manifesto del festival 2026 · Artwork Madame", "Festivalplakat 2026 · Artwork Madame"),
  posterAlt: l("Illustrated poster by Madame for the 2026 festival", "Manifesto illustrato da Madame per il festival 2026", "Illustriertes Plakat von Madame für das Festival 2026"),
  official: l("Watch the official trailer", "Guarda il trailer ufficiale", "Offiziellen Trailer ansehen"),
  flashes: l("The full trailer contains repeated flashes.", "Il trailer completo contiene lampi di luce ripetuti.", "Der vollständige Trailer enthält wiederholte Lichtblitze."),
};
export function ArchiveTrailer({ locale, stillOnly = false }: { locale: Locale; stillOnly?: boolean }) {
  const official = <a className="editorial-link" href={festivalTrailerUrl}>
    {copy.official[locale]} <ArrowUpRight size={16} aria-hidden="true" />
  </a>;
  const festivalPoster = releaseV61 && stillOnly;
  if (stillOnly) {
    return <figure className="archive-trailer">
      <div className="archive-trailer-screen" data-festival-poster={festivalPoster || undefined}>
        <img src={festivalPoster ? releaseMediaPrefix + "archive-poster-small.webp" : trophyPoster}
          alt={(festivalPoster ? copy.posterAlt : copy.trophy)[locale]} width={festivalPoster ? 535 : 960}
          height={festivalPoster ? 756 : 540} loading="lazy" decoding="async" />
      </div>
      <figcaption>{(festivalPoster ? copy.posterCredit : copy.caption)[locale]} {official}</figcaption>
    </figure>;
  }
  return <div className="archive-trailer">
    <CinematicVideoCard locale={locale} title={copy.title}
      description={fullTrailer ? l(
        `${copy.caption.en}. ${copy.flashes.en}`, `${copy.caption.it}. ${copy.flashes.it}`, `${copy.caption.de}. ${copy.flashes.de}`,
      ) : copy.caption}
      poster={trophyPoster} source={fullTrailer || trophyPreview} previewSource={trophyPreview}
      audio={Boolean(fullTrailer)} />
    {official}
  </div>;
}
