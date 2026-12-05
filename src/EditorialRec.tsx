import { useSyncExternalStore, type ReactNode } from "react";
import { l, type Locale } from "./content";

const key = "isfd-editorial-rec";
let enabled = true;
const listeners = new Set<() => void>();
function apply() {
  document.documentElement.dataset.editorialRec = enabled ? "on" : "off";
  listeners.forEach(fn => fn());
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  function restore() {
    try { enabled = localStorage.getItem(key) !== "off"; } catch {}
    apply();
  }
  restore();
  window.addEventListener("storage", restore);
  return () => { listeners.delete(notify); window.removeEventListener("storage", restore); };
}
export function EditorialRecSwitch({ locale }: { locale: Locale }) {
  const on = useSyncExternalStore(subscribe, () => enabled, () => true);
  return <button className="editorial-rec-switch" type="button" role="switch" aria-checked={on}
    aria-label={l("Editorial REC dots", "Punti REC editoriali", "Redaktionelle REC-Punkte")[locale]}
    title={l("Editorial dots · ON/OFF", "Punti editoriali · ON/OFF", "Redaktionelle Punkte · EIN/AUS")[locale]}
    onClick={() => { enabled = !enabled; try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {} apply(); }}>
    <span className="editorial-rec-led" aria-hidden="true" />
  </button>;
}
export function EditorialHeadline({ as: Tag = "h2", id, className = "", children }: {
  as?: "h1" | "h2" | "p"; id?: string; className?: string; children: ReactNode;
}) {
  return <Tag id={id} className={"editorial-headline " + className}>
    <span className="editorial-rec-mark" aria-hidden="true" /><span className="editorial-headline-text">{children}</span>
  </Tag>;
}
