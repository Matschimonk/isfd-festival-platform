import { l, type LocalizedContent } from "./content";

export const festivalWeek: Record<number, { title: LocalizedContent; line: LocalizedContent }> = {
  1: {
    title: l("Opening Day", "Giorno di apertura", "Auftakttag"),
    line: l(
      "The School Programme begins the day, followed by screenings, press and filmmaker encounters, and an Opening Evening.",
      "Il Programma scuole apre la giornata, seguito da proiezioni, incontri con stampa e autori e una serata di apertura.",
      "Das Schulprogramm macht den Auftakt. Danach sind Vorführungen, Presseangebote, Begegnungen mit Filmschaffenden und ein Eröffnungsabend vorgesehen.",
    ),
  },
  2: {
    title: l("Filmmakers & Industry", "Autori e industria", "Filmschaffende und Branche"),
    line: l(
      "Masterclasses, filmmaker conversations and opportunities to meet across the industry.",
      "Masterclass, incontri con gli autori e occasioni di confronto tra professionisti del settore.",
      "Masterclasses, Gespräche mit Filmschaffenden und Möglichkeiten für den Austausch in der Branche.",
    ),
  },
  3: {
    title: l("Short Films & Conversations", "Cortometraggi e incontri", "Kurzfilme und Gespräche"),
    line: l(
      "Short-film programmes and conversations with filmmakers.",
      "Programmi di cortometraggi e incontri con gli autori.",
      "Kurzfilmprogramme und Gespräche mit Filmschaffenden.",
    ),
  },
  4: {
    title: l("Short-Film Selection", "Selezione dei cortometraggi", "Kurzfilmauswahl"),
    line: l(
      "Screenings across genres, with space to meet the people behind the films.",
      "Proiezioni di generi diversi e occasioni per incontrare chi ha realizzato i film.",
      "Vorführungen verschiedener Genres und Begegnungen mit den Menschen hinter den Filmen.",
    ),
  },
  5: {
    title: l("Screenings, Awards & Afterparty", "Proiezioni, premi e Afterparty", "Vorführungen, Preise und Afterparty"),
    line: l(
      "The proposed closing day brings together screenings, awards and the Saturday Afterparty.",
      "La giornata conclusiva proposta riunisce proiezioni, premi e l’Afterparty del sabato.",
      "Für den Abschlusstag sind Vorführungen, die Preisverleihung und die Afterparty am Samstag vorgesehen.",
    ),
  },
};

export const genres = {
  experimental: l("Experimental", "Sperimentale", "Experimentell"),
  classic: l("Classic", "Classico", "Klassisch"),
  innovative: l("Innovative", "Innovativo", "Innovativ"),
  comedy: l("Comedy", "Commedia", "Komödie"),
  documentary: l("Documentary", "Documentario", "Dokumentarfilm"),
};

