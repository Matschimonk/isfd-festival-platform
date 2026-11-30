import { l, type Festival, type FestivalEvent } from "./content";

export const softLandingId = "brunch";
export const softLandingSlug = "soft-landing";
export const softLandingTitle = l("Soft Landing Sunday Brunch", "Soft Landing · Brunch della domenica", "Soft Landing · Sonntagsbrunch");
export const softLandingAccess = l("Invitation Only", "Solo su invito", "Nur auf Einladung");

const reviewArtwork = "/__v8_photo_review/soft-landing-";
const concept: NonNullable<FestivalEvent["softLanding"]> = {
  endsAt: "15:00",
  capacity: [30, 60],
  invitations: l(
    "Invitations will be distributed during Saturday’s final screenings and AfterParty.",
    "Gli inviti saranno distribuiti durante le ultime proiezioni di sabato e all’AfterParty.",
    "Die Einladungen werden bei den letzten Vorführungen am Samstag und auf der AfterParty verteilt.",
  ),
  body: [
    l(
      "After a week of films, conversations and celebrations, Soft Landing is our informal Sunday recovery brunch. Filmmakers, actors, volunteers, collaborators and festival guests come together to relax, reconnect and celebrate everything we’ve accomplished.",
      "Dopo una settimana di film, conversazioni e festeggiamenti, Soft Landing è il nostro brunch informale della domenica. Registi, attori, volontari, collaboratori e ospiti del festival si ritrovano per rilassarsi, stare insieme e celebrare ciò che abbiamo realizzato.",
      "Nach einer Woche voller Filme, Gespräche und Feiern lassen wir das Festival beim entspannten Sonntagsbrunch Soft Landing ausklingen. Filmschaffende, Schauspielerinnen und Schauspieler, Freiwillige, Mitwirkende und Festivalgäste kommen zusammen, um sich zu erholen, sich wiederzusehen und das gemeinsam Erreichte zu feiern.",
    ),
    l(
      "Inspired by the spirit of Berlin’s legendary Weinerei, contributions follow a simple principle: pay for what you consume according to what you think it’s worth and what you can afford.",
      "Ispirato allo spirito della storica Weinerei di Berlino, il brunch segue un principio semplice: contribuisci per ciò che consumi, secondo il valore che gli attribuisci e quello che puoi permetterti.",
      "Inspiriert von der legendären Berliner Weinerei gilt ein einfaches Prinzip: Du zahlst für das, was du verzehrst, so viel, wie es dir wert ist und du dir leisten kannst.",
    ),
    l(
      "The brunch is also an opportunity to thank everyone personally and hand over the printed Festival Magazine.",
      "Il brunch è anche l’occasione per ringraziare di persona chi ha partecipato e consegnare il Festival Magazine in versione cartacea.",
      "Beim Brunch möchten wir uns außerdem bei allen persönlich bedanken und das gedruckte Festivalmagazin überreichen.",
    ),
    l(
      "No speeches, no formalities. Just good food, good company and one last moment together.",
      "Niente discorsi, niente formalità. Solo buon cibo, buona compagnia e un ultimo momento insieme.",
      "Keine Reden, keine Formalitäten. Einfach gutes Essen, gute Gesellschaft und ein letzter gemeinsamer Moment.",
    ),
  ],
  ...(import.meta.env.VITE_ISFD_V8_PHOTO_REVIEW === "1" ? {
    artwork: {
      src: reviewArtwork + "1000.webp",
      mobileSrc: reviewArtwork + "mobile.webp",
      width: 1000,
      height: 393,
      variants: [480, 800, 1000].map((width) => ({ src: reviewArtwork + width + ".webp", width })),
      alt: l("Illustrative brunch artwork showing people gathered around an outdoor table.", "Immagine illustrativa del brunch con persone riunite attorno a un tavolo all’aperto.", "Illustratives Brunchmotiv mit Menschen an einer gedeckten Tafel im Freien."),
      credit: "",
      rights: "pending",
    },
  } : {}),
};

export function withSoftLanding(data: Festival): Festival {
  return {
    ...data,
    events: data.events.map((event) => event.edition === 2027 && event.id === softLandingId ? {
      ...event,
      title: softLandingTitle,
      time: event.time ?? "11:00",
      period: event.period ?? "day",
      description: l(
        "One last gathering before everyone heads home.",
        "Un ultimo incontro prima di tornare a casa.",
        "Ein letztes Beisammensein, bevor alle nach Hause fahren.",
      ),
      softLanding: concept,
    } : event),
  };
}
