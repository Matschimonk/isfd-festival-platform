import { type ReactNode } from "react";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { isConfirmedEvent, l, type FestivalEvent, type Locale } from "./content";
import { afterpartyAccess, pages } from "./copy";
import { EditorialReveal, PhotoReveal } from "./PublicMotion";
import { photoReviewEnabled } from "./ReviewPhoto";
import { link } from "./routes";
import { ExhibitionHero } from "./ExhibitionHero";
import { ExhibitionGallery } from "./ExhibitionGallery";

export const exhibitionArtwork = photoReviewEnabled ? "/__v8_photo_review/taxidrivers-gallery-cinematic-1200.webp" : "/images/v59/taxidrivers-cameraman.webp";
export const exhibitionArtworkCredit = photoReviewEnabled ? "Exhibition concept visualization · TaxiDrivers" : "TaxiDrivers Cameraman";
export const afterPartyReferenceLabel = l("Festival gathering reference", "Immagine di riferimento di un incontro del festival", "Referenzbild eines Festivaltreffens");

const copy = {
  proposed: l("Proposed event", "Evento in proposta", "Geplante Veranstaltung"),
  details: l("Event details", "Dettagli dell’evento", "Veranstaltungsdetails"),
  back: l("Back to Programme", "Torna al Programma", "Zurück zum Programm"),
  datePending: l("Exact date to be announced", "Data esatta da annunciare", "Genaues Datum folgt"),
  venuePending: l("Venue to be confirmed", "Sede da confermare", "Ort wird noch bestätigt"),
  archive: l("TaxiDrivers — A Printed History of Cinema", "TaxiDrivers — Una storia del cinema su carta", "TaxiDrivers — Eine gedruckte Geschichte des Kinos"),
  exhibition: l(
    "A proposed exhibition on TaxiDrivers and its relationship with cinema, conceived as an intimate Berlin project space for reading, looking and talking.",
    "Una mostra in progetto dedicata a TaxiDrivers e al suo rapporto con il cinema, pensata come un piccolo spazio indipendente berlinese per leggere, guardare e conversare.",
    "Eine geplante Ausstellung über TaxiDrivers und seine Beziehung zum Kino, gedacht als kleiner Berliner Projektraum zum Lesen, Schauen und Ins-Gespräch-Kommen.",
  ),
  archiveIntro: l(
    "Historic covers trace different ways an independent magazine has looked at cinema. We are sourcing original printed issues for the exhibition and will identify originals, reproductions and digital references as the selection takes shape.",
    "Le copertine storiche raccontano diversi modi in cui una rivista indipendente ha guardato al cinema. Stiamo cercando numeri originali per la mostra e distingueremo originali, riproduzioni e riferimenti digitali man mano che la selezione prenderà forma.",
    "Historische Titelbilder zeigen, wie ein unabhängiges Magazin aus verschiedenen Blickwinkeln auf das Kino geschaut hat. Wir suchen Originalausgaben für die Ausstellung und werden Originale, Reproduktionen und digitale Referenzen im Laufe der Auswahl kennzeichnen.",
  ),
  archivePending: l("The cover selection is forthcoming.", "La selezione delle copertine sarà annunciata.", "Die Auswahl der Titelbilder folgt."),
  archiveReview: l(
    "Digital references from the supplied TaxiDrivers cover sheet. The issue details and reproduction permissions are pending.",
    "Riferimenti digitali dalla tavola di copertine TaxiDrivers. I dati dei numeri e i permessi di riproduzione sono da verificare.",
    "Digitale Referenzen aus der TaxiDrivers-Titelbildtafel. Angaben zu den Ausgaben und Reproduktionsrechte stehen noch aus.",
  ),
  reading: l("Prints and a place to read", "Stampe e uno spazio per leggere", "Drucke und ein Ort zum Lesen"),
  readingBody: l(
    "Original artwork, selected prints and approved editorial material would sit alongside a small reading area, with printed magazines, tables and seats for visitors to browse at their own pace.",
    "Opere originali, stampe selezionate e materiali redazionali autorizzati affiancherebbero un piccolo spazio di lettura, con riviste cartacee, tavoli e posti a sedere per sfogliarle con calma.",
    "Originalarbeiten, ausgewählte Drucke und freigegebenes Redaktionsmaterial sollen einen kleinen Lesebereich ergänzen. Gedruckte Magazine, Tische und Sitzplätze laden zum Stöbern ein.",
  ),
  screens: l("Video installation", "Installazione video", "Videoinstallation"),
  screenBody: l(
    "A compact installation with up to four screens is proposed for small viewing rooms or individual stations. The works and screenings are still to be selected.",
    "È prevista una piccola installazione con un massimo di quattro schermi, in salette o postazioni individuali. Le opere e le proiezioni sono ancora da selezionare.",
    "Geplant ist eine kleine Installation mit bis zu vier Bildschirmen in kleinen Räumen oder an einzelnen Stationen. Die Werke und Vorführungen werden noch ausgewählt.",
  ),
  print: "Festival Critique — Print Edition",
  printConcept: l("Print edition design concept", "Proposta grafica per l’edizione cartacea", "Entwurf für die Printausgabe"),
  printArtwork: l(
    "Festival Critique cinema collage in black, white and red, with a large masthead, film frames and a list of festival names.",
    "Collage cinematografico di Festival Critique in bianco, nero e rosso, con la testata in grande, fotogrammi e un elenco di festival.",
    "Filmcollage von Festival Critique in Schwarz, Weiß und Rot mit großem Magazintitel, Filmstills und einer Liste von Festivals.",
  ),
  printForthcoming: l("Cover forthcoming", "Copertina in arrivo", "Titelbild folgt"),
  printBody: l(
    "The festival’s new print magazine continues the conversation between cinema, criticism and independent publishing. Copies are planned for sale at the exhibition, subject to final production and sales arrangements.",
    "La nuova rivista cartacea del festival continua il dialogo tra cinema, critica ed editoria indipendente. La vendita di copie alla mostra è prevista e dipende dagli accordi finali di produzione e vendita.",
    "Das neue gedruckte Festivalmagazin führt den Dialog zwischen Kino, Kritik und unabhängigem Publizieren fort. Exemplare sollen bei der Ausstellung erhältlich sein, vorbehaltlich der endgültigen Produktions- und Verkaufsplanung.",
  ),
  partyIntro: l(
    "After the final Saturday screenings, the evening carries on at the proposed Raw Drivers Social Bar. Filmmakers, guests, volunteers, collaborators and friends are invited to get together and celebrate the festival.",
    "Dopo le ultime proiezioni del sabato, la serata prosegue con il Raw Drivers Social Bar, ancora in progetto. Registi, ospiti, volontari, collaboratori e amici sono invitati a ritrovarsi e a festeggiare il festival.",
    "Nach den letzten Vorführungen am Samstag geht der Abend in der geplanten Raw Drivers Social Bar weiter. Filmschaffende, Gäste, Freiwillige, Mitwirkende und Freunde kommen zusammen, um das Festival zu feiern.",
  ),
  partyHeading: l("At the Social Bar", "Al Social Bar", "In der Social Bar"),
  partyBody: l(
    "An informal Berlin setting to meet the people behind the films and pick up the conversations that began in the cinema. There’s time to catch up with friends, meet new ones and spend a little more of the festival together.",
    "Un ritrovo informale a Berlino per incontrare chi ha fatto i film e riprendere le conversazioni iniziate in sala. Per ritrovare gli amici, fare nuovi incontri e passare ancora un po’ di festival insieme.",
    "Ein informeller Treffpunkt in Berlin, um die Menschen hinter den Filmen kennenzulernen und die Gespräche aus dem Kino fortzuführen. Zeit für alte und neue Begegnungen und ein bisschen mehr Festival miteinander.",
  ),
  photoAlt: l("People talking in a warmly lit festival gathering", "Persone conversano durante un incontro del festival in un ambiente illuminato da luci calde", "Menschen unterhalten sich bei einem Festivaltreffen in warmem Licht"),
  photoReview: l(
    "Festival gathering reference · Photographer, event and publication rights pending",
    "Immagine di riferimento di un incontro del festival · Fotografo, evento e diritti di pubblicazione da verificare",
    "Referenzbild eines Festivaltreffens · Fotograf, Anlass und Veröffentlichungsrechte noch offen",
  ),
};

