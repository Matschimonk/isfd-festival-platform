import { l } from "./content";
import { festivalDates, festivalLength } from "./festival-dates";

const awardBrand = l("Award", "Award", "Award");

export const taxiDriversAward = "TaxiDrivers Award";
export const afterpartyAccess = l(
  "Adults only (18+). Festival Pass and Saturday Day Pass holders are eligible to RSVP. Reservation details will follow.",
  "Solo maggiorenni (18+). Chi ha un Pass festival o un pass giornaliero del sabato può richiedere la prenotazione. Seguiranno le modalità di prenotazione.",
  "Ab 18 Jahren. Inhaber*innen eines Festivalpasses oder eines Samstag-Tagespasses können sich anmelden. Informationen zur Anmeldung folgen.",
);

export const pages = {
  "my-festival": l("My Festival", "Il mio festival", "Mein Festival"),
  home: l("Home", "Home", "Startseite"),
  films: l("Films", "Film", "Filme"),
  programme: l("Programme", "Programma", "Programm"),
  academy: l(
    "Academy & Talks",
    "Accademia e incontri",
    "Akademie und Gespräche",
  ),
  media: l("Media Hub", "Multimedia", "Mediathek"),
  journal: l("RIVISTA", "RIVISTA", "RIVISTA"),
  venues: l("Venues", "Sedi", "Spielorte"),
  tickets: l("Tickets", "Biglietti", "Tickets"),
  festival: l("Festival", "Festival", "Festival"),
  archive: l("Archive", "Archivio", "Archiv"),
  awards: awardBrand,
  partners: l(
    "Partners & Sponsors",
    "Partner e sponsor",
    "Partner & Sponsoren",
  ),
  contact: l("Contact", "Contatti", "Kontakt"),
  newsletter: l("Newsletter", "Newsletter", "Newsletter"),
};
export const heroHeadline = {
  en: ["INDEPENDENT", "CINEMA CULTURE"],
  it: ["CULTURA DEL", "CINEMA INDIPENDENTE"],
  de: ["UNABHÄNGIGE", "KINOKULTUR"],
} as const;

