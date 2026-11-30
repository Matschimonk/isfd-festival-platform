import { l, type Locale } from "./content";
import { PhotoReveal } from "./PublicMotion";

export const photoReviewEnabled = import.meta.env.VITE_ISFD_V8_PHOTO_REVIEW === "1";
type Photo = "encounter" | "portrait" | "conversation" | "foyer" | "award" | "screening" | "speaker";
const descriptions = {
  award: l("Detail of a person holding a statuette", "Dettaglio di una persona con una statuetta", "Detail einer Person mit einer Statuette"),
  screening: l("Audience seated in a cinema", "Pubblico seduto in un cinema", "Publikum in einem Kinosaal"),
  speaker: l("A person speaking into a microphone in a cinema", "Una persona parla al microfono in un cinema", "Eine Person spricht in einem Kino ins Mikrofon"),
  encounter: l("People in conversation outside a cinema", "Persone in conversazione fuori da un cinema", "Menschen im Gespräch vor einem Kino"),
  portrait: l("Candid portrait in profile", "Ritratto spontaneo di profilo", "Ungestelltes Porträt im Profil"),
  conversation: l("A conversation among cinema seats", "Una conversazione tra le poltrone del cinema", "Ein Gespräch zwischen Kinosesseln"),
  foyer: l("People talking in a cinema foyer", "Persone che parlano nel foyer di un cinema", "Menschen im Gespräch im Kinofoyer"),
};
export function ReviewPhoto({ photo, locale }: { photo: Photo; locale: Locale }) {
  if (!photoReviewEnabled) return null;
  return <PhotoReveal><figure className={"v8-review-photo v8-review-photo--" + photo}>
    <img src={"/__v8_photo_review/" + photo + "-1280.webp"}
      srcSet={"/__v8_photo_review/" + photo + "-640.webp 640w, /__v8_photo_review/" + photo + "-1280.webp 1280w"}
      sizes="(max-width: 760px) 94vw, 55vw" width={1280} height={853} loading="lazy" decoding="async" alt={descriptions[photo][locale]} />
    <figcaption>Photo: Andrea Briscoli</figcaption>
  </figure></PhotoReveal>;
}
