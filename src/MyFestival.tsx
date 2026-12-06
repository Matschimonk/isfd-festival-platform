import { ticketCategories } from "./TicketSelection";
import { JourneyNav, InviteFriends } from "./FestivalJourney";
import { festivalDayDate, festivalDayLabel, festivalDays, festivalLength } from "./festival-dates";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, List, Moon, Sun } from "lucide-react";
import { categories, isConfirmedEvent, l, plannedEvents, visible, type Category, type FilmGenre, type Festival, type Locale } from "./content";
import { SaveEvent, updateSavedEvents, useSavedEvents } from "./planner-saved";
import { selectionId, toggleWeekday, weekdaySelection } from "./planner-selection";
import { comparePlannerEvents, plannerConflicts, plannerDay } from "./planner-schedule";
import { genres } from "./experience-content";
import { link } from "./routes";
import { ui } from "./copy";

const copy = {
  all: l("All Programme", "Tutto il Programma", "Gesamtes Programm"),
  personal: l("My Festival", "Il mio festival", "Mein Festival"),
  week: l("Week", "Settimana", "Woche"),
  day: l("Day", "Giorno", "Tag"),
  category: l("Category", "Categoria", "Kategorie"),
  categories: l("All categories", "Tutte le categorie", "Alle Kategorien"),
  period: l("Programme timeline", "Fascia del programma", "Programmzeit"),
  both: l("All periods", "Tutte le fasce", "Alle Zeiten"),
  daytime: l("Day", "Giorno", "Tag"),
  nighttime: l("Night", "Notte", "Nacht"),
  clear: l("Clear selection", "Cancella selezione", "Auswahl löschen"),
  confirm: l("Clear all saved events?", "Cancellare tutti gli eventi salvati?", "Alle gemerkten Termine löschen?"),
  yes: l("Yes, clear all", "Sì, cancella tutto", "Ja, alle löschen"),
  cancel: l("Cancel", "Annulla", "Abbrechen"),
  bulk: l("Toggle all events for this weekday, including events hidden by filters", "Seleziona o rimuovi tutti gli eventi del giorno, inclusi quelli nascosti dai filtri", "Alle Termine dieses Wochentags wählen oder entfernen, auch durch Filter ausgeblendete"),
  bulkHint: l("Weekday selection includes all its events, regardless of filters.", "La selezione del giorno include tutti i suoi eventi, indipendentemente dai filtri.", "Die Tagesauswahl umfasst alle Termine des Tages, unabhängig von Filtern."),
  noMatch: l("No events match these filters.", "Nessun evento corrisponde ai filtri.", "Keine Termine entsprechen diesen Filtern."),
  reset: l("Reset filters", "Azzera filtri", "Filter zurücksetzen"),
  shown: l("Events shown", "Eventi visualizzati", "Angezeigte Termine"),
  venueLabel: l("Venue", "Sede", "Spielort"),
  genreLabel: l("Genre", "Genere", "Genre"),
  allVenues: l("All venues", "Tutte le sedi", "Alle Spielorte"),
  allGenres: l("All genres", "Tutti i generi", "Alle Genres"),
  venueFilter: l("Venue filter pending", "Filtro sedi in attesa", "Spielortfilter folgt"),
  genreFilter: l("Genre filter pending", "Filtro generi in attesa", "Genrefilter folgt"),
  title: l("Your festival\nYour selection", "Il tuo festival\nLa tua selezione", "Dein Festival\nDeine Auswahl"),
  back: l("Return to Programme", "Torna al Programma", "Zurück zum Programm"),
  calendar: l("Calendar", "Calendario", "Kalender"),
  list: l("List", "Elenco", "Liste"),
  view: l("Planner view", "Vista del planner", "Planeransicht"),
  saved: l("Saved events", "Eventi salvati", "Gespeicherte Termine"),
  empty: l("Your festival starts here.", "Il tuo festival inizia qui.", "Dein Festival beginnt hier."),
  emptyBody: l("Save events with the REC controls in Programme to build your festival selection.", "Salva gli eventi con i controlli REC nel Programma per creare la tua selezione personale.", "Speichere mit REC im Programm deine Festivalauswahl."),
  explore: l("Explore Programme", "Esplora il Programma", "Programm entdecken"),
  noDay: l("No saved events.", "Nessun evento salvato.", "Keine gespeicherten Termine."),
  unscheduled: l("To be scheduled", "Da programmare", "Noch einzuplanen"),
  time: l("Time to be confirmed", "Orario da confermare", "Uhrzeit folgt"),
  venue: l("Venue to be confirmed", "Sede da confermare", "Spielort folgt"),
  proposed: l("Proposed event", "Evento in proposta", "Geplante Veranstaltung"),
  confirmed: l("Confirmed", "Confermato", "Bestätigt"),
  details: l("Event details", "Dettagli dell’evento", "Veranstaltungsdetails"),
  conflict: l("Overlaps with", "Si sovrappone a", "Überschneidet sich mit"),

};

