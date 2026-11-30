export const releaseV61 = import.meta.env.PROD &&
  import.meta.env.VITE_ISFD_RELEASE_CANDIDATE === "1";

export const v6Development = import.meta.env.DEV &&
  import.meta.env.VITE_ISFD_LOCAL_REVIEW === "1" &&
  import.meta.env.VITE_ISFD_V6 === "1";

export function cinematicExperience() {
  return releaseV61 || (v6Development && Boolean(document.documentElement.dataset.v6));
}
