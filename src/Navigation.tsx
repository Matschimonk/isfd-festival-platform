import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import {
  l,
  localeNames,
  locales,
  type Locale,
  type LocalizedContent,
} from "./content";
import { FestivalTheme } from "./FestivalTheme";
import { pages, ui } from "./copy";
import { link, type Page } from "./routes";
import { menuSoundAvailable, playMenuSound } from "./menu-sound";
import "./silver-glass-menu.css";

type NavItem = { label: LocalizedContent; page: Page; anchor?: string };
const people: NavItem = {
  label: l("People & Stories", "Persone e storie", "Menschen & Geschichten"),
  page: "academy",
};
const visit: NavItem = { label: l("Visit", "Visita", "Besuch"), page: "venues" };
const archive: NavItem = { label: pages.archive, page: "archive" };
const partners: NavItem = { label: pages.partners, page: "partners" };
const rivista: NavItem = { label: pages.journal, page: "journal" };
const information: NavItem[] = [
  { label: l("Press", "Stampa", "Presse"), page: "media" },
  { label: pages.contact, page: "contact" },
  { label: pages.newsletter, page: "newsletter" },
];
const explore: NavItem[] = [
  { label: l("Discover", "Scopri", "Entdecken"), page: "home" },
  {
    label: l("Films & Events", "Film ed eventi", "Filme & Events"),
    page: "films",
  },
  { label: pages.programme, page: "programme" },
  { label: pages.awards, page: "awards" },
];
const primary: NavItem[] = [
  ...explore,
  people,
  {
    label: l("Beyond Cinema", "Oltre il cinema", "Jenseits des Kinos"),
    page: "programme",
    anchor: "#social",
  },
];
const secondary: NavItem[] = [
  { label: l("About", "Chi siamo", "Über uns"), page: "festival" },
  archive,
  rivista,
  partners,
  visit,
  ...information,
];
const secondaryLabel = l(
  "Festival information",
  "Informazioni sul festival",
  "Festivalinformationen",
);
const expandedLabel = l(
  "Expanded festival navigation",
  "Navigazione estesa del festival",
  "Erweiterte Festivalnavigation",
);
const soundLabel = l("Menu sound", "Suono del menù", "Menüton");
const soundPreference = "isfd-menu-sound";
const menuGroups: { heading: string; items: NavItem[] }[] = [
  {
    heading: "EXPLORE",
    items: [
      ...explore,
      { label: l("Jury", "Giuria", "Jury"), page: "awards", anchor: "#jury" },
      { label: l("Line-up", "Line-up", "Line-up"), page: "films", anchor: "#line-up" },
      rivista,
    ],
  },
  {
    heading: "FESTIVAL EXPERIENCE",
    items: [
      { label: l("Beyond the Screen", "Oltre lo schermo", "Jenseits der Leinwand"), page: "programme", anchor: "#social" },
      people,
      visit,
      archive,
    ],
  },
  {
    heading: "ISFD INFO",
    items: [
      { label: l("About Us", "Chi siamo", "Über uns"), page: "festival" },
      partners,
      { label: l("Italian Week", "Italian Week", "Italian Week"), page: "partners", anchor: "#italian-week" },
      ...information,
    ],
  },
];

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export function Brand({ locale }: { locale: Locale }) {
  return (
    <a className="brand" href={link(locale)}>
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        ITALY SHORT
        <br />
        FILM DAYS <b>BERLIN</b>
      </span>
    </a>
  );
}

