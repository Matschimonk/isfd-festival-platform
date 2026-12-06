import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource-variable/inter/wght.css";
import { App } from "./App";
import { repository } from "./repository";
import { defaultLocale, isLocale } from "./content";
import { ui } from "./copy";
import { legacyRoute, link, pathRoute, resolvePage } from "./routes";
import { pageMetadata } from "./seo";
import "./style.css";
import "./experience-v2.css";
import "./director-preview.css";
import "./programme-timetable.css";
import "./my-festival.css";
import "./editorial-cinema.css";
import "./experience-v5.css";
import "./v6-motion.css";
import "./awards.css";
import "./cinematic-polish.css";
import "./public-experience.css";
import "./beyond-the-screen.css";
import "./mobile-experience.css";
import "./website-identity.css";
import "./editorial-polish.css";
import "./editorial-rec.css";
import "./festival-journey.css";
import { releaseV61, v6Development } from "./release-mode";
import { installVideoPlayback } from "./video-playback";
import { installDiscoveryScroll } from "./discovery-scroll";
import { activateV6 } from "./v6-motion";

function savedLocale() {
  try {
    const saved = localStorage.getItem("festival-locale");
    if (isLocale(saved)) return saved;
  } catch {
    // Preferences are optional when browser storage is unavailable.
  }
  return defaultLocale;
}

async function start() {
  const root = document.getElementById("root")!;
  const params = new URLSearchParams(location.search);
  const atRoot =
    location.pathname === "/" || location.pathname === "/index.html";
  const requested = atRoot
    ? legacyRoute(params, savedLocale())
    : (pathRoute(location.pathname) ?? { locale: savedLocale(), route: null });
  const { locale, route } = requested;
  // Original verified collectible codes keep their immutable public payloads.
  const artqr = /^#artqr=(01|07|09)$/.exec(location.hash);
  if (artqr && route?.page !== "tickets") {
    location.replace(link(locale, "tickets") + "#artqr-" + artqr[1]);
    return;
  }
  const data = await repository.getFestival();
  const { missing } = resolvePage(data, route);
  if (
    atRoot &&
    !missing &&
    route &&
    (params.has("page") ||
      params.has("id") ||
      isLocale(params.get("lang")) ||
      locale !== defaultLocale)
  ) {
    const destination = new URL(
      link(locale, route.page, route.id),
      location.origin,
    );
    params.delete("page");
    params.delete("id");
    params.delete("lang");
    destination.search = params.toString();
    destination.hash = location.hash;
    location.replace(destination);
    return;
  }

  try {
    localStorage.setItem("festival-locale", locale);
  } catch {
    // The current language remains available through the URL.
  }
  if (releaseV61) {
    activateV6();
  } else if (v6Development) {
    const requested = params.get("v6");
    let enabled = requested === "1" || requested === "fade";
    try {
      if (requested === "off") {
        sessionStorage.removeItem("isfd-local-v6-mode");
        sessionStorage.removeItem("isfd-local-v6-cut");
      } else {
        enabled ||= Boolean(sessionStorage.getItem("isfd-local-v6-mode"));
      }
    } catch {
      // An explicit comparison URL still works without storage.
    }
    if (enabled) activateV6();
  }
  const element = <App data={data} route={route} locale={locale} />;
  if (!missing && root.hasChildNodes()) {
    hydrateRoot(root, element);
  } else {
    document.documentElement.lang = locale;
    const metadata = pageMetadata(data, route, locale);
    document.title = metadata.title;
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute("content", metadata.robots);
    createRoot(root).render(element);
  }
}

installVideoPlayback();
installDiscoveryScroll();
void start().catch(() => {
  // Retain the static document if hydration is unavailable.
  const root = document.getElementById("root")!;
  if (!root.hasChildNodes()) {
    const locale =
      pathRoute(location.pathname)?.locale ??
      legacyRoute(new URLSearchParams(location.search), savedLocale()).locale;
    document.documentElement.lang = locale;
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = ui.error[locale];
    root.append(message);
  }
});