const coverReferences = [
  { width: 460, height: 672, alt: l("Cannes 65 cover", "Copertina Cannes 65", "Titelbild Cannes 65") },
  { width: 476, height: 668, alt: l("Il volo della fenice cover", "Copertina Il volo della fenice", "Titelbild Il volo della fenice") },
  { width: 505, height: 672, alt: l("Steve McQueen cinema cover", "Copertina sul cinema di Steve McQueen", "Titelbild zum Kino von Steve McQueen") },
  { width: 378, height: 672, alt: l("Ottimismo democratico cover", "Copertina Ottimismo democratico", "Titelbild Ottimismo democratico") },
  { width: 480, height: 672, alt: l("Pusher cover", "Copertina Pusher", "Titelbild Pusher") },
  { width: 700, height: 696, alt: l("I volti del cinema italiano cover", "Copertina I volti del cinema italiano", "Titelbild I volti del cinema italiano") },
];

export function isBeyondTheScreenEvent(event: FestivalEvent) {
  return event.edition === 2027 && (event.id === "taxidrivers-exhibition" || event.id === "afterparty");
}

export function AfterPartyArtwork({ locale, hero = false }: { locale: Locale; hero?: boolean }) {
  if (!photoReviewEnabled) return null;
  return <picture className="v8-afterparty-art">
    {hero && <source media="(max-width: 580px)" srcSet="/__v8_photo_review/afterparty-reference-mobile.webp" width={700} height={780} />}
    <img src="/__v8_photo_review/afterparty-reference-640.webp"
      srcSet="/__v8_photo_review/afterparty-reference-640.webp 640w, /__v8_photo_review/afterparty-reference-1440.webp 1440w"
      sizes={hero ? "(max-width: 1440px) 94vw, 1280px" : "(max-width: 720px) 94vw, 420px"}
      width={1440} height={770} alt={hero ? copy.photoAlt[locale] : ""}
      loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : undefined} decoding="async" />
  </picture>;
}