export const ui = {
  date: l(`${festivalDates.en} · Berlin`, `${festivalDates.it} · Berlino`, `${festivalDates.de} · Berlin`),
  headline: l(
    heroHeadline.en.join(" "),
    heroHeadline.it.join(" "),
    heroHeadline.de.join(" "),
  ),
  heroDateStatus: l("Provisional festival dates", "Date provvisorie del festival", "Vorläufige Festivaltermine"),
  intro: l(
    `${festivalDates.en} in Berlin, provisional. ${festivalLength} days of Italian short films, film education and conversations.`,
    `${festivalDates.it} a Berlino, date provvisorie. ${festivalLength} giorni di cortometraggi italiani, formazione e incontri.`,
    `${festivalDates.de} in Berlin, vorläufig. ${festivalLength} Tage italienischer Kurzfilm, Filmbildung und Gespräche.`,
  ),
  edition: l("2027 EDITION", "EDIZIONE 2027", "AUSGABE 2027"),
  exact: l(
    "Provisional dates, subject to confirmation with the participating cinemas.",
    "Date provvisorie, in attesa di conferma con i cinema partecipanti.",
    "Vorläufige Termine, vorbehaltlich der Bestätigung durch die teilnehmenden Kinos.",
  ),
  coming: l("Coming soon", "Prossimamente", "Demnächst"),
  selection: l(
    "Official Selection 2027",
    "Selezione ufficiale 2027",
    "Offizielle Auswahl 2027",
  ),
  week: l(`${festivalLength} days of cinema`, `${festivalLength} giorni di cinema`, `${festivalLength} Tage Kino`),
  outline: l(
    `Provisional programme for ${festivalDates.en}. Dates depend on cinema confirmation. Times and venues will follow.`,
    `Programma provvisorio per il ${festivalDates.it}. Le date dipendono dalla conferma dei cinema. Orari e sedi saranno comunicati.`,
    `Vorläufiges Programm für den ${festivalDates.de}. Die Termine hängen von der Bestätigung der Kinos ab. Uhrzeiten und Spielorte folgen.`,
  ),
  programmeScope: l(
    "The festival is planning to screen 80–90 short films across several Berlin cinemas. Film titles, screening times and cinemas will be announced as they are confirmed.",
    "Il festival prevede di proiettare 80–90 cortometraggi in più cinema di Berlino. Titoli, orari e sale saranno annunciati dopo la conferma.",
    "Das Festival plant 80–90 Kurzfilme in mehreren Berliner Kinos. Filmtitel, Uhrzeiten und Kinos werden nach ihrer Bestätigung bekannt gegeben.",
  ),
  day: l("Day", "Giorno", "Tag"),
  category: l("Category", "Categoria", "Kategorie"),
  allDays: l("All days", "Tutti i giorni", "Alle Tage"),
  allCategories: l("All categories", "Tutte le categorie", "Alle Kategorien"),
  empty: l(
    "No events match these filters.",
    "Nessun evento corrisponde ai filtri.",
    "Keine Veranstaltungen entsprechen diesen Filtern.",
  ),
  daytime: l("Daytime", "Diurno", "Tagsüber"),
  night: l("Evening / night", "Sera / notte", "Abends / nachts"),
  screening: l("Screenings", "Proiezioni", "Vorführungen"),
  award: awardBrand,
  source: l("Source", "Fonte", "Quelle"),
  lineup: l("2026 Film Selection", "Selezione film 2026", "Filmauswahl 2026"),
  archive: l("2026 Archive", "Archivio 2026", "Archiv 2026"),
  read: l("Read the original", "Leggi l’originale", "Originalbeitrag lesen"),
  articleDetails: l("Article details", "Dettagli dell’articolo", "Zum Beitrag"),
  register: l("Register", "Iscriviti", "Anmelden"),
  director: l("Directed by", "Regia", "Regie"),
  unknown: l(
    "Details pending verification.",
    "Dettagli in attesa di verifica.",
    "Die Angaben werden noch geprüft.",
  ),
  translationPending: l(
    "A verified translation of the synopsis is not yet available.",
    "Una traduzione verificata della sinossi non è ancora disponibile.",
    "Eine redaktionell geprüfte Übersetzung der Inhaltsangabe liegt noch nicht vor.",
  ),
  dates: l(
    "Information to be announced",
    "Informazioni in arrivo",
    "Weitere Informationen folgen",
  ),
  historical: l(
    "2026 festival venues",
    "Sedi del festival 2026",
    "Spielorte des Festivals 2026",
  ),
  venuePending: l(
    "Venues for 2027 will be announced once confirmed.",
    "Le sedi del 2027 saranno annunciate dopo la conferma.",
    "Die Spielorte für 2027 werden nach ihrer Bestätigung bekannt gegeben.",
  ),
  map: l("Open map", "Apri la mappa", "Karte öffnen"),
  access: l(
    "Accessibility information pending verification.",
    "Informazioni sull’accessibilità in attesa di verifica.",
    "Angaben zur Barrierefreiheit werden noch geprüft.",
  ),
  sale: l(
    "Festival passes, screening tickets and workshop registration will appear here when available.",
    "Abbonamenti, biglietti per le proiezioni e iscrizioni ai laboratori saranno disponibili qui.",
    "Sobald Festivalpässe, Kinotickets und Workshop-Anmeldungen verfügbar sind, finden Sie sie hier.",
  ),
  mission: l(
    "Italy Short Film Days Berlin brings contemporary Italian short cinema to Berlin, connecting independent filmmakers with audiences, schools and film professionals.",
    "Italy Short Film Days Berlin porta a Berlino il cortometraggio italiano contemporaneo e mette in contatto autori indipendenti, pubblico, scuole e professionisti del cinema.",
    "Die Italy Short Film Days Berlin bringen zeitgenössische italienische Kurzfilme nach Berlin und vernetzen unabhängige Filmschaffende mit dem Publikum, Schulen und Fachleuten aus der Filmbranche.",
  ),
  people: l("Team and jury", "Squadra e giuria", "Team und Jury"),
  partners: l(
    "Partners and supporters",
    "Partner e sostenitori",
    "Partner und Förderer",
  ),
  menu: l("Menu", "Menù", "Menü"),
  city: l("Berlin", "Berlino", "Berlin"),
  back: l("Back", "Indietro", "Zurück"),
  skip: l("Skip to content", "Vai al contenuto", "Zum Inhalt springen"),
  nav: l("Main navigation", "Navigazione principale", "Hauptnavigation"),
  language: l("Language", "Lingua", "Sprache"),
  notFound: l("Page not found", "Pagina non trovata", "Seite nicht gefunden"),
  loading: l(
    "Loading festival content…",
    "Caricamento dei contenuti…",
    "Festivalinhalte werden geladen …",
  ),
  error: l(
    "Festival content is temporarily unavailable.",
    "Contenuti del festival temporaneamente indisponibili.",
    "Die Festivalinhalte sind vorübergehend nicht verfügbar.",
  ),
  filmMeta: l("Film details", "Dettagli del film", "Filmdetails"),
  runtime: l("Runtime", "Durata", "Laufzeit"),
  original: l("Original language", "Lingua originale", "Originalsprache"),
  subtitles: l("Subtitles", "Sottotitoli", "Untertitel"),
  country: l("Country", "Paese", "Produktionsland"),
  year: l("Year", "Anno", "Jahr"),
  cast: l("Cast", "Interpreti", "Besetzung"),
  crew: l("Crew", "Troupe", "Filmteam"),
  trailer: l("Watch trailer", "Guarda il trailer", "Trailer ansehen"),
  external: l("External reference", "Riferimento esterno", "Externe Quelle"),
  participants: l("Participants", "Partecipanti", "Mitwirkende"),
  ticket: l(
    "Ticket or registration",
    "Biglietto o iscrizione",
    "Tickets oder Anmeldung",
  ),
  historicalTimes: l(
    "Listed times refer to the programme block.",
    "Gli orari indicati si riferiscono al blocco di proiezioni.",
    "Die Uhrzeiten beziehen sich auf den Programmblock.",
  ),
  institution: l(
    "Italy Short Film Days Berlin",
    "Italy Short Film Days Berlin",
    "Italy Short Film Days Berlin",
  ),
};

export const mediaKinds = {
  press: l("Press releases", "Comunicati stampa", "Pressemitteilungen"),
  interview: l("Interviews", "Interviste", "Interviews"),
  video: l("Videos", "Video", "Videos"),
  news: l("News", "Notizie", "Nachrichten"),
  editorial: l("Editorial", "Editoriali", "Redaktionelle Beiträge"),
  podcast: l("Podcasts", "Podcast", "Podcasts"),
};
