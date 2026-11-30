import archiveMedia from "./archive-media.json";

export const galleryFilmIds = Object.keys(archiveMedia.films);

// Only optimized, selected derivatives from the organizer-approved 2026 festival materials.
export const releaseFilmIds = ["a-domani", "confessione", "playing-god", "fiji", "fantasmi", "maestrale"];
export const releaseLocalFiles = [
  ...releaseFilmIds.flatMap((id) => [`${id}.webp`, `${id}-small.webp`]),
  "hero-poster.webp", "hero-poster-small.webp", "hero.mp4",
  "journal-audience-small.webp", "archive-poster-small.webp",
];
export const releaseGalleryFiles = [
  "lichtblick-crowd.webp",
  "portrait-cellerino-480.webp", "portrait-cellerino-1120.webp",
  ...galleryFilmIds.filter((id) => !releaseFilmIds.includes(id))
    .flatMap((id) => [`${id}-480.webp`, `${id}-1120.webp`]),
  ...Object.keys(archiveMedia.assets),
];
export const releaseMediaPrefix = "/v61-media/";