export const experience = {
  proposed: l(
    "Proposed · confirmation pending",
    "Proposta · in attesa di conferma",
    "Vorschlag · Bestätigung steht aus",
  ),
  exploreDay: l(
    "Explore this day",
    "Esplora la giornata",
    "Diesen Tag entdecken",
  ),
  discover: l("Explore by genre", "Esplora per genere", "Nach Genre entdecken"),
  genreHelp: l(
    "Select one or more genres.",
    "Seleziona uno o più generi.",
    "Wähle ein oder mehrere Genres.",
  ),
  genreUnavailable: l(
    "Genre filters will be available once verified genre information is added. You can still browse all films below.",
    "I filtri per genere saranno disponibili quando saranno aggiunte informazioni verificate sui generi. Puoi continuare a esplorare tutti i film qui sotto.",
    "Die Genrefilter sind verfügbar, sobald bestätigte Genreangaben vorliegen. Alle Filme findest du weiterhin unten.",
  ),
  genreEmpty: l(
    "No films have verified tags for this selection.",
    "Nessun film ha etichette verificate per questa selezione.",
    "Für diese Auswahl gibt es keine Filme mit bestätigter Genrezuordnung.",
  ),
  clear: l("Clear filters", "Azzera i filtri", "Filter zurücksetzen"),
  featured: l(
    "From the 2026 archive",
    "Dall’archivio 2026",
    "Aus dem Archiv 2026",
  ),
  rhythm: l(
    "Programme timeline",
    "Scansione del programma",
    "Programmübersicht",
  ),
  both: l("All periods", "Tutte le fasce", "Alle Tageszeiten"),
  day: l("Day", "Giorno", "Tag"),
  night: l("Night", "Notte", "Nacht"),
  unscheduled: l(
    "Time to be announced",
    "Orario da annunciare",
    "Uhrzeit folgt",
  ),
  rhythmHelp: l(
    "Events without a day or night assignment stay visible in both views.",
    "Gli eventi senza una fascia assegnata restano visibili in entrambe le viste.",
    "Veranstaltungen ohne Zuordnung zu Tag oder Nacht bleiben in beiden Ansichten sichtbar.",
  ),
  talks: l(
    "Talks & Podcast Studio",
    "Incontri e studio podcast",
    "Gespräche und Podcaststudio",
  ),
  talkIntro: l(
    "From performance to process, a space for conversations about making films.",
    "Dalla recitazione al processo creativo: uno spazio per parlare di come nascono i film.",
    "Vom Schauspiel bis zum kreativen Prozess: Raum für Gespräche über das Filmemachen.",
  ),
  talkTopics: [
    l(
      "Actor Talks",
      "Incontri con attori e attrici",
      "Gespräche mit Schauspielenden",
    ),
    l("Director Talks", "Incontri con registi e registe", "Regiegespräche"),
    l(
      "Filmmaker Conversations",
      "Conversazioni con chi fa cinema",
      "Gespräche mit Filmschaffenden",
    ),
    l("Podcast Studio", "Studio podcast", "Podcaststudio"),
    l("Interviews", "Interviste", "Interviews"),
    l("Masterclasses", "Masterclass", "Masterclasses"),
  ],
  podcastPending: l(
    "Studio guests, episodes and recordings are pending.",
    "Ospiti, episodi e registrazioni saranno annunciati.",
    "Gäste, Folgen und Aufzeichnungen werden noch bekannt gegeben.",
  ),
  young: l(
    "Young Eyes · Kids & Schools",
    "Young Eyes · Bambini e scuole",
    "Young Eyes · Kinder und Schulen",
  ),
  youngIntro: l(
    "A first encounter with short films through watching, questioning and making. For teachers, school groups and families.",
    "Un primo incontro con i cortometraggi attraverso la visione, le domande e la creatività. Per docenti, classi e famiglie.",
    "Eine erste Begegnung mit Kurzfilmen: zuschauen, Fragen stellen und selbst gestalten. Für Lehrkräfte, Schulklassen und Familien.",
  ),
  youngTopics: [
    l("School screenings", "Proiezioni per le scuole", "Schulvorführungen"),
    l("Film literacy", "Alfabetizzazione cinematografica", "Filmbildung"),
    l("Workshops", "Laboratori", "Workshops"),
    l(
      "Meet the Filmmakers",
      "Incontra chi fa cinema",
      "Filmschaffende kennenlernen",
    ),
  ],
  registration: l(
    "School group registration",
    "Iscrizione per le classi",
    "Anmeldung für Schulklassen",
  ),
  registrationPending: l(
    "Registration is not open yet. Times and group details will follow.",
    "Le iscrizioni non sono ancora aperte. Orari e dettagli per i gruppi seguiranno.",
    "Die Anmeldung ist noch geschlossen. Uhrzeiten und Informationen für Gruppen folgen.",
  ),
  social: l("Beyond the Screen", "Oltre lo schermo", "Jenseits der Leinwand"),
  map: l("Festival Map", "Mappa del festival", "Festivalkarte"),
  mapIntro: l(
    "The 2027 map will take shape as venues are confirmed. Explore the verified venues from 2026 in the meantime.",
    "La mappa 2027 prenderà forma con la conferma delle sedi. Nel frattempo, esplora le sedi verificate del 2026.",
    "Die Karte für 2027 entsteht mit der Bestätigung der Spielorte. Entdecke bis dahin die bestätigten Spielorte von 2026.",
  ),
  archiveTitle: l(
    "2026 — Where It All Began.",
    "2026 — Dove tutto è iniziato.",
    "2026 — Wo alles begann.",
  ),
  archiveIntro: l(
    "Four days. Thirty films. Countless encounters. Relive the first edition.",
    "Quattro giorni. Trenta film. Innumerevoli incontri. Rivivi la prima edizione.",
    "Vier Tage. Dreißig Filme. Unzählige Begegnungen. Erlebe die erste Ausgabe noch einmal.",
  ),
  archiveMedia: l(
    "The visual archive",
    "L’archivio visivo",
    "Das visuelle Archiv",
  ),
  archivePending: l(
    "No approved photos or video are published here yet. Explore the screenings, awards and press coverage below.",
    "Non ci sono ancora foto o video approvati. Esplora qui sotto proiezioni, premi e rassegna stampa.",
    "Hier sind noch keine freigegebenen Fotos oder Videos veröffentlicht. Entdecke unten Vorführungen, Preise und Presseberichte.",
  ),
  archiveKinds: {
    featured: l(
      "Featured photography",
      "Fotografie in evidenza",
      "Ausgewählte Fotografien",
    ),
    gallery: l("Photo galleries", "Gallerie fotografiche", "Fotogalerien"),
    clips: l("Film clips", "Estratti dei film", "Filmausschnitte"),
    aftermovie: l(
      "Festival aftermovie",
      "Video del festival",
      "Festival-Aftermovie",
    ),
    interviews: l("Interviews", "Interviste", "Interviews"),
    screenings: l(
      "Screening highlights",
      "Momenti dalle proiezioni",
      "Höhepunkte der Vorführungen",
    ),
    awards: l("Award ceremony", "Cerimonia di premiazione", "Preisverleihung"),
    backstage: l(
      "Behind the scenes",
      "Dietro le quinte",
      "Hinter den Kulissen",
    ),
    press: l("Press coverage", "Rassegna stampa", "Presseberichte"),
  },
  guests: l("Guests & partners", "Ospiti e partner", "Gäste und Partner"),
  guestPending: l(
    "2027 guests and partners will be announced after confirmation.",
    "Ospiti e partner del 2027 saranno annunciati dopo la conferma.",
    "Gäste und Partner für 2027 werden nach ihrer Bestätigung bekannt gegeben.",
  ),
  guestRoles: [
    l("Actors", "Attori e attrici", "Schauspielende"),
    l("Directors", "Registi e registe", "Regie"),
    l("Jury", "Giuria", "Jury"),
    l("Speakers", "Relatori e relatrici", "Mitwirkende"),
    l("Curators", "Curatori e curatrici", "Kuratierende"),
    l("Festival partners", "Partner del festival", "Festivalpartner"),
    l("Sponsors", "Sponsor", "Sponsoren"),
    l("Media partners", "Media partner", "Medienpartner"),
  ],
};

export const socialHighlights = [
  {
    id: "taxidrivers-exhibition",
    day: -1,
    title: l(
      "TaxiDrivers Exhibition",
      "Mostra TaxiDrivers",
      "TaxiDrivers-Ausstellung",
    ),
    description: l(
      "A slower look at the images and ideas around cinema.",
      "Uno sguardo più lento alle immagini e alle idee che circondano il cinema.",
      "Ein genauerer Blick auf Bilder und Ideen rund um das Kino.",
    ),
  },
  {
    id: "afterparty",
    day: 5,
    title: l(
      "AfterParty — Raw Drivers Social Bar",
      "AfterParty — Raw Drivers Social Bar",
      "AfterParty — Raw Drivers Social Bar",
    ),
    description: l(
      "A place to carry the evening’s conversations beyond the last screening.",
      "Un luogo per continuare le conversazioni della serata dopo l’ultima proiezione.",
      "Ein Ort, um die Gespräche des Abends nach der letzten Vorführung fortzusetzen.",
    ),
  },
];
