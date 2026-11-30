import { ArrowUpRight } from "lucide-react";
import { l, type Locale } from "./content";

type Subject = "conversations" | "critique" | "festival-journal" | "academy";

const reading = [
  { subject: "conversations", film: "playing-god",
    title: l("Matteo Burani and Arianna Gheller on Playing God", "Matteo Burani e Arianna Gheller raccontano Playing God", "Matteo Burani und Arianna Gheller über Playing God"),
    url: "https://www.taxidrivers.it/393062/interviews/playing-god-intervista-con-matteo-burani-e-arianna-gheller.html" },
  { subject: "conversations", film: "ciao-varsavia", person: "Sara Serraiocco",
    title: l("Carlo Cerofolini in conversation with Sara Serraiocco", "Carlo Cerofolini in conversazione con Sara Serraiocco", "Carlo Cerofolini im Gespräch mit Sara Serraiocco"),
    url: "https://www.taxidrivers.it/536260/italy-short-film-days/italy-short-film-days-conversazione-con-sara-serraiocco.html" },
  { subject: "conversations", film: "teresina",
    title: l("Irene Belluzzi on making Teresina", "Irene Belluzzi racconta la lavorazione di Teresina", "Irene Belluzzi über die Arbeit an Teresina"),
    url: "https://www.taxidrivers.it/494031/festival-di-cinema/rome-independent-film-festival/dentro-il-casale-irene-belluzzi-racconta-il-suo-primo-film-teresina.html" },
  { subject: "critique", film: "playing-god",
    title: l("Veronica Ranocchi reviews Playing God", "Veronica Ranocchi recensisce Playing God", "Veronica Ranocchi bespricht Playing God"),
    url: "https://www.taxidrivers.it/393350/short-film/playing-god-un-cortometraggio-contro-le-regole.html" },
  { subject: "critique", film: "aspis",
    title: l("Aspis · Review and interview with Antonio Romagnoli", "Aspis · Recensione e intervista ad Antonio Romagnoli", "Aspis · Filmkritik und Gespräch mit Antonio Romagnoli"),
    url: "https://www.taxidrivers.it/488942/festival-di-cinema/linea-dombra-festival/aspis-recensione-ed-intervista-al-regista-antonio-romagnoli.html" },
  { subject: "festival-journal",
    title: l("The 2026 festival programme", "Il programma del festival 2026", "Das Festivalprogramm 2026"),
    url: "https://www.taxidrivers.it/533140/italy-short-film-days/italy-short-film-days-berlin-screening-programm.html" },
  { subject: "festival-journal",
    title: l("ISFD joins Berlin’s 2026 Italian Week", "ISFD nella Italian Week di Berlino 2026", "ISFD bei der Berliner Italian Week 2026"),
    url: "https://www.taxidrivers.it/534791/italy-short-film-days/italy-short-film-days-entra-nella-rete-ufficiale-della-italian-week-promossa-dallambasciata-ditalia-a-berlino.html" },
  { subject: "academy",
    title: l("Film Festival podcast and audience conversations · 2026 announcement", "Podcast Film Festival e incontri con il pubblico · Annuncio 2026", "Podcast Film Festival und Publikumsgespräche · Ankündigung 2026"),
    url: "https://www.taxidrivers.it/529415/taxidrivers-magazine/taxidrivers-italy-short-film-days-berlin.html" },
];

export const playingGodTrailer = { url: "https://vimeo.com/999583855", credit: "Sayonara Film" };

export function TaxiDriversReading({ locale, subject, film, person }: {
  locale: Locale;
} & ({ subject: Subject; film?: never; person?: never } |
  { film: string; subject?: never; person?: never } |
  { person: string; subject?: never; film?: never })) {
  const articles = reading.filter((article) => subject ? article.subject === subject :
    film ? article.film === film : article.person === person);
  if (!articles.length) return null;
  const label = l("TaxiDrivers · Italian originals", "TaxiDrivers · Articoli originali", "TaxiDrivers · Italienische Originale");
  return (
    <section className="taxidrivers-reading" aria-label={label[locale]}>
      <p className="journal-rubric">{label[locale]}</p>
      <ul>{articles.map((article) => <li key={article.url}>
        <a className="text-link" href={article.url} lang={locale}>{article.title[locale]} <ArrowUpRight size={15} aria-hidden="true" /></a>
      </li>)}</ul>
    </section>
  );
}
