import { useSyncExternalStore } from "react";
import { Bookmark } from "lucide-react";
import { l, type FestivalEvent, type Locale } from "./content";
const copy = {
  myFestival: l("My Festival", "Il mio festival", "Mein Festival"),
  save: l("Save to My Festival", "Salva ne Il mio festival", "In Mein Festival merken"),
  remove: l("Remove from My Festival", "Rimuovi da Il mio festival", "Aus Mein Festival entfernen"),
};
const savedKey = "isfd-my-festival-v1";
let temporarySaved = "[]";
let memoryOnly = false;
function savedSnapshot() {
  if (memoryOnly) return temporarySaved;
  try {
    return localStorage.getItem(savedKey) ?? "[]";
  } catch {
    return temporarySaved;
  }
}
function subscribeToSaved(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(savedKey, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(savedKey, update);
  };
}
function decodeSaved(raw: string) {
  try {
    const values: unknown = JSON.parse(raw);
    if (Array.isArray(values))
      return new Set(
        values.filter((id): id is string => typeof id === "string"),
      );
  } catch {
    // A corrupt preference is treated as an empty shortlist.
  }
  return new Set<string>();
}
export function useSavedEvents() {
  return decodeSaved(
    useSyncExternalStore(subscribeToSaved, savedSnapshot, () => "[]"),
  );
}

export function updateSavedEvents(change: (saved: Set<string>) => Set<string>) {
  const next = change(decodeSaved(savedSnapshot()));
  temporarySaved = JSON.stringify([...next]);
  try { localStorage.setItem(savedKey, temporarySaved); }
  catch { memoryOnly = true; }
  window.dispatchEvent(new Event(savedKey));
}

export function SaveEvent({
  event,
  locale,
  showText = false,
  afterRemove,
}: {
  event: FestivalEvent;
  locale: Locale;
  showText?: boolean;
  afterRemove?: () => void;
}) {
  const id = `${event.edition}/${event.id}`;
  const saved = useSavedEvents().has(id);
  const action = (saved ? copy.remove : copy.save)[locale];
  return (
    <button
      type="button"
      className="planner-save timetable-interactive"
      aria-label={`${copy.myFestival[locale]} · ${event.title[locale]}`}
      aria-pressed={saved}
      title={action}
      onClick={(click) => {
        click.preventDefault();
        click.stopPropagation();
        let removed = false;
        updateSavedEvents(next => {
          removed = next.delete(id);
          if (!removed) next.add(id);
          return next;
        });
        if (removed) afterRemove?.();
      }}
    >
      <Bookmark
        size={17}
        aria-hidden="true"
        fill={saved ? "currentColor" : "none"}
      />
      {showText && copy.myFestival[locale]}
    </button>
  );
}

