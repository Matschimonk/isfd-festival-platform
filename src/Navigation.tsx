import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import {
  l,
  localeNames,
  locales,
  type Locale,
  type LocalizedContent,
} from "./content";
import { WebsiteIdentity, IdentitySelector } from "./WebsiteIdentity";
import { EditorialRecSwitch } from "./EditorialRec";
import { FestivalTheme } from "./FestivalTheme";
import { pages, ui } from "./copy";
import { experience } from "./experience-content";
import { link, type Page } from "./routes";
import { menuSoundAvailable, playMenuSound } from "./menu-sound";
import "./silver-glass-menu.css";

type NavItem = { label: LocalizedContent; page: Page; anchor?: string };
const primary: NavItem[] = [
  { label: l("Discover", "Scopri", "Entdecken"), page: "home" },
  {
    label: l("Films & Events", "Film ed eventi", "Filme & Events"),
    page: "films",
  },
  { label: pages.programme, page: "programme" },
  { label: pages.awards, page: "awards" },
  { label: pages.journal, page: "journal" },
];
const menuLabel = l(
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
      ...primary.slice(0, 4),
      { label: l("Jury", "Giuria", "Jury"), page: "awards", anchor: "#jury" },
      { label: l("Line-up", "Line-up", "Line-up"), page: "films", anchor: "#line-up" },
      { label: pages.journal, page: "journal" },
    ],
  },
  {
    heading: "FESTIVAL EXPERIENCE",
    items: [
      { label: experience.social, page: "programme", anchor: "#social" },
      { label: l("People & Stories", "Persone e storie", "Menschen & Geschichten"), page: "academy" },
      { label: l("Visit", "Visita", "Besuch"), page: "venues" },
      { label: pages.archive, page: "archive" },
    ],
  },
  {
    heading: "ISFD INFO",
    items: [
      { label: l("About Us", "Chi siamo", "Über uns"), page: "festival" },
      { label: pages.partners, page: "partners" },
      { label: l("Italian Week", "Italian Week", "Italian Week"), page: "partners", anchor: "#italian-week" },
      { label: l("Press", "Stampa", "Presse"), page: "media" },
      { label: pages.contact, page: "contact" },
      { label: pages.newsletter, page: "newsletter" },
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
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const openedByPointer = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const hash = useSyncExternalStore(subscribeToHash, () => location.hash, () => "");
  const activeSection = !missing && !id && menuGroups.some(({ items }) =>
    items.some(({ page: target, anchor }) => target === page && anchor && anchor === hash),
  );
  useEffect(() => {
    try { setSound(localStorage.getItem(soundPreference) === "on"); } catch {}
    return () => { void audio.current?.close().catch(() => undefined); audio.current = null; };
  }, []);
  function changeMenu(next: boolean) {
    if (sound && menuSoundAvailable()) {
      try {
        audio.current ??= new AudioContext();
        void playMenuSound(audio.current, next).catch(() => undefined);
      } catch {}
    }
    setOpen(next);
  }
  function toggleSound() {
    setSound(!sound);
    try { localStorage.setItem(soundPreference, sound ? "off" : "on"); } catch {}
  }
  useEffect(() => {
    if (!open) return;
    const node = panel.current;
    if (!node) return;
    if (!openedByPointer.current) node.querySelector("a")?.focus({ preventScroll: true });
    const viewport = window.visualViewport;
    function fitPanel() {
      if (!node) return;
      const top = node.getBoundingClientRect().top - (viewport?.offsetTop ?? 0);
      node.style.setProperty("--silver-available-height", `${Math.max(0, (viewport?.height ?? window.innerHeight) - top)}px`);
    }
    fitPanel();
    const headerSize = new ResizeObserver(fitPanel);
    if (node.parentElement) headerSize.observe(node.parentElement);
    window.addEventListener("resize", fitPanel);
    viewport?.addEventListener("resize", fitPanel);
    viewport?.addEventListener("scroll", fitPanel);
    function outside(event: PointerEvent) {
      if (event.target instanceof Node &&
          !panel.current?.contains(event.target) && !toggle.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => {
      headerSize.disconnect();
      window.removeEventListener("resize", fitPanel);
      viewport?.removeEventListener("resize", fitPanel);
      viewport?.removeEventListener("scroll", fitPanel);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  function nav(items: NavItem[]) {
    return items.map(({ page: target, label, anchor }) => (
      <a
        key={target + (anchor ?? "")}
        href={link(locale, target) + (anchor ?? "")}
        aria-current={
          !missing && !anchor && target === page ? "page" : undefined
        }
        onClick={() => setOpen(false)}
      >
        {label[locale]}
      </a>
    ));
  }
  return (
    <header
      className="header festival-header"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          changeMenu(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="shell header-inner">
        <WebsiteIdentity locale={locale} />
        <div className="header-tools">
          <IdentitySelector locale={locale} />
          <EditorialRecSwitch locale={locale} />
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
            aria-controls="festival-menu"
            onClick={(event) => {
              openedByPointer.current = event.detail > 0 && matchMedia("(hover: none) and (pointer: coarse)").matches;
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
          <nav id="main-nav" aria-label={ui.nav[locale]}>{nav(primary)}</nav>
        </div>
        <div className="silver-menu" id="festival-menu" ref={panel} role="navigation"
          aria-label={menuLabel[locale]} data-open={open} inert={!open} onBlur={(event) => {
            if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) &&
                event.relatedTarget !== toggle.current) setOpen(false);
          }}>
          <div className="silver-menu-content">
            <div className="silver-menu-columns">
              {menuGroups.map(({ heading, items }) => <section key={heading} className="silver-menu-group">
                <h2 lang="en">{heading}</h2>
                <ul>
                  {items.map(({ page: target, label, anchor }, index) => {
                    const href = link(locale, target) + (anchor ?? "");
                    const current = !missing && page === target
                      ? anchor ? !id && hash === anchor ? "location" : undefined
                        : activeSection ? undefined : "page"
                      : undefined;
                    return <li key={href} style={{ transitionDelay: open ? `${index * 18}ms` : undefined }}>
                      <a href={href} aria-current={current} onClick={() => {
                        if (document.activeElement?.closest("#festival-menu") && new URL(href, location.href).pathname === location.pathname) {
                          toggle.current?.focus({ preventScroll: true });
                        }
                        changeMenu(false);
                      }}>
                        <span>{label[locale]}</span>
                      </a>
                    </li>;
                  })}
                </ul>
              </section>)}
            </div>
            <div className="silver-menu-preferences">
              <button type="button" aria-pressed={sound} onClick={toggleSound}>{soundLabel[locale]}</button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
