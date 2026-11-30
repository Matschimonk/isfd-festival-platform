import { cinematicReview, cinematicReviewUrl } from "./CinematicMedia";
import dimensions from "./site-review-media.json";
import archiveMedia from "./archive-media.json";
import { EditorialPicture } from "./EditorialPicture";
import { link } from "./routes";
import { releaseV61 } from "./release-mode";
import { releaseFilmIds, releaseGalleryFiles, releaseMediaPrefix } from "./release-media";
import { l, visible, type EditorialImage, type Film, type Locale } from "./content";

const reviewEnabled = import.meta.env.DEV && import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1";
const imageDimensions: Record<string, number[]> = { ...dimensions, ...archiveMedia.assets };
const base = "/__isfd_local_review/integration-";
export function hasArchiveFilmVisual(film: Film) {
  return Boolean(releasedFilmImage(film, "en")) || (reviewEnabled && film.edition === 2026 &&
    Boolean(film.source) && Object.hasOwn(imageDimensions, `${film.id}-1120.webp`));
}
export const archiveLabel = l("2026 archive", "Archivio 2026", "Archiv 2026");
export const filmImageLabel = l("Film image", "Immagine del film", "Filmbild");
const courtesy = l("Image courtesy of TaxiDrivers", "Immagine per gentile concessione di TaxiDrivers", "Bild mit freundlicher Genehmigung von TaxiDrivers");
const productionImage = l("Production photograph", "Fotografia di produzione", "Produktionsfoto");
const directorLabel = l("Directors in the 2026 archive", "Registi nell’archivio 2026", "Regie im Archiv 2026");
const portraitLabel = l("Director photography", "Ritratti dei registi", "Porträts der Filmschaffenden");

export const shortlistedDimensions: Record<string, [number, number]> = {
  "a-domani": [1425, 950], confessione: [1280, 720], "playing-god": [1440, 810],
  fiji: [1440, 864], fantasmi: [1440, 810], maestrale: [1440, 810],
};
const creditedByFilm: Record<string, { company: string }> = archiveMedia.films;

export function releasedFilmImage(film: Film, locale: Locale): EditorialImage | undefined {
  if (!releaseV61 || film.edition !== 2026 || !film.source || !Object.hasOwn(creditedByFilm, film.id)) return;
  const shortlisted = releaseFilmIds.includes(film.id);
  const full = `${film.id}${shortlisted ? "" : "-1120"}.webp`;
  const small = `${film.id}${shortlisted ? "-small" : "-480"}.webp`;
  const [width, height] = shortlisted ? shortlistedDimensions[film.id] : imageDimensions[full];
  const smallWidth = shortlisted ? 640 : imageDimensions[small][0];
  const label = film.id === "piantone" ? productionImage : filmImageLabel;
  const byFilm = l("Film credit", "Crediti del film", "Filmcredit");
  const company = creditedByFilm[film.id].company;
  return {
    src: releaseMediaPrefix + full,
    alt: l(`${label.en} · ${film.title}`, `${label.it} · ${film.title}`, `${label.de} · ${film.title}`),
    credit: company ? `${courtesy[locale]} · ${byFilm[locale]}: ${company}` : courtesy[locale],
    rights: "approved",
    width,
    height,
    variants: smallWidth < width ? [{ src: releaseMediaPrefix + small, width: smallWidth }, { src: releaseMediaPrefix + full, width }] : undefined,
  };
}

export function ArchiveVisual({ asset, alt, credit, sizes = "(max-width: 720px) 94vw, 960px" }:
  { asset: string; alt: string; credit?: string; sizes?: string }) {
  if (!reviewEnabled && !releaseV61) return null;
  const full = Object.hasOwn(imageDimensions, `${asset}-1120.webp`)
    ? `${asset}-1120.webp` : `${asset}.webp`;
  if (!Object.hasOwn(imageDimensions, full) || (releaseV61 && !releaseGalleryFiles.includes(full))) return null;
  const path = releaseV61 ? releaseMediaPrefix : base;
  const [width, height] = imageDimensions[full];
  const small = `${asset}-480.webp`;
  const smallWidth = imageDimensions[small]?.[0];
  return (
    <figure className="archive-visual">
      <img src={path + full}
        srcSet={smallWidth && smallWidth < width && (!releaseV61 || releaseGalleryFiles.includes(small))
          ? `${path + small} ${smallWidth}w, ${path + full} ${width}w` : undefined}
        sizes={sizes} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      {credit && <figcaption>{credit}</figcaption>}
    </figure>
  );
}

