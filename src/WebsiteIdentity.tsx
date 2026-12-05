import { useSyncExternalStore } from "react";
import { l, type Locale } from "./content";
import { link } from "./routes";

const options = [
  ["v01", "V.01 — Connected Stories"],
  ["v01b", "V.01b — Original logo · BERLIN 2027"],
  ["v03", "V.03 — Original Handycam"],
  ["v02", "V.02 — Horizontal"],
  ["v02original", "V.02 — Original vertical"],
  ["rec", "Living REC — Single dot"],
  ["recculture", "Living REC — Cinema Culture (experimental)"],
] as const;
const key = "isfd-website-identity";
let selected = "v01", illuminated = true;
const listeners = new Set<() => void>();
function subscribe(notify: () => void) {
  listeners.add(notify);
  function restore() {
    try {
      const saved = localStorage.getItem(key);
      const legacy = localStorage.getItem(key + "-registry") !== "r3";
      const migrated = saved === "v01culture" ? "v01" : legacy && saved === "rec" ? "recculture" : saved;
      selected = options.some(([id]) => id === migrated) ? migrated! : "v01";
      if (saved && saved !== selected) localStorage.setItem(key, selected);
      localStorage.setItem(key + "-registry", "r3");
      illuminated = localStorage.getItem(key + "-rec") !== "off";
    } catch { /* Retain the current page preference when storage is unavailable. */ }
    listeners.forEach(fn => fn());
  }
  restore();
  window.addEventListener("storage", restore);
  return () => { listeners.delete(notify); window.removeEventListener("storage", restore); };
}
function change(value: string) {
  selected = value;
  try { localStorage.setItem(key, value); } catch {}
  listeners.forEach(fn => fn());
}
function useIdentity() {
  return useSyncExternalStore(subscribe, () => selected, () => "v01");
}
function Artwork({ name, vertical = false }: { name: string; vertical?: boolean }) {
  return <span className={vertical ? "identity-art identity-art--vertical" : "identity-art"} aria-hidden="true">
    {(["day", "night"] as const).map(theme => <img key={theme} className={"identity-" + theme}
      src={"/images/identity-v85/" + name + "-" + theme + ".svg"} alt="" />)}
  </span>;
}
export function IdentitySelector({ locale }: { locale: Locale }) {
  const value = useIdentity();
  return <select className="identity-selector" aria-label={l("Website identity (temporary)", "Identità del sito (temporanea)", "Website-Identität (vorübergehend)")[locale]}
    value={value} onChange={event => change(event.target.value)}>
    {options.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
  </select>;
}
export function WebsiteIdentity({ locale }: { locale: Locale }) {
  const identity = useIdentity();
  const glow = useSyncExternalStore(subscribe, () => illuminated, () => true);
  const original = identity === "v03" || identity === "v02original" || identity === "v01b";
  const rec = identity === "rec" || identity === "recculture";
  const word = <span className={"identity-word" + (identity === "recculture" ? " identity-word--culture" : "")}>ITALY SHORT<br />FILM DAYS BERLIN
    {identity === "recculture" && <svg className="identity-sub" viewBox="0 0 240 23" role="img" aria-label="INDEPENDENT CINEMA CULTURE">
      <text fill="currentColor" fontSize="19.5" fontWeight="650" lengthAdjust="spacingAndGlyphs" textLength="240" x="0" y="19">INDEPENDENT CINEMA CULTURE</text>
    </svg>}
  </span>;
  return <div className="website-identity" data-identity={identity}>
    {rec && <button className="identity-rec" type="button" aria-pressed={glow}
      aria-label={l("Switch REC illumination on or off", "Accendi o spegni la luce REC", "REC-Beleuchtung ein- oder ausschalten")[locale]}
      onClick={() => { illuminated = !glow; try { localStorage.setItem(key + "-rec", illuminated ? "on" : "off"); } catch {} listeners.forEach(fn => fn()); }}><span /></button>}
    <a className="identity-home" href={link(locale)} aria-label="Italy Short Film Days Berlin">
      {!rec && <Artwork name={identity === "v01b" ? "signature" : identity === "v03" ? "hand" : identity === "v02original" ? "landmarkfull" : identity === "v02" ? "landmark" : "grid"} vertical={original} />}
      {!original && word}
    </a>
  </div>;
}
