import { JourneyNav, SeatExperience, ArtqrPass, InviteFriends, SupportCulture, SavedJourneySelection } from "./FestivalJourney";
import { FestivalPartners } from "./FestivalPartners";
import { festivalDayLabel, festivalDays } from "./festival-dates";
import { ReviewPhoto, photoReviewEnabled } from "./ReviewPhoto";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Aperture, Play, QrCode } from "lucide-react";
import { l, visible, type Festival, type Locale } from "./content";
import { link } from "./routes";
import { afterpartyAccess, ui } from "./copy";
import { FilmCard } from "./Experience";
import { releaseV61 } from "./release-mode";
import { festivalTrailerId, festivalTrailerUrl } from "./festival-trailer";
import { allowsVideoPreview, claimPlayback, releasePlayback } from "./video-playback";
import { useTouchPreview } from "./card-preview";

const copy = {
  preview: l(
    "Director’s preview",
    "Anteprima per la direzione",
    "Vorschau für die Festivalleitung",
  ),
  trailer: l(
    "Official festival trailer · 2026",
    "Trailer ufficiale del festival · 2026",
    "Offizieller Festivaltrailer · 2026",
  ),
  play: l(
    "Load YouTube player",
    "Carica il lettore YouTube",
    "YouTube-Player laden",
  ),
  youtube: l("Watch on YouTube", "Guarda su YouTube", "Auf YouTube ansehen"),
  privacyTrailer: l(
    "Loading the player connects to YouTube.",
    "Il caricamento del lettore si collega a YouTube.",
    "Beim Laden des Players wird eine Verbindung zu YouTube hergestellt.",
  ),
  trailerFallback: l(
    "If the player is unavailable here, open the trailer on YouTube.",
    "Se il lettore non è disponibile qui, apri il trailer su YouTube.",
    "Falls der Player hier nicht verfügbar ist, öffne den Trailer auf YouTube.",
  ),
  partners: l(
    "Put short cinema in focus",
    "Metti a fuoco il cinema breve",
    "Kurzfilm im Fokus",
  ),
  partnerIntro: l(
    "Connect Italian filmmakers with Berlin’s independent cinema audiences, schools and creative community.",
    "Metti in contatto chi fa cinema in Italia con il pubblico dei cinema indipendenti, le scuole e la comunità creativa di Berlino.",
    "Vernetze italienische Filmschaffende mit Berlins unabhängigem Kinopublikum, Schulen und Kreativszene.",
  ),
  formats: [
    l(
      "Screening support",
      "Sostegno alle proiezioni",
      "Unterstützung von Vorführungen",
    ),
    l("Education & access", "Formazione e accesso", "Filmbildung und Zugang"),
    l(
      "Editorial & hospitality",
      "Media e ospitalità",
      "Redaktion und Gastfreundschaft",
    ),
  ],
  deck: l(
    "Partnership presentation",
    "Presentazione per i partner",
    "Partnerpräsentation",
  ),
  deckPending: l(
    "The festival team has yet to supply the presentation PDF.",
    "Il team del festival deve ancora fornire la presentazione in PDF.",
    "Das Festivalteam hat die Präsentation als PDF noch nicht bereitgestellt.",
  ),
  contact: l("Contact the team", "Contatta il team", "Kontakt zum Team"),
  press: l("Press archive", "Archivio stampa", "Pressearchiv"),
  contactIntro: l(
    "For editorial or partnership enquiries, use the published festival contact below.",
    "Per richieste editoriali o collaborazioni, usa il contatto pubblico del festival.",
    "Für redaktionelle Anfragen oder Partnerschaften steht der veröffentlichte Festivalkontakt zur Verfügung.",
  ),
  contactSource: l(
    "Published festival contact",
    "Contatto pubblico del festival",
    "Veröffentlichter Festivalkontakt",
  ),
  newsTitle: l(
    "A seat in the front row.",
    "Un posto in prima fila.",
    "Ein Platz in der ersten Reihe.",
  ),
  newsDemo: l(
    "Signup preview. Use a test address. Nothing is sent or stored.",
    "Anteprima dell’iscrizione. Usa un indirizzo di prova. Nessun dato viene inviato o salvato.",
    "Anmeldevorschau. Bitte eine Testadresse verwenden. Es werden keine Daten gesendet oder gespeichert.",
  ),
  email: l("Email address", "Indirizzo email", "E-Mail-Adresse"),
  consent: l(
    "I would like festival updates by email.",
    "Vorrei ricevere aggiornamenti sul festival via email.",
    "Ich möchte Festival-Updates per E-Mail erhalten.",
  ),
  privacy: l(
    "Privacy information",
    "Informazioni sulla privacy",
    "Datenschutzinformationen",
  ),
  test: l("Test signup", "Prova l’iscrizione", "Anmeldung testen"),
  receipt: l(
    "Validation passed. This preview did not submit or save the address.",
    "Controllo superato. L’indirizzo non è stato inviato né salvato.",
    "Prüfung bestanden. Die Adresse wurde weder gesendet noch gespeichert.",
  ),
  ticketDemo: l(
    "Ticket demo · no payment",
    "Demo biglietti · nessun pagamento",
    "Ticket-Demo · keine Zahlung",
  ),
  ticketPitch: l(
    "Find your way into the programme",
    "Trova il tuo posto nel programma",
    "Finde deinen Platz im Programm",
  ),
  ticketPending: l(
    "Proposed categories. Sales, prices and availability are unconfirmed.",
    "Categorie proposte. Vendita, prezzi e disponibilità non sono confermati.",
    "Vorgeschlagene Kategorien. Verkauf, Preise und Verfügbarkeit stehen noch nicht fest.",
  ),
  qr: l(
    "Show demo QR code",
    "Mostra il QR dimostrativo",
    "Demo-QR-Code anzeigen",
  ),
  loading: l(
    "Generating code…",
    "Generazione del codice…",
    "Code wird erstellt…",
  ),
  qrFailed: l(
    "The QR code could not load. Use the demo link.",
    "Il codice QR non è disponibile. Usa il link della demo.",
    "Der QR-Code konnte nicht geladen werden. Nutze den Demo-Link.",
  ),
  demoNote: l(
    "You’re at the demo destination. No order, ticket or reservation has been created.",
    "Sei nella pagina dimostrativa. Non è stato creato alcun ordine, biglietto o prenotazione.",
    "Dies ist das Demo-Ziel. Es wurde keine Bestellung, kein Ticket und keine Reservierung erstellt.",
  ),
};