export function ArchiveFilmVisual({ film, locale, sizes }: { film: Film; locale: Locale; sizes?: string }) {
  if (film.edition !== 2026 || !film.source) return null;
  const image = releasedFilmImage(film, locale);
  if (image) return (
    <figure className="archive-visual">
      <EditorialPicture image={image} locale={locale} sizes={sizes ?? "(max-width: 720px) 90vw, 960px"} />
      <figcaption>{image.credit}</figcaption>
    </figure>
  );
  return <ArchiveVisual asset={film.id} alt={`${filmImageLabel[locale]} · ${film.title}`}
    credit={archiveLabel[locale]} sizes={sizes} />;
}

type ArchivePortrait = typeof archiveMedia.portraits[number];

function PortraitGallery({ items, films, locale }: { items: ArchivePortrait[]; films?: Film[]; locale: Locale }) {
  return <div className="editorial-grid archive-director-gallery">
    {items.map((person) => {
      const film = films?.find((film) => film.id === person.film);
      return <article key={person.asset} className="archive-person">
        <ArchiveVisual asset={person.asset} alt={person.name} credit={person.credit || courtesy[locale]} sizes="(max-width: 740px) 88vw, 30vw" />
        {film ? <h4>{person.name}</h4> : <h3>{person.name}</h3>}
        {film && <a className="editorial-link" href={link(locale, "films", film.id)}>{film.title}</a>}
      </article>;
    })}
  </div>;
}

export function ArchiveDirectorGallery({ films, locale, except = [] }: { films: Film[]; locale: Locale; except?: string[] }) {
  const published = films.filter((film) => film.edition === 2026 && visible(film));
  const items = archiveMedia.portraits.filter((person) => !except.includes(person.name) &&
    published.some((film) => film.id === person.film));
  if (!releaseV61 || !items.length) return null;
  return <section className="archive-directors">
    <h3>{directorLabel[locale]}</h3>
    <PortraitGallery items={items} films={published} locale={locale} />
  </section>;
}

export function FilmDirectorPortraits({ film, locale }: { film: Film; locale: Locale }) {
  const items = archiveMedia.portraits.filter((person) => person.film === film.id);
  if (!releaseV61 || film.edition !== 2026 || !items.length) return null;
  return <section className="archive-directors">
    <h2>{portraitLabel[locale]}</h2>
    <PortraitGallery items={items} locale={locale} />
  </section>;
}

const venueFrames: Record<string, { asset: string; name: string; time: string }> = {
  lichtblick: { asset: "lichtblick-exterior", name: "Lichtblick Kino", time: "00:04" },
  acud: { asset: "acud-entrance", name: "ACUD Kino", time: "00:08" },
};
export function ArchiveVenueVisual({ id, locale }: { id: string; locale: Locale }) {
  const frame = venueFrames[id];
  if (!frame) return null;
  const recap = l("2026 festival closing recap", "Video di chiusura del festival 2026", "Festivalrückblick 2026");
  const credit = `${recap[locale]} · ${frame.time} · ISFD / TaxiDrivers`;
  if (cinematicReview) {
    const name = frame.asset;
    return <figure className="archive-visual v8-restored-venue">
      <img src={cinematicReviewUrl(`${name}-1120.webp`)}
        srcSet={`${cinematicReviewUrl(`${name}-480.webp`)} 480w, ${cinematicReviewUrl(`${name}-1120.webp`)} 1120w`}
        sizes="(max-width: 760px) 90vw, 33vw" width={1120} height={630} alt={frame.name} loading="lazy" decoding="async" />
      <figcaption>{recap[locale]} · ISFD / TaxiDrivers · {l("Local media review", "Revisione media locale", "Lokale Medienvorschau")[locale]}</figcaption>
    </figure>;
  }
  return <ArchiveVisual asset={frame.asset} alt={frame.name} credit={credit} />;
}
