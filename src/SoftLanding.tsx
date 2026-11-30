import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { days, isConfirmedEvent, l, type FestivalEvent, type Locale } from "./content";
import { pages } from "./copy";
import { link } from "./routes";
import { softLandingAccess } from "./soft-landing";

const copy = {
  concept: l("Proposed event", "Evento in proposta", "Geplante Veranstaltung"),
  datePending: l("Exact date to be announced", "Data esatta da annunciare", "Genaues Datum folgt"),
  venue: l("Venue", "Sede", "Ort"),
  venuePending: l("Venue to be confirmed", "Sede da confermare", "Ort wird noch bestätigt"),
  heading: l("At the table", "A tavola", "Am Tisch"),
  capacity: l("Capacity", "Capienza", "Kapazität"),
  access: l("Access", "Accesso", "Zugang"),
  details: l("Event details", "Dettagli dell’evento", "Veranstaltungsdetails"),
  back: l("Back to Programme", "Torna al Programma", "Zurück zum Programm"),
  guests: l("Approximately {count} guests", "Circa {count} ospiti", "Etwa {count} Gäste"),
};

type SoftLandingEvent = FestivalEvent & { softLanding: NonNullable<FestivalEvent["softLanding"]> };

export function isSoftLanding(event: FestivalEvent): event is SoftLandingEvent {
  return Boolean(event.softLanding);
}

function schedule(event: SoftLandingEvent) {
  return `${event.time}–${event.softLanding.endsAt}`;
}

function BrunchArtwork({ event, locale, eager = false }: { event: SoftLandingEvent; locale: Locale; eager?: boolean }) {
  const image = event.softLanding.artwork;
  if (!image) return null;
  return <picture className="v8-brunch-art">
    <source media="(max-width: 580px)" srcSet={image.mobileSrc} width={510} height={480} />
    <img src={image.src} srcSet={image.variants?.map(({ src, width }) => `${src} ${width}w`).join(", ")}
      sizes={eager ? "(max-width: 1350px) 94vw, 1280px" : "(max-width: 760px) 94vw, 580px"}
      width={image.width} height={image.height} alt={image.alt[locale]}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
  </picture>;
}

export function SoftLandingCard({ event, locale, preview = false }: { event: SoftLandingEvent; locale: Locale; preview?: boolean }) {
  const heading = useId();
  const Heading = preview ? "h3" : "h4";
  const showArtwork = event.softLanding.artwork;
  return <a className={preview ? "v8-brunch-card v8-social-card" : "v8-brunch-card"}
    href={link(locale, "programme", event.id)} aria-labelledby={heading}>
    <BrunchArtwork event={event} locale={locale} />
    {preview && !showArtwork && <div className="social-key-visual social-key-visual--brunch" aria-hidden="true">
      <span>Soft Landing</span>
    </div>}
    <div className="v8-brunch-card-copy">
      <p className={preview ? "eyebrow v8-social-day" : "v8-brunch-time"}>{days[event.day][locale]} · {schedule(event)}</p>
      <Heading id={heading}>{event.title[locale]}</Heading>
      <p className="v8-brunch-access">{softLandingAccess[locale]}</p>
      {!isConfirmedEvent(event) && <p className={preview ? "v8-social-status" : "v8-brunch-status"}>{copy.concept[locale]}</p>}
      {preview ? <span className="v8-social-card-link" aria-hidden="true">
        {pages.programme[locale]} <ArrowUpRight size={17} />
      </span> : <ArrowUpRight size={19} className="v8-brunch-arrow" aria-hidden="true" />}
    </div>
  </a>;
}

export function SoftLandingDetail({ event, locale, venue, children }: { event: SoftLandingEvent; locale: Locale; venue?: { id: string; name: string }; children: ReactNode }) {
  const details = event.softLanding;
  const day = event.date ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    dateStyle: "full", timeZone: "UTC",
  }).format(new Date(event.date + "T00:00:00Z")) : days[event.day][locale];

  return <article className="v8-brunch-detail">
    <div className="v8-brunch-hero" data-artwork={Boolean(details.artwork)}>
      <BrunchArtwork event={event} locale={locale} eager />
      <header className="v8-brunch-header">
        <h1>{event.title[locale]}</h1>
        <div className="v8-brunch-meta">
          <p>{day} · {schedule(event)}</p>
          <p className="v8-brunch-access">{softLandingAccess[locale]}</p>
          {!isConfirmedEvent(event) && <p className="v8-brunch-status">{copy.concept[locale]}</p>}
        </div>
        {!event.date && <p className="v8-brunch-status">{copy.datePending[locale]}</p>}
      </header>
      {details.artwork && <a className="v8-brunch-hero-jump" href="#soft-landing-details">
        {copy.details[locale]} <ArrowDown size={15} aria-hidden="true" />
      </a>}
    </div>
    <div className="v8-brunch-editorial" id="soft-landing-details" tabIndex={-1}>
      <div className="v8-brunch-prose">
        <p className="eyebrow">{pages.programme[locale]} · {event.edition}</p>
        <p className="v8-brunch-standfirst">{event.description?.[locale]}</p>
        {details.body.map((paragraph) => <p key={paragraph.en}>{paragraph[locale]}</p>)}
      </div>
      <aside className="v8-brunch-facts">
        <h2>{copy.heading[locale]}</h2>
        <dl>
          <dt>{copy.access[locale]}</dt>
          <dd>{details.invitations[locale]}</dd>
          <dt>{copy.capacity[locale]}</dt>
          <dd>{copy.guests[locale].replace("{count}", details.capacity.join("–"))}</dd>
          <dt>{copy.venue[locale]}</dt>
          <dd>{venue ? <a href={link(locale, "venues", venue.id)}>{venue.name}</a> : copy.venuePending[locale]}</dd>
        </dl>
        {children}
      </aside>
    </div>
    <a className="editorial-link" href={link(locale, "programme")}>
      <ArrowLeft size={17} aria-hidden="true" /> {copy.back[locale]}
    </a>
  </article>;
}