export function MyFestival(props: { data: Festival; locale: Locale }) {
  return <><SharedProgramme {...props} initialSavedOnly /><InviteFriends locale={props.locale} /></>;
}

export function SharedProgramme({ data, locale, initialSavedOnly = false }: {
  data: Festival; locale: Locale; initialSavedOnly?: boolean;
}) {
  const saved = useSavedEvents();
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);
  const [renderSavedOnly, setRenderSavedOnly] = useState(initialSavedOnly);
  const [view, setView] = useState<"week" | "day" | "list">("week");
  const [day, setDay] = useState(festivalDays[0].index);
  const [category, setCategory] = useState<Category | "">("");
  const [period, setPeriod] = useState("both");
  const [venueId, setVenueId] = useState("");
  const [genre, setGenre] = useState<FilmGenre | "">("");
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get("ticket");
    const choice = ticketCategories.find(c => c.id === requested);
    if (!choice) return;
    if (choice.kind === "screenings" || choice.kind === "workshops") setCategory(choice.kind);
    if (choice.kind === "day" && choice.day !== undefined) { setDay(choice.day); setView("day"); }
  }, []);
  const heading = useRef<HTMLHeadingElement>(null);
  const dayTrack = useRef<HTMLDivElement>(null);
  const source = plannedEvents(data).sort(comparePlannerEvents);
  const venueFor = (event: typeof source[number]) => isConfirmedEvent(event) ? data.venues.find(venue => visible(venue) && venue.source && venue.edition === event.edition && venue.id === event.venueId) : undefined;
  const filmsFor = (event: typeof source[number]) => isConfirmedEvent(event) ? data.films.filter(film => visible(film) && film.edition === event.edition && event.filmIds?.includes(film.id)) : [];
  const venues = [...new Map(source.flatMap(event => { const venue = venueFor(event); return venue ? [[venue.id, venue] as const] : []; })).values()];
  const genreChoices = [...new Set(source.flatMap(event => filmsFor(event).flatMap(film => film.verifiedGenres ?? [])))];
  const selected = source.filter(event => saved.has(selectionId(event)));
  const conflicts = plannerConflicts(selected);
  useEffect(() => {
    if (!savedOnly || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRenderSavedOnly(savedOnly);
      return;
    }
    const timer = window.setTimeout(() => setRenderSavedOnly(true), 280);
    return () => window.clearTimeout(timer);
  }, [savedOnly]);
  useEffect(() => {
    const sync = () => {
      const match = /^#day-([0-6])$/.exec(location.hash);
      if (match && festivalDayDate(Number(match[1]))) { setDay(Number(match[1])); setView("day"); }
    };
    sync(); window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    const track = dayTrack.current;
    const button = track?.querySelector('button[aria-pressed="true"]');
    if (!track || !button || track.scrollWidth <= track.clientWidth) return;
    const trackBounds = track.getBoundingClientRect();
    const bounds = button.getBoundingClientRect();
    if (bounds.left >= trackBounds.left && bounds.right <= trackBounds.right) return;
    track.scrollBy({
      left: bounds.left - trackBounds.left - 4,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [day, view]);
  function changeView(next: typeof view, nextDay = day) {
    setView(next); setDay(nextDay);
    const url = new URL(location.href);
    if (next === "day") url.hash = "day-" + nextDay;
    else if (/^#day-[0-6]$/.test(url.hash)) url.hash = "";
    history.replaceState(history.state, "", url);
  }
  const matches = source.filter(event => (!renderSavedOnly || saved.has(selectionId(event))) &&
    (!category || event.category === category) && (period === "both" || event.period === period) &&
    (!venueId || venueFor(event)?.id === venueId) && (!genre || filmsFor(event).some(film => film.verifiedGenres?.includes(genre))));
  const indexes = view === "day" ? [day] : [...festivalDays.map(({ index }) => index), ...(matches.some(event => plannerDay(event) === -1) ? [-1] : [])];
  const visibleCount = matches.filter(event => view !== "day" || plannerDay(event) === day).length;
  function explore(index: number) { setSavedOnly(false); changeView("day", index); }
  return <section id="planner" className="my-festival unified-programme planner" aria-labelledby="my-festival-heading">
    <JourneyNav locale={locale} active={savedOnly ? "my-festival" : "programme"} />
    <div className="my-festival-heading">
      <div><h2 id="my-festival-heading" ref={heading} tabIndex={-1}>{copy.title[locale]}</h2>
        <p role="status" aria-live="polite">{copy.saved[locale]} · {selected.length}</p></div>
      <div className="planner-views unified-modes" role="group" aria-label={copy.view[locale]}>
        <button type="button" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>{copy.all[locale]}</button>
        <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}>{copy.personal[locale]} ({selected.length})</button>
      </div>
    </div>
    <div className="my-festival-toolbar">
      <div className="planner-views" role="group" aria-label={copy.view[locale]}>
        <button type="button" aria-pressed={view === "week"} onClick={() => changeView("week")}><CalendarDays size={17} aria-hidden="true" /> {copy.week[locale]}</button>
        <button type="button" aria-pressed={view === "day"} onClick={() => changeView("day")}>{copy.day[locale]}</button>
        <button type="button" aria-pressed={view === "list"} onClick={() => changeView("list")}><List size={17} aria-hidden="true" /> {copy.list[locale]}</button>
      </div>
      <p>{ui.outline[locale]}</p>
    </div>
    {view === "day" && <div className="planner-days" role="group" aria-label={copy.day[locale]} ref={dayTrack}>
      {festivalDays.map(({ index, date }) => <button key={index} type="button" aria-pressed={day === index} onClick={() => changeView("day", index)}>{festivalDayLabel(date, locale)}</button>)}
    </div>}
    <div className="unified-filters timetable-interactive">
      <label>{copy.category[locale]}<select value={category} onChange={e => setCategory(e.target.value as Category | "")}>
        <option value="">{copy.categories[locale]}</option>
        {Object.entries(categories).filter(([id]) => source.some(event => event.category === id)).map(([id, label]) => <option key={id} value={id}>{label[locale]}</option>)}
      </select></label>
      <label className="unified-optional-filter">{copy.venueLabel[locale]}<select value={venueId} disabled={!venues.length} onChange={e => setVenueId(e.target.value)}>
        <option value="">{(venues.length ? copy.allVenues : copy.venueFilter)[locale]}</option>
        {venues.map(venue => <option key={venue.id} value={venue.id}>{venue.name}</option>)}
      </select></label>
      <label className="unified-optional-filter">{copy.genreLabel[locale]}<select value={genre} disabled={!genreChoices.length} onChange={e => setGenre(e.target.value as FilmGenre | "")}>
        <option value="">{(genreChoices.length ? copy.allGenres : copy.genreFilter)[locale]}</option>
        {genreChoices.map(value => <option key={value} value={value}>{genres[value][locale]}</option>)}
      </select></label>
      <div className="planner-period" role="group" aria-label={copy.period[locale]}>
        {(["both", "day", "night"] as const).map(option => <button key={option} type="button" aria-pressed={period === option} onClick={() => setPeriod(option)}>
          {option === "day" ? <Sun size={15} aria-hidden="true" /> : option === "night" ? <Moon size={15} aria-hidden="true" /> : null}
          {(option === "both" ? copy.both : option === "day" ? copy.daytime : copy.nighttime)[locale]}</button>)}
      </div>
      {(category || period !== "both" || venueId || genre) && <button type="button" onClick={() => { setCategory(""); setPeriod("both"); setVenueId(""); setGenre(""); }}>{copy.reset[locale]}</button>}
      {selected.length > 0 && <button type="button" className="unified-clear" onClick={() => setConfirmClear(true)}>{copy.clear[locale]}</button>}
    </div>
    {confirmClear && <div className="unified-confirm" role="group" aria-label={copy.confirm[locale]}><p>{copy.confirm[locale]}</p>
      <button type="button" onClick={() => { updateSavedEvents(() => new Set()); setConfirmClear(false); heading.current?.focus(); }}>{copy.yes[locale]}</button>
      <button type="button" onClick={() => setConfirmClear(false)}>{copy.cancel[locale]}</button>
    </div>}
    <p className="unified-hint">{copy.bulkHint[locale]}</p>
    <p className="unified-count" role="status">{copy.shown[locale]} · {visibleCount}</p>
    <div className="my-festival-scroll" tabIndex={view === "week" ? 0 : undefined} role="region" aria-label={copy.view[locale]}>
      <div className={"my-festival-days my-festival-" + (view === "week" ? "calendar" : "list")}
        style={{ "--festival-days": festivalLength } as React.CSSProperties}>
        {indexes.map(index => {
          const date = festivalDayDate(index);
          const dayLabel = date ? festivalDayLabel(date, locale, "full") : copy.unscheduled[locale];
          const allDay = source.filter(event => plannerDay(event) === index);
          const state = weekdaySelection(allDay, saved);
          const entries = matches.filter(event => plannerDay(event) === index);
          return <section key={index} className="my-festival-day" data-empty={!entries.length}
            data-unscheduled={index < 0 || undefined} aria-label={dayLabel}>
            <div className="unified-day-heading"><h3>{dayLabel}</h3>
              <div><span>{state.count}/{allDay.length}</span><button type="button" role="checkbox" aria-checked={state.checked} disabled={!allDay.length}
                aria-label={(dayLabel) + " · " + copy.bulk[locale]}
                onClick={() => updateSavedEvents(current => toggleWeekday(allDay, current))}>
                <span className="save-rec-led" data-on={state.checked !== false} data-mixed={state.checked === "mixed"} aria-hidden="true"><i /></span>
              </button></div>
            </div>
            {!entries.length && <div className="my-festival-no-events"><p>{(savedOnly ? copy.noDay : copy.noMatch)[locale]}</p>
              {savedOnly && index >= 0 && <button type="button" onClick={() => explore(index)}>{copy.explore[locale]}</button>}</div>}
            {entries.map(event => {
              const confirmed = isConfirmedEvent(event);
              const venue = confirmed && data.venues.find(venue => visible(venue) && venue.source && venue.edition === event.edition && venue.id === event.venueId);
              const overlapping = conflicts.get(selectionId(event));
              const isSelected = saved.has(selectionId(event));
              return <article className="my-festival-card" key={selectionId(event)} data-selected={isSelected} data-dissolving={savedOnly && !renderSavedOnly && !isSelected} inert={savedOnly && !renderSavedOnly && !isSelected}>
                <div className="planner-card-top"><span className="planner-badge">{(confirmed ? copy.confirmed : copy.proposed)[locale]}</span>
                  <SaveEvent event={event} locale={locale} afterRemove={savedOnly ? () => heading.current?.focus() : undefined} /></div>
                <h4><a href={link(locale, "programme", event.id)}>{event.title[locale]}</a></h4>
                <p className="my-festival-category">{categories[event.category][locale]}</p>
                {confirmed ? <>
                  <p>{event.time ? event.time + (event.endTime ? "–" + event.endTime : "") : copy.time[locale]}</p>
                  {event.date && <p>{event.date}</p>}
                  <p>{venue ? <a href={link(locale, "venues", venue.id)}>{venue.name}</a> : copy.venue[locale]}</p>
                </> : <details className="my-festival-scheduling"><summary>{copy.time[locale]}</summary><p>{copy.venue[locale]}</p></details>}
                {view !== "week" && event.description && <p>{event.description[locale]}</p>}
                {view !== "week" && filmsFor(event).length > 0 && <ul>{filmsFor(event).map(film => <li key={film.id}><a href={link(locale, "films", film.id)}>{film.title}</a></li>)}</ul>}
                {overlapping && <p className="my-festival-conflict">{copy.conflict[locale]} {overlapping.map(other => other.title[locale]).join(", ")}</p>}
                <a className="editorial-link" href={link(locale, "programme", event.id)}>{copy.details[locale]}</a>
              </article>;
            })}
          </section>;
        })}
      </div>
    </div>
    {savedOnly && !selected.length && <p className="unified-hint">{copy.emptyBody[locale]}</p>}
  </section>;
}
