import { ArrowUpRight } from "lucide-react";
import { ArchiveFilmVisual, ArchiveVisual } from "./ArchiveVisuals";
import archiveMedia from "./archive-media.json";
import { l, visible, type Festival, type Locale } from "./content";
import { link } from "./routes";

const copy = {
  trophy: l("The Award", "Il premio", "Der Preis"),
  sculpture: l("The golden TaxiDrivers Cameraman trophy", "La statuetta dorata del Cameraman di TaxiDrivers", "Die goldene TaxiDrivers-Kameramann-Trophäe"),
  makers: l("Trophy created by", "Statuetta realizzata da", "Trophäe gestaltet von"),
  photo: l("Frame from the official festival trailer", "Fotogramma dal trailer ufficiale del festival", "Standbild aus dem offiziellen Festivaltrailer"),
  winners: l("Winners 2026", "Vincitori 2026", "Preisträger 2026"),
  jury: l("The Jury", "La giuria", "Die Jury"),
  special: l("Special recognitions", "Riconoscimenti speciali", "Besondere Ehrungen"),
  founder: l("Founder’s Edition", "Edizione inaugurale", "Gründungsausgabe"),
  godmother: l("Festival godmother", "Madrina del festival", "Schirmherrin des Festivals"),
  guest: l("Special Guest Award", "Premio ospite speciale", "Special Guest Award"),
  berlin: l("Berlin Jury", "Giuria berlinese", "Berliner Jury"),
  academy: l("TaxiDrivers Academy", "Academy TaxiDrivers", "TaxiDrivers Academy"),
  berlinRole: l("The Berlin jury awarded Best Director.", "La giuria berlinese ha assegnato il premio per la miglior regia.", "Die Berliner Jury vergab den Preis für die beste Regie."),
  academyRole: l("The editorial jury awarded Best Film, Best Actor and Best Actress.", "La giuria di redazione ha assegnato i premi per il miglior film, il miglior attore e la migliore attrice.", "Die Redaktionsjury vergab die Preise für den besten Film, den besten Darsteller und die beste Darstellerin."),
  president: l("Jury president", "Presidente della giuria", "Juryvorsitz"),
  roster: l("Editorial jury members", "Componenti della giuria di redazione", "Mitglieder der Redaktionsjury"),
  jurySource: l("Official jury biographies and credits", "Biografie e crediti ufficiali della giuria", "Offizielle Biografien und Jury-Angaben"),
  history: l("The first Italy Short Film Days Berlin ran from 4 to 7 June 2026. The winners were announced during the closing ceremony at ACUD Kino.", "La prima edizione di Italy Short Film Days Berlin si è svolta dal 4 al 7 giugno 2026. I vincitori sono stati annunciati durante la cerimonia di chiusura all’ACUD Kino.", "Die ersten Italy Short Film Days Berlin fanden vom 4. bis 7. Juni 2026 statt. Die Gewinner wurden bei der Abschlussfeier im ACUD Kino bekannt gegeben."),
  ceremony: l("Watch the ceremony highlights", "Guarda i momenti della premiazione", "Höhepunkte der Preisverleihung ansehen"),
  archive: l("Explore the 2026 archive", "Esplora l’archivio 2026", "Das Archiv 2026 entdecken"),
  courtesy: l("Image courtesy of TaxiDrivers", "Immagine per gentile concessione di TaxiDrivers", "Bild mit freundlicher Genehmigung von TaxiDrivers"),
};

const berlinJury = [
  ["Daniela Porto", l("Director and writer", "Regista e scrittrice", "Regisseurin und Autorin")],
  ["Gianluca Vallero", l("Director and voice actor", "Regista e doppiatore", "Regisseur und Synchronsprecher")],
  ["Giorgia Malatrasi", l("Director and author", "Regista e autrice", "Regisseurin und Autorin")],
  ["Lucia Chiarla", l("Director and screenwriter", "Regista e sceneggiatrice", "Regisseurin und Drehbuchautorin")],
  ["Roberta Chimera", l("Producer and film school co-founder", "Produttrice e cofondatrice di una scuola di cinema", "Produzentin und Mitgründerin einer Filmschule")],
  ["Rocco Di Mento", l("Director and editor", "Regista e montatore", "Regisseur und Filmeditor")],
] as const;

const academyJury = [
  "Alessio Vinciguerra", "Anastasia Fonti", "Arianna Trigiante", "Debora Lai", "Diletta Frittoli",
  "Federica Pace", "Federica Sanna", "Filippo D’Antoni", "Francesca Pascale", "Giulia Radice",
  "Greta Maria Sorani", "Greta Wieth", "Ilaria Ragni", "Luca Bove", "Luca Romani",
  "Maria Corrada Verardi", "Martina Volpato", "Mauro Grosso", "Michele Sabatini", "Niccolò Pistolesi",
  "Sabrina Colangeli", "Sandra Orlando", "Serena Romeo", "Veronica Neulichedl", "Veronica Ranocchi",
];