export function BeyondTheScreenDetail({ event, locale, date, venue, children }: {
  event: FestivalEvent;
  locale: Locale;
  date?: string;
  venue?: { id: string; name: string };
  children: ReactNode;
}) {
  const exhibition = event.id === "taxidrivers-exhibition";
  const photo = !exhibition && photoReviewEnabled;

  return <article className="v8-beyond-detail">
    <figure className="v8-beyond-feature">
      <ExhibitionHero locale={locale} enabled={exhibition && photoReviewEnabled} visual={exhibition && photoReviewEnabled ? "gallery" : exhibition ? "exhibition" : photo ? "photo" : "graphic"}>
        {exhibition && !photoReviewEnabled ? <img className="v8-beyond-cameraman" src={exhibitionArtwork} alt="" width={photoReviewEnabled ? 1672 : 256} height={photoReviewEnabled ? 941 : 600} fetchPriority="high" /> :
          photo && <AfterPartyArtwork locale={locale} hero />}
        <header className="v8-beyond-heading">
          <p className="eyebrow">{pages.programme[locale]} · {event.edition}</p>
          <h1>{event.title[locale]}</h1>
          {!isConfirmedEvent(event) && <p className="v8-beyond-status">{copy.proposed[locale]}</p>}
        </header>
        {photo && <a className="v8-beyond-jump" href="#beyond-event-details">
          {copy.details[locale]} <ArrowDown size={15} aria-hidden="true" />
        </a>}
      </ExhibitionHero>
      {exhibition ? <figcaption>{exhibitionArtworkCredit}</figcaption> : photo && <figcaption>{copy.photoReview[locale]}</figcaption>}
    </figure>
    <div className="v8-beyond-intro" id="beyond-event-details" tabIndex={-1}>
      <p>{(exhibition ? copy.exhibition : copy.partyIntro)[locale]}</p>
      <div className="v8-beyond-facts">
        <p>{[date ?? copy.datePending[locale], event.time].filter(Boolean).join(" · ")}</p>
        <p>{venue ? <a href={link(locale, "venues", venue.id)}>{venue.name}</a> : copy.venuePending[locale]}</p>
        {children}
      </div>
    </div>
    {exhibition ? <>
      {photoReviewEnabled && <ExhibitionGallery locale={locale} />}
      <section className="v8-beyond-archive">
        <EditorialReveal>
          <h2>{copy.archive[locale]}</h2>
          <p>{copy.archiveIntro[locale]}</p>
        </EditorialReveal>
        {photoReviewEnabled ? <figure className="v8-cover-archive">
          <ul className="v8-cover-wall">
            {coverReferences.map(({ width, height, alt }, index) => <li key={alt.en}>
              <PhotoReveal>
                <img src={`/__v8_photo_review/taxidrivers-cover-${index + 1}.webp`}
                  alt={alt[locale]} width={width} height={height} loading="lazy" decoding="async" />
              </PhotoReveal>
            </li>)}
          </ul>
          <figcaption>{copy.archiveReview[locale]}</figcaption>
        </figure> : <p className="v8-archive-pending">{copy.archivePending[locale]}</p>}
      </section>
      <div className="v8-beyond-rooms">
        <EditorialReveal><section><h2>{copy.reading[locale]}</h2><p>{copy.readingBody[locale]}</p></section></EditorialReveal>
        <EditorialReveal><section><h2>{copy.screens[locale]}</h2><p>{copy.screenBody[locale]}</p></section></EditorialReveal>
      </div>
      <EditorialReveal><section className="v8-print-feature" id="festival-critique-print" data-artwork={photoReviewEnabled}>
        <div>
          <h2>{copy.print}</h2>
          <p>{copy.printBody[locale]}</p>
        </div>
        {photoReviewEnabled ? <figure className="v8-print-artwork">
          <img src="/__v8_photo_review/festival-critique-collage-660.webp"
            srcSet="/__v8_photo_review/festival-critique-collage-660.webp 660w, /__v8_photo_review/festival-critique-collage-1320.webp 1320w, /__v8_photo_review/festival-critique-collage-2172.webp 2172w"
            sizes="(max-width: 1440px) 90vw, 1280px" alt={copy.printArtwork[locale]}
            width={2172} height={724} loading="lazy" decoding="async" />
          <figcaption>{copy.printConcept[locale]}</figcaption>
        </figure> : <p className="v8-print-forthcoming">{copy.printForthcoming[locale]}</p>}
      </section></EditorialReveal>
    </> : <EditorialReveal>
      <section className="v8-beyond-social-bar">
        <h2>{copy.partyHeading[locale]}</h2>
        <p>{copy.partyBody[locale]}</p>
        <p>{afterpartyAccess[locale]}</p>
      </section>
    </EditorialReveal>}
    <a className="text-link v8-beyond-return" href={link(locale, "programme") + "#social"}>
      <ArrowLeft size={17} aria-hidden="true" /> {copy.back[locale]}
    </a>
  </article>;
}