export function PreviewMark({ locale }: { locale: Locale }) {
  return releaseV61 ? null : <div className="v3-preview-mark">{copy.preview[locale]}</div>;
}

const trailerUrl = "https://www.youtube.com/watch?v=kCt7OSTjVGY";
export function Trailer({ locale }: { locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"preview" | "manual">();
  const id = releaseV61 ? festivalTrailerId : "kCt7OSTjVGY";
  const website = releaseV61 ? festivalTrailerUrl : trailerUrl;

  function activate(next: "preview" | "manual") {
    if (!stage.current || mode === next || mode === "manual" ||
      !claimPlayback(stage.current, next, () => setMode(undefined))) return false;
    setMode(next);
    return true;
  }

  function stopPreview() {
    if (mode !== "preview") return;
    if (stage.current) releasePlayback(stage.current);
    setMode(undefined);
  }

  const touch = useTouchPreview(stage, {
    enabled: mode !== "manual",
    automatic: false,
    start: () => activate("preview"),
    stop: stopPreview,
  });

  useEffect(() => {
    const node = stage.current;
    if (node) return () => releasePlayback(node);
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (mode !== "preview" || !node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function suspend() {
      if (!motion.matches || !node) return;
      releasePlayback(node);
      setMode(undefined);
    }
    motion.addEventListener("change", suspend);
    suspend();
    return () => motion.removeEventListener("change", suspend);
  }, [mode]);

  return (
    <section className="v3-trailer" aria-labelledby="trailer-title" id="trailer-2026">
      <div className="v3-trailer-frame v8-youtube-trailer touch-preview-surface" ref={stage} data-mode={mode} {...touch}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && allowsVideoPreview()) activate("preview");
        }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") stopPreview(); }}
        onFocusCapture={(event) => {
          if (event.target.matches(":focus-visible") && allowsVideoPreview(false)) activate("preview");
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) stopPreview();
        }}>
        {releaseV61 && !mode && <img src="/v61-media/hero-poster-small.webp" alt="" width={640} height={360} loading="lazy" />}
        {mode && <iframe
          title={copy.trailer[locale]}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1${mode === "preview" ? "&mute=1&controls=0" : ""}`}
          aria-hidden={mode === "preview" || undefined} tabIndex={mode === "preview" ? -1 : undefined}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />}
        {mode !== "manual" && <button type="button" className="v8-media-button v8-youtube-open"
          onClick={() => activate("manual")} aria-label={copy.play[locale]} title={copy.play[locale]}>
          <Play size={18} aria-hidden="true" />
        </button>}
      </div>
      <div className="v3-trailer-copy">
        <h2 id="trailer-title">{copy.trailer[locale]}</h2>
        <p>{mode === "manual" ? copy.trailerFallback[locale] : l(
          "Preview or play to load the YouTube player.", "Apri l’anteprima o riproduci per caricare YouTube.", "Vorschau oder Wiedergabe lädt YouTube.",
        )[locale]}</p>
        <a className="editorial-link" href={website}>{copy.youtube[locale]} <ArrowUpRight size={16} /></a>
      </div>
    </section>
  );
}
// Add a reviewed PDF URL here when the team supplies the presentation.
const partnerDeck: string | undefined = undefined;
export function PartnersPreview({ locale }: { locale: Locale }) {
  return (
    <div className="v3-chapter">
      <p className="v3-lede">{copy.partners[locale]}</p>
      <p>{copy.partnerIntro[locale]}</p>
      <div className="editorial-grid v3-formats">
        {copy.formats.map((format) => (
          <article key={format.en} className="v3-chapter-card">
            <Aperture aria-hidden="true" />
            <h2>{format[locale]}</h2>
          </article>
        ))}
      </div>
      <FestivalPartners locale={locale} />
      <section className="v3-chapter-card">
        <h2>{copy.deck[locale]}</h2>
        {partnerDeck ? (
          <a className="editorial-link" href={partnerDeck}>
            {copy.deck[locale]}
          </a>
        ) : (
          <p>{copy.deckPending[locale]}</p>
        )}
      </section>
      <a className="v3-cta" href={link(locale, "contact")}>
        {copy.contact[locale]} <ArrowUpRight size={17} />
      </a>
    </div>
  );
}

export function ContactPreview({ locale }: { locale: Locale }) {
  return (
    <div className="v3-chapter">
      <p className="v3-lede">{copy.contact[locale]}</p>
      <p>{copy.contactIntro[locale]}</p>
      <a className="v3-cta" href="mailto:direzione@taxidrivers.it">
        direzione@taxidrivers.it <ArrowUpRight size={17} />
      </a>
      <p>
        <a
          className="editorial-link"
          href="https://www.italyshortfilmdays.com/en/about"
        >
          {copy.contactSource[locale]}
        </a>
      </p>
      <a className="editorial-link" href={link(locale, "media")}>
        {copy.press[locale]}
      </a>
    </div>
  );
}

// A future server-side provider can implement this contract after consent and privacy review.
export interface NewsletterAdapter {
  subscribe(input: {
    email: string;
    consent: true;
    locale: Locale;
  }): Promise<void>;
}

export function NewsletterPreview({ locale }: { locale: Locale }) {
  const [submitted, setSubmitted] = useState(false);
  if (releaseV61) {
    const unavailable = l("Newsletter sign-up is currently unavailable.", "L’iscrizione alla newsletter non è al momento disponibile.", "Die Anmeldung zum Newsletter ist derzeit nicht verfügbar.");
    return <p>{unavailable[locale]}</p>;
  }
  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSubmitted(true);
  }
  return (
    <div className="v3-chapter">
      <p className="v3-lede">{copy.newsTitle[locale]}</p>
      <p>{copy.newsDemo[locale]}</p>
      <form
        className="v3-news-form"
        onSubmit={validate}
        onChange={() => setSubmitted(false)}
      >
        <label htmlFor="preview-email">{copy.email[locale]}</label>
        <input
          id="preview-email"
          type="email"
          required
          autoComplete="off"
          maxLength={254}
        />
        <label className="v3-consent">
          <input type="checkbox" required />
          {copy.consent[locale]}
        </label>
        <a className="editorial-link" href="#newsletter-privacy">
          {copy.privacy[locale]}
        </a>
        <button className="v3-cta" type="submit">
          {copy.test[locale]}
        </button>
        <p role="status">{submitted ? copy.receipt[locale] : ""}</p>
      </form>
      <section id="newsletter-privacy">
        <h2>{copy.privacy[locale]}</h2>
        <p>{copy.newsDemo[locale]}</p>
      </section>
    </div>
  );
}

const ticketCategories = [
  { label: l("Single screening", "Singola proiezione", "Einzelvorführung") },
  { label: l("Five-day Festival Pass", "Pass festival di cinque giorni", "Festivalpass für fünf Tage") },
  ...festivalDays.map(({ date }) => ({
    date,
    label: l(
      `${festivalDayLabel(date, "en")} Day Pass`,
      `Pass giornaliero · ${festivalDayLabel(date, "it")}`,
      `Tagespass · ${festivalDayLabel(date, "de")}`,
    ),
  })),
  {
    label: l(
      "Workshop registration",
      "Iscrizione ai laboratori",
      "Workshop-Anmeldung",
    ),
  },
] as {
  label: ReturnType<typeof l>;
  date?: string;
  paymentLink?: `https://buy.stripe.com/${string}`;
}[];

// The director's preview never enables checkout. Future releases must review this gate.
const checkoutEnabled: boolean = false;
export function TicketsPreview({ locale }: { locale: Locale }) {
  const [qr, setQr] = useState<string>();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const destination = link(locale, "tickets") + "#ticket-demo";
  async function generate() {
    setStatus("loading");
    try {
      const { toDataURL } = await import("qrcode");
      setQr(
        await toDataURL(new URL(destination, location.origin).href, {
          width: 256,
          margin: 4,
        }),
      );
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="v3-chapter v8-tickets">
      <div className="v8-ticket-intro" data-photo={photoReviewEnabled || undefined}>
        <div className="v8-ticket-copy">
          <p className="eyebrow">{ui.date[locale]}</p>
          <p className="v3-lede">{copy.ticketPitch[locale]}</p>
          <p>{ui.exact[locale]}</p>
          <p>{copy.ticketPending[locale]}</p>
        </div>
        {photoReviewEnabled && <div className="v8-ticket-image">
          <ReviewPhoto photo="screening" locale={locale} />
          <p className="eyebrow">{l("2026 festival audience", "Pubblico del festival 2026", "Festivalpublikum 2026")[locale]}</p>
        </div>}
      </div>
      <JourneyNav locale={locale} active="tickets" />
      <SavedJourneySelection locale={locale} />
      <SeatExperience locale={locale} />
      <section className="v3-chapter-card" id="ticket-options">
        <h2>{l("Tickets · Preview", "Biglietti · Anteprima", "Tickets · Vorschau")[locale]}</h2>
        <p>{l("Ticket sales, prices and admission credentials await production approval. Your saved programme and simulated seats stay on this device.", "Vendite, prezzi e credenziali d’ingresso attendono l’approvazione per la produzione. Il programma salvato e i posti simulati restano su questo dispositivo.", "Ticketverkauf, Preise und Einlassnachweise stehen noch aus. Programm und simulierte Plätze bleiben auf diesem Gerät.")[locale]}</p>
        <a className="editorial-link" href="#festival-pass">ARTQR Festival Pass →</a>
      </section>
      <ArtqrPass locale={locale} />
      <InviteFriends locale={locale} />
      <SupportCulture locale={locale} />
      <details className="v3-chapter-card" id="booking-preview">
        <summary>{l("Original seat study · English", "Studio originale dei posti · Inglese", "Originale Sitzplatzstudie · Englisch")[locale]}</summary>
        <h2>{l("Seats & Bookings · Simulation", "Posti e prenotazioni · Simulazione", "Sitzplätze & Buchungen · Simulation")[locale]}</h2>
        <p>{l("Try seat selection, booking for friends and demo QR tickets. No real reservations or payments. Demo tickets are not valid for admission.", "Prova la scelta dei posti, la prenotazione per amici e i biglietti QR demo. Nessuna prenotazione o pagamento reale. I biglietti demo non sono validi per l’ingresso.", "Sitzplätze auswählen, für Freunde buchen und Demo-QR-Tickets ausprobieren. Keine echten Reservierungen oder Zahlungen. Demo-Tickets berechtigen nicht zum Einlass.")[locale]}</p>
        <a className="v3-cta" href="/assets/seats-v02/ISFD_SEATS_AND_BOOKINGS_V02.html" target="_blank" rel="noopener noreferrer">{l("Open booking simulation", "Apri la simulazione", "Buchungssimulation öffnen")[locale]}</a>
      </details>
      <div className="editorial-grid v3-formats">
        {ticketCategories.map((category) => (
          <article className="v3-chapter-card" key={category.label.en}>
            <h2>{category.label[locale]}</h2>
            {checkoutEnabled && category.paymentLink ? (
              <a className="v3-cta" href={category.paymentLink}>
                {ui.ticket[locale]}
              </a>
            ) : (
              <p>{category.date ? festivalDayLabel(category.date, locale, "full") : ui.dates[locale]}</p>
            )}
          </article>
        ))}
      </div>
      <section className="v3-chapter-card">
        <h2>{l("Saturday Afterparty", "Afterparty del sabato", "Afterparty am Samstag")[locale]}</h2>
        <p>{afterpartyAccess[locale]}</p>
      </section>
      {!releaseV61 && <section className="v3-chapter-card" id="ticket-demo">
        <h2>{copy.ticketDemo[locale]}</h2>
        <p>{copy.demoNote[locale]}</p>
        {!qr && (
          <button
            className="v3-cta"
            type="button"
            disabled={status === "loading"}
            onClick={() => void generate()}
          >
            <QrCode size={18} />
            {copy[status === "loading" ? "loading" : "qr"][locale]}
          </button>
        )}
        {status === "error" && <p role="status">{copy.qrFailed[locale]}</p>}
        {qr && (
          <img
            className="v3-demo-qr"
            src={qr}
            width="256"
            height="256"
            alt={copy.ticketDemo[locale]}
          />
        )}
        <a className="editorial-link" href={destination}>
          {copy.ticketDemo[locale]}
        </a>
      </section>}
    </div>
  );
}

export function ApprovedExcerpts({
  data,
  locale,
  edition,
}: {
  data: Festival;
  locale: Locale;
  edition?: number;
}) {
  const films = data.films
    .filter(
      (film) =>
        visible(film) &&
        film.discoveryPreview?.rights === "approved" &&
        (edition === undefined || film.edition === edition),
    )
    .slice(0, 3);
  if (!films.length) return null;
  return (
    <section className="editorial-section">
      <h2>
        {l("Film excerpts", "Estratti dei film", "Filmausschnitte")[locale]}
      </h2>
      <div className="editorial-grid">
        {films.map((film) => (
          <FilmCard key={film.id} film={film} locale={locale} />
        ))}
      </div>
    </section>
  );
}
