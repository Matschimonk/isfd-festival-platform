import { useSyncExternalStore } from "react";
import { l, type Locale } from "./content";
import { festivalDays, festivalDayLabel } from "./festival-dates";
import { link } from "./routes";

export const ticketCategories = [
  {id:'single',kind:'screenings',label:l('Single screening','Singola proiezione','Einzelvorführung')},
  {id:'festival',kind:'festival',label:l('Five-day Festival Pass','Pass festival di cinque giorni','Festivalpass für fünf Tage')},
  ...festivalDays.map(({date,index})=>({id:'day-'+date,kind:'day',date,day:index,label:l(`${festivalDayLabel(date,'en')} Day Pass`,`Pass giornaliero · ${festivalDayLabel(date,'it')}`,`Tagespass · ${festivalDayLabel(date,'de')}`)})),
  {id:'workshop',kind:'workshops',label:l('Workshop registration','Iscrizione ai laboratori','Workshop-Anmeldung')},
] as {id:string;kind:string;label:ReturnType<typeof l>;date?:string;day?:number}[];
const key='isfd-ticket-category-v862';let memory='',memoryOnly=false;
const valid=(s:string)=>ticketCategories.some(c=>c.id===s)?s:'';
function snapshot(){if(memoryOnly)return memory;try{return valid(localStorage.getItem(key)||'')}catch{return memory}}
function subscribe(update:()=>void){window.addEventListener(key,update);window.addEventListener('storage',update);return()=>{window.removeEventListener(key,update);window.removeEventListener('storage',update)}}
export function useTicketCategory(){return useSyncExternalStore(subscribe,snapshot,()=>'')}
function choose(id:string){memory=valid(id);try{localStorage.setItem(key,memory)}catch{memoryOnly=true}window.dispatchEvent(new Event(key))}
export function ticketProgrammeLink(locale:Locale,id:string){const c=ticketCategories.find(c=>c.id===id);return link(locale,'programme')+(c?'?ticket='+encodeURIComponent(c.id):'')+(c?.kind==='day'?'#day-'+c.day:'#planner')}
function nextLabel(id:string,locale:Locale){const c=ticketCategories.find(c=>c.id===id);return (c?.kind==='screenings'?l('Choose a screening','Scegli una proiezione','Vorführung wählen'):c?.kind==='workshops'?l('Explore workshops','Esplora i laboratori','Workshops entdecken'):c?.kind==='day'?l('Configure this day','Configura la giornata','Diesen Tag planen'):l('Build your festival','Crea il tuo festival','Festival planen'))[locale]}
export function TicketCategorySelection({locale}:{locale:Locale}){
 const selected=useTicketCategory();const category=ticketCategories.find(c=>c.id===selected);
 return <div id="ticket-categories" className="ticket-category-selection"><p className="ticket-provisional">{l('Provisional categories · conditions, prices, programme, dates and availability await confirmation. Selection is a local planning preference, not a reservation or purchase.','Categorie provvisorie · condizioni, prezzi, programma, date e disponibilità da confermare. La selezione è una preferenza locale di pianificazione, non una prenotazione o un acquisto.','Vorläufige Kategorien · Bedingungen, Preise, Programm, Termine und Verfügbarkeit werden noch bestätigt. Die Auswahl ist eine lokale Planung, keine Reservierung oder Buchung.')[locale]}</p>
 <div className="ticket-category-grid" role="group" aria-label={l('Ticket category','Categoria del biglietto','Ticketkategorie')[locale]}>{ticketCategories.map(c=><button type="button" className="ticket-category-card" key={c.id} data-ticket={c.id} aria-pressed={selected===c.id} onClick={()=>choose(c.id)}><span className="save-rec-led" data-on={selected===c.id} aria-hidden="true"><i/></span><strong>{c.label[locale]}</strong><span>{c.date?festivalDayLabel(c.date,locale,'full'):l('Details to be confirmed','Dettagli da confermare','Details folgen')[locale]}</span></button>)}</div>
 <div className="ticket-category-next" aria-live="polite">{category?<><p>{l('Provisional selection','Selezione provvisoria','Vorläufige Auswahl')[locale]} · <strong>{category.label[locale]}</strong></p><a className="editorial-link" href={ticketProgrammeLink(locale,selected)}>{nextLabel(selected,locale)} →</a><button type="button" onClick={()=>choose('')}>{l('Clear category','Cancella categoria','Kategorie löschen')[locale]}</button></>:<p>{l('Choose a category to continue with the programme.','Scegli una categoria per continuare con il programma.','Wähle eine Kategorie und plane dein Programm.')[locale]}</p>}</div>
 </div>;
}
export function TicketJourneyContext({locale,active}:{locale:Locale;active:string}){
 const selected=useTicketCategory(),category=ticketCategories.find(c=>c.id===selected);if(!category)return null;
 const destination=active==='programme'?link(locale,'my-festival'):active==='my-festival'?link(locale,'tickets')+'#seats':ticketProgrammeLink(locale,selected);
 const label=active==='programme'?l('Continue to My Festival','Continua a Il mio festival','Weiter zu Mein Festival')[locale]:active==='my-festival'?l('Continue to seat simulation','Continua alla simulazione dei posti','Weiter zur Sitzplatzsimulation')[locale]:nextLabel(selected,locale);
 return <div className="ticket-journey-context"><p>{l('Provisional ticket selection','Selezione biglietto provvisoria','Vorläufige Ticketauswahl')[locale]} · <strong>{category.label[locale]}</strong></p><a href={destination}>{label} →</a><a href={link(locale,'tickets')+'#ticket-categories'}>{l('Change category','Cambia categoria','Kategorie ändern')[locale]}</a></div>;
}
