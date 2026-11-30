import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { l, type Locale } from "./content";
import { MediaDialog } from "./LocalReview";
import { PhotoReveal } from "./PublicMotion";

const copy = {
  title: l("TAXIDRIVERS — The Magazine as Exhibition", "TAXIDRIVERS — La rivista in mostra", "TAXIDRIVERS — Das Magazin als Ausstellung"),
  intro: l(
    "An exhibition concept exploring cinema, visual culture and editorial storytelling through magazine covers, photographic archives and printed pages.",
    "Un progetto espositivo che esplora cinema, cultura visiva e racconto editoriale attraverso copertine, archivi fotografici e pagine stampate.",
    "Ein Ausstellungskonzept über Kino, visuelle Kultur und redaktionelles Erzählen anhand von Magazincovern, Fotoarchiven und gedruckten Seiten.",
  ),
  enlarge: l("Enlarge image", "Ingrandisci l’immagine", "Bild vergrößern"),
  concept: l("Exhibition concept visualization", "Visualizzazione del progetto espositivo", "Visualisierung des Ausstellungskonzepts"),
};

const perspectives = [
  {
    id: "cinematic", width: 1672, height: 941,
    caption: l("Magazine covers and visual identity", "Copertine e identità visiva", "Magazincover und visuelle Identität"),
    alt: l(
      "A dark gallery concept with spotlit TaxiDrivers covers, glass display cases and an open magazine in the foreground.",
      "Progetto di una galleria scura con copertine di TaxiDrivers illuminate, teche in vetro e una rivista aperta in primo piano.",
      "Entwurf einer dunklen Galerie mit beleuchteten TaxiDrivers-Covern, Glasvitrinen und einem aufgeschlagenen Magazin im Vordergrund.",
    ),
  },
  {
    id: "archive", width: 1536, height: 1024,
    caption: l("Editorial archives and printed pages", "Archivi editoriali e pagine stampate", "Redaktionsarchive und gedruckte Seiten"),
    alt: l(
      "A gallery concept with open magazines in a long glass case and framed covers and editorial pages on the walls.",
      "Progetto di una galleria con riviste aperte in una lunga teca e pareti con copertine e pagine editoriali incorniciate.",
      "Entwurf einer Galerie mit aufgeschlagenen Magazinen in einer langen Vitrine und gerahmten Covern und Redaktionsseiten an den Wänden.",
    ),
  },
  {
    id: "contemporary", width: 1672, height: 941,
    caption: l("The magazine in an exhibition space", "La rivista nello spazio espositivo", "Das Magazin im Ausstellungsraum"),
    alt: l(
      "A sunlit gallery concept with colorful cover displays, enlarged editorial spreads and magazines on reading tables.",
      "Progetto di una galleria luminosa con pareti di copertine colorate, doppie pagine ingrandite e riviste sui tavoli di lettura.",
      "Entwurf einer lichtdurchfluteten Galerie mit farbigen Covern, vergrößerten Doppelseiten und Magazinen auf Lesetischen.",
    ),
  },
];

function galleryImage(id: string, size: number) {
  return `/__v8_photo_review/taxidrivers-gallery-${id}-${size}.webp`;
}

export function ExhibitionGallery({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState<{ index: number; opener: HTMLButtonElement }>();
  const selected = open && perspectives[open.index];

  return <section className="v8-exhibition-gallery" id="exhibition-gallery" aria-labelledby="exhibition-gallery-title">
    <h2 id="exhibition-gallery-title">{copy.title[locale]}</h2>
    <p>{copy.intro[locale]}</p>
    <ul className="v8-exhibition-perspectives">
      {perspectives.slice(1).map(({ id, width, height, caption, alt }, index) => (
        <li key={id}>
          <PhotoReveal>
            <figure>
              <button type="button" aria-haspopup="dialog" aria-label={`${copy.enlarge[locale]} · ${caption[locale]}`}
                onClick={(event) => setOpen({ index: index + 1, opener: event.currentTarget })}>
                <img src={galleryImage(id, 640)}
                  srcSet={`${galleryImage(id, 640)} 640w, ${galleryImage(id, 1200)} 1200w, ${galleryImage(id, width)} ${width}w`}
                  sizes="(max-width: 760px) 90vw, (max-width: 1440px) 45vw, 800px"
                  alt={alt[locale]} width={width} height={height} loading="lazy" decoding="async" />
                <span className="v8-exhibition-expand"><Maximize2 size={17} aria-hidden="true" /></span>
              </button>
              <figcaption>{caption[locale]}</figcaption>
            </figure>
          </PhotoReveal>
        </li>
      ))}
    </ul>
    {open && selected && <MediaDialog title={selected.caption[locale]} opener={open.opener} locale={locale} onClose={() => setOpen(undefined)}>
      <figure className="v5-lightbox">
        <img src={galleryImage(selected.id, selected.width)} alt={selected.alt[locale]}
          width={selected.width} height={selected.height} />
        <figcaption>{copy.concept[locale]}</figcaption>
      </figure>
    </MediaDialog>}
  </section>;
}
