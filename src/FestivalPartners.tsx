import { ArrowUpRight } from "lucide-react";
import { l, type Locale } from "./content";
import { ui } from "./copy";

const official = "https://www.italyshortfilmdays.com";
const italianWeek = l(
  "https://italianweek.de/highlights-der-italian-week-2026/",
  "https://italianweek.de/it/al-via-in-germania-la-prima-edizione-della-italian-week/",
  "https://italianweek.de/highlights-der-italian-week-2026/",
);
const history = [
  {
    title: l("Festival organiser", "Organizzazione del festival", "Veranstalter"),
    names: "TaxiDrivers · Kreuzberg Media Verlag",
    source: l(`${official}/en/about`, `${official}/it/about`, `${official}/en/about`),
  },
  {
    title: l("Main sponsor", "Sponsor principale", "Hauptsponsor"),
    names: "INSURGENCE",
    source: l(`${official}/en/about`, `${official}/it/about`, `${official}/en/about`),
  },
  {
    title: l("Technical sponsor", "Sponsor tecnico", "Technischer Sponsor"),
    names: "Mnemonica",
    source: l(`${official}/en/sponsor`, `${official}/it/festival-sponsor`, `${official}/en/sponsor`),
  },
  {
    title: l("Cultural and education partners", "Partner culturali e formativi", "Kultur- und Bildungspartner"),
    names: "IWONDERFULL · Civica Scuola di Cinema Luchino Visconti · IFA Scuola di Cinema e Recitazione · RUFA – Rome University of Fine Arts",
    source: l(`${official}/en/cultural`, `${official}/en/cultural`, `${official}/en/cultural`),
  },
  {
    title: l("Entertainment partner", "Entertainment partner", "Entertainment-Partner"),
    names: "MYmovies",
    source: l(`${official}/it/media-partners`, `${official}/it/media-partners`, `${official}/it/media-partners`),
  },
  {
    title: l("Media partners", "Media partner", "Medienpartner"),
    names: "ARTE TV · Coming Soon · Nocturno · Sentieri Selvaggi · CinemaItaliano · Berlino Magazine · TaxiDrivers · Quarta parete",
    source: l(`${official}/it/media-partners`, `${official}/it/media-partners`, `${official}/it/media-partners`),
  },
  {
    title: l("Festival cinemas", "Cinema del festival", "Festivalkinos"),
    names: "Lichtblick Kino · IL KINO · ACUD Kino",
    source: l(`${official}/en/about`, `${official}/it/about`, `${official}/en/about`),
  },
  {
    title: l("Local partners and hospitality", "Partner locali e ospitalità", "Lokale Partner und Gastronomie"),
    names: "Oblomov · Real Estate in Berlin · SicilyAddict · Gin & Tonic Festival · Vino a Berlino · Trattoria a’ Muntagnola",
    source: l(`${official}/en/sponsor`, `${official}/it/festival-sponsor`, `${official}/en/sponsor`),
  },
];

const copy = {
  historical: l("2026 festival partners", "Partner del festival 2026", "Festivalpartner 2026"),
  institutional: l(
    "Confirmed programme participation · 2026",
    "Partecipazione al programma confermata · 2026",
    "Bestätigte Programmteilnahme · 2026",
  ),
  confirmed: l(
    "The Italian Embassy in Berlin included Italy Short Film Days in the first Italian Week programme. The independent festival screened Italian short films in Berlin from 4 to 7 June 2026.",
    "L’Ambasciata d’Italia a Berlino ha incluso Italy Short Film Days nel programma della prima Italian Week. Il festival indipendente ha proiettato cortometraggi italiani a Berlino dal 4 al 7 giugno 2026.",
    "Die Italienische Botschaft in Berlin nahm Italy Short Film Days in das Programm der ersten Italian Week auf. Das unabhängige Festival zeigte vom 4. bis 7. Juni 2026 italienische Kurzfilme in Berlin.",
  ),
  programme: l("Official 2026 Italian Week programme", "Programma ufficiale Italian Week 2026", "Offizielles Programm der Italian Week 2026"),
  pending: l("Institutional relationships · 2027", "Collaborazioni istituzionali · 2027", "Institutionelle Zusammenarbeit · 2027"),
  pendingBody: l(
    "Italian Week participation and institutional partnerships for the 2027 festival are pending confirmation.",
    "La partecipazione all’Italian Week e le collaborazioni istituzionali per il festival 2027 sono in attesa di conferma.",
    "Die Teilnahme an der Italian Week und institutionelle Partnerschaften für das Festival 2027 stehen noch aus.",
  ),
};

export function FestivalPartners({ locale }: { locale: Locale }) {
  return (
    <>
      <section aria-labelledby="historical-partners">
        <h2 id="historical-partners">{copy.historical[locale]}</h2>
        <div className="editorial-grid v3-formats">
          {history.map(({ title, names, source }) => (
            <article key={title.en} className="v3-chapter-card">
              <h3>{title[locale]}</h3>
              <p>{names}</p>
              <a className="editorial-link" href={source[locale]}>
                {ui.source[locale]} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>
      <section id="italian-week" aria-labelledby="italian-week-title">
        <h2 id="italian-week-title">Italian Week</h2>
        <div className="editorial-grid v3-formats">
          <article className="v3-chapter-card">
            <h3>{copy.institutional[locale]}</h3>
            <p>{copy.confirmed[locale]}</p>
            <a className="editorial-link" href={italianWeek[locale]}>
              {copy.programme[locale]} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </article>
          <article className="v3-chapter-card">
            <h3>{copy.pending[locale]}</h3>
            <p>{copy.pendingBody[locale]}</p>
          </article>
        </div>
      </section>
    </>
  );
}