export function Header({
  locale,
  page,
  id,
  missing,
}: {
  locale: Locale;
  page: Page;
  id?: string;
  missing: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const focusOnOpen = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const hash = useSyncExternalStore(subscribeToHash, () => location.hash, () => "");
  const activeSection = !missing && !id && menuGroups.some(({ items }) =>
    items.some(({ page: target, anchor }) => target === page && anchor && anchor === hash),
  );

  useEffect(() => {
    try {
      setSound(localStorage.getItem(soundPreference) === "on");
    } catch {
      // The preference also works for the current page without storage.
    }
    return () => {
      void audio.current?.close().catch(() => undefined);
      audio.current = null;
    };
  }, []);

  const changeMenu = useCallback((next: boolean) => {
    if (sound && menuSoundAvailable()) {
      try {
        audio.current ??= new AudioContext();
        void playMenuSound(audio.current, next).catch(() => undefined);
      } catch {
        // Audio availability does not affect the disclosure.
      }
    }
    setOpen(next);
  }, [sound]);

  useEffect(() => {
    if (!open) return;
    if (focusOnOpen.current) panel.current?.querySelector("a")?.focus();
    focusOnOpen.current = false;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        changeMenu(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      changeMenu(false);
      toggle.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open, changeMenu]);

  function toggleSound() {
    const enabled = !sound;
    setSound(enabled);
    try {
      localStorage.setItem(soundPreference, enabled ? "on" : "off");
    } catch {
      // The current selection still applies.
    }
  }

  function nav(items: NavItem[]) {
    return items.map(({ page: target, label, anchor }) => (
      <a
        key={target + (anchor ?? "")}
        href={link(locale, target) + (anchor ?? "")}
        aria-current={
          !missing && !anchor && target === page ? "page" : undefined
        }
        onClick={() => {
          if (open) changeMenu(false);
        }}
      >
        {label[locale]}
      </a>
    ));
  }
  return (
    <header className="header festival-header" ref={header}>
      <div className="shell header-inner">
        <Brand locale={locale} />
        <div className="header-tools">
          <FestivalTheme locale={locale} />
          <a
            className="ticket-cta"
            href={link(locale, "tickets")}
            aria-current={page === "tickets" && !missing ? "page" : undefined}
          >
            {pages.tickets[locale]}{" "}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <button
            className="menu-toggle"
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="expanded-site-nav"
            onClick={(event) => {
              focusOnOpen.current = !open && event.detail === 0;
              changeMenu(!open);
            }}
            aria-label={ui.menu[locale]}
          >
            {open ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
          <div
            className="languages"
            role="group"
            aria-label={ui.language[locale]}
          >
            {locales.map((lang) => (
              <a
                key={lang}
                href={missing ? link(lang) : link(lang, page, id)}
                lang={lang}
                aria-label={localeNames[lang]}
                aria-current={locale === lang ? "true" : undefined}
              >
                {lang.toUpperCase()}
              </a>
            ))}
          </div>
        </div>
        <div id="site-links">
          <nav id="main-nav" aria-label={ui.nav[locale]}>
            {nav(primary)}
          </nav>
          <nav className="secondary-nav" aria-label={secondaryLabel[locale]}>
            {nav(secondary)}
          </nav>
        </div>
      </div>
      <nav
        id="expanded-site-nav"
        className="silver-menu"
        aria-label={expandedLabel[locale]}
        ref={panel}
        hidden={!open}
      >
        {open && (
          <div className="silver-menu-content">
            <div className="silver-menu-columns">
              {menuGroups.map(({ heading, items }) => (
                <section key={heading} className="silver-menu-group">
                  <h2 lang="en">{heading}</h2>
                  <ul>
                    {items.map(({ page: target, label, anchor }, index) => {
                      const href = link(locale, target) + (anchor ?? "");
                      const current = !missing && target === page
                        ? anchor
                          ? !id && hash === anchor ? "location" : undefined
                          : activeSection ? undefined : "page"
                        : undefined;
                      return (
                        <li key={href} style={{ animationDelay: `${index * 18}ms` }}>
                          <a
                            href={href}
                            aria-current={current}
                            onClick={() => changeMenu(false)}
                          >
                            <span>{label[locale]}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
            <div className="silver-menu-preferences">
              <button type="button" aria-pressed={sound} onClick={toggleSound}>
                {soundLabel[locale]}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