const competition = ["film", "director", "actor", "actress"];
const recognitions = [
  { person: "Valentina Lodovini", role: copy.godmother },
  { person: "Antonio Bannò", role: copy.guest },
  { person: "Sara Serraiocco", role: copy.guest },
];

export function Awards({ data, locale }: { data: Festival; locale: Locale }) {
  const winners = competition.flatMap((id) => {
    const award = data.awards.find((item) => item.id === id && item.edition === 2026 && visible(item));
    return award ? [award] : [];
  });
  return (
    <div className="awards-page">
      <section className="awards-hero" aria-labelledby="award-object">
        <div>
          <p className="eyebrow">Italy Short Film Days Berlin 2026</p>
          <h2 id="award-object">{copy.trophy[locale]}</h2>
          <p>TaxiDrivers Cameraman</p>
          <p className="awards-credit">{copy.makers[locale]} Kevin Anthony Lavandero &amp; Glenn Beekhof.</p>
        </div>
        <figure>
          <img src="/images/v59/archive-trophy.webp" width={960} height={540}
            alt={copy.sculpture[locale]} decoding="async" fetchPriority="high" />
          <figcaption>{copy.photo[locale]} · ISFD / TaxiDrivers</figcaption>
        </figure>
      </section>
      <section className="awards-section" id="winners-2026" aria-labelledby="awards-winners">
        <h2 id="awards-winners">{copy.winners[locale]}</h2>
        <ul className="awards-grid">
          {winners.map((award) => {
            const film = data.films.find((item) => item.id === award.filmId && visible(item));
            const portrait = archiveMedia.portraits.find(({ name }) => name === award.recipient);
            return (
              <li key={award.id}>
                {film && <ArchiveFilmVisual film={film} locale={locale} sizes="(max-width: 700px) 90vw, 42vw" />}
                <h3>{award.title[locale]}</h3>
                <div className="award-winner">
                  {portrait && <ArchiveVisual asset={portrait.asset} alt={award.recipient}
                    credit={portrait.credit || copy.courtesy[locale]} sizes="100px" />}
                  <p>{award.recipient}</p>
                </div>
                {film && <a className="editorial-link" href={link(locale, "films", film.id)}>{film.title} <ArrowUpRight size={16} aria-hidden="true" /></a>}
              </li>
            );
          })}
        </ul>
        <h3>{copy.special[locale]}</h3>
        <ul className="awards-grid awards-recognitions">
          {recognitions.map(({ person, role }) => {
            const portrait = archiveMedia.portraits.find(({ name }) => name === person);
            return <li key={person}>
              {portrait && <ArchiveVisual asset={portrait.asset} alt={person} credit={portrait.credit || copy.courtesy[locale]} sizes="(max-width: 700px) 90vw, 28vw" />}
              <p className="eyebrow">{role[locale]}</p>
              <p>{person}</p>
            </li>;
          })}
        </ul>
      </section>
      <section className="awards-section" id="jury" aria-labelledby="awards-jury">
        <h2 id="awards-jury">{copy.jury[locale]}</h2>
        <div className="awards-juries">
          <div>
            <h3>{copy.academy[locale]}</h3>
            <p>{copy.academyRole[locale]}</p>
            <p>{copy.president[locale]} · Davide Magnisi</p>
            <details>
              <summary>{copy.roster[locale]}</summary>
              <ul className="awards-roster">
                {academyJury.map((name) => <li key={name}>{name}</li>)}
              </ul>
              <a className="editorial-link" href="https://www.italyshortfilmdays.com/it/chi">{copy.jurySource[locale]}</a>
            </details>
          </div>
          <div>
            <h3>{copy.berlin[locale]}</h3>
            <p>{copy.berlinRole[locale]}</p>
            <dl className="awards-jury-list">
              {berlinJury.map(([name, role]) => <div key={name}><dt>{name}</dt><dd>{role[locale]}</dd></div>)}
            </dl>
          </div>
        </div>
        <a className="editorial-link" href="https://www.italyshortfilmdays.com/it/jury">{copy.jurySource[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
      </section>
      <section className="awards-section" id="founders-edition" aria-labelledby="awards-history">
        <h2 id="awards-history">{copy.founder[locale]} · 2026</h2>
        <p>{copy.history[locale]}</p>
        <div className="awards-links">
          <a className="editorial-link" href="https://www.youtube.com/watch?v=yF3nYCf5JPs">{copy.ceremony[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className="editorial-link" href={link(locale, "archive")}>{copy.archive[locale]} <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>
    </div>
  );
}
