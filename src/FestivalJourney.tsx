import { Users, Armchair, Sparkles, QrCode, Share2, ArrowUpRight } from "lucide-react";
import artisticArtwork from "../public/assets/artqr-v861/manifest.json";
import { useEffect, useRef, useState } from "react";
import { l, categories, type FestivalEvent, type Locale } from "./content";
import { link } from "./routes";
import { useSavedEvents, SaveEvent } from "./planner-saved";
import { ReviewPhoto } from "./ReviewPhoto";
import { EditorialHeadline } from "./EditorialRec";
import snapshot from "../editorial/v83.snapshot.json";
import artwork from "../public/assets/artqr-v86/manifest.json";

const c = {
  programme:l("Programme", "Programma", "Programm"), my:l("My Festival", "Il mio festival", "Mein Festival"),
  seats:l("Seats", "Posti", "Sitzplätze"), tickets:l("Tickets", "Biglietti", "Tickets"),
  build:l("Build your festival", "Crea il tuo festival", "Plane dein Festival"),
  details:l("Event details", "Dettagli dell’evento", "Veranstaltungsdetails"),
  pending:l("Proposed · time and venue to be confirmed", "Proposta · orario e sede da confermare", "Vorschlag · Zeit und Ort folgen"),
  saved:l("Saved events", "Eventi salvati", "Gespeicherte Termine"),
  preview:l("Preview · not valid for admission", "Anteprima · non valido per l’ingresso", "Vorschau · nicht zum Einlass gültig"),
};
export function JourneyNav({locale,active}:{locale:Locale;active:string}) {
  useEffect(() => {
    let mounted = true;
    // The existing display fonts can change the intro height after native fragment navigation.
    void document.fonts.ready.then(() => {
      if (mounted && /^(#seats|#ticket-options|#festival-pass|#invite-friends|#support-cinema|#artqr-(01|07|09))$/.test(location.hash))
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
    return () => { mounted = false; };
  }, []);
  const steps=[['programme',c.programme,link(locale,'programme')],['my-festival',c.my,link(locale,'my-festival')],['seats',c.seats,link(locale,'tickets')+'#seats'],['tickets',c.tickets,link(locale,'tickets')+'#ticket-options'],['artqr',l('ARTQR','ARTQR','ARTQR'),link(locale,'tickets')+'#festival-pass']] as const;
  return <nav className="festival-journey" aria-label={l('Your festival journey','Il percorso del tuo festival','Dein Festivalweg')[locale]}>{steps.map(([id,label,href],i)=><a key={id} href={href} aria-current={active===id?'step':undefined}><small>0{i+1}</small>{label[locale]}<span aria-hidden="true">→</span></a>)}</nav>;
}
function activity(event:FestivalEvent) {
  if(event.id==='masterclasses') return l('Masterclass','Masterclass','Masterclass');
  if(event.id==='afterparty') return l('Afterparty','Afterparty','Afterparty');
  if(event.category==='industry') return l('Networking','Networking','Networking');
  if(event.category==='talks'||event.category==='press') return l('Talk','Incontro','Gespräch');
  if(event.category==='workshops') return l('Workshop','Laboratorio','Workshop');
  if(event.category==='screenings') return l('Screening','Proiezione','Vorführung');
  return categories[event.category];
}
export function ProgrammeActivityCards({events,locale}:{events:FestivalEvent[];locale:Locale}) {
  return <div className="week-activity-cards">{events.map(event=><article className="week-activity-card" key={event.id}>
    <div className="week-activity-photo"><ReviewPhoto photo={event.category==='screenings'?'screening':event.category==='talks'||event.id==='masterclasses'?'speaker':'encounter'} locale={locale}/><span className="activity-context">{l('2026 archive · atmosphere','Archivio 2026 · atmosfera','Archiv 2026 · Atmosphäre')[locale]}</span></div>
    <div className="week-activity-info"><span className="activity-category">{activity(event)[locale]}</span><h3>{event.title[locale]}</h3><p className="activity-pending">{c.pending[locale]}</p>{event.description&&<p>{event.description[locale]}</p>}
    <div className="activity-actions"><a href={link(locale,'programme',event.id)}>{c.details[locale]} →</a><SaveEvent event={event} locale={locale}/></div></div>
  </article>)}</div>;
}
export function SavedJourneySelection({locale}:{locale:Locale}) {
  const saved=useSavedEvents();
  const events=snapshot.festival.events.filter(e=>saved.has(`${e.edition}/${e.id}`));
  return <div className="journey-saved"><p>{c.saved[locale]} · {events.length}</p>{events.length>0&&<ul>{events.map(e=><li key={e.id}>{e.title[locale]}</li>)}</ul>}<a href={link(locale,'my-festival')}>{c.my[locale]} →</a></div>;
}
// Availability and near-friends metric retained from the approved Seats & Bookings V0.2 study.
const occupied=new Set([1,2,7,10,16,17,28,39,48,49,61,72]),friends=new Set([23,24,33]);
const available=(s:number)=>Number.isInteger(s)&&s>=0&&s<80&&!occupied.has(s)&&!friends.has(s);
const seatLabel=(s:number)=>String.fromCharCode(65+Math.floor(s/10))+(s%10+1);
const seatKey='isfd-seat-simulation-v86';
export function SeatExperience({locale}:{locale:Locale}) {
  const [selected,setSelected]=useState<number[]>([]),[mode,setMode]=useState('single'),[group,setGroup]=useState(3),[message,setMessage]=useState('');
  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(seatKey)||'[]');if(Array.isArray(saved))setSelected([...new Set<number>(saved.filter(available))]);}catch{}},[]);
  function choose(next:number[]) {setSelected(next);try{localStorage.setItem(seatKey,JSON.stringify(next));}catch{}}
  const count=mode==='single'?1:mode==='couple'?2:group;
  function findSeats(near=false) {
    const distance=(a:number,b:number)=>Math.abs(Math.floor(a/10)-Math.floor(b/10))+Math.abs(a%10-b%10)+((a%10<5)!==(b%10<5)?0.25:0);
    if(near){const candidates=Array.from({length:80},(_,s)=>s).filter(available).sort((a,b)=>Math.min(...[...friends].map(f=>distance(a,f)))-Math.min(...[...friends].map(f=>distance(b,f)))||a-b);choose(candidates.slice(0,count));setMessage(l('Nearest available demo seats selected.','Selezionati i posti demo disponibili più vicini.','Nächste verfügbare Demo-Plätze ausgewählt.')[locale]);return;}
    const first=Array.from({length:80},(_,s)=>s).find(s=>s%10+count<=10&&Math.floor((s%10)/5)===Math.floor((s%10+count-1)/5)&&Array.from({length:count},(_,i)=>s+i).every(available));
    if(first===undefined){setMessage(l('No adjacent block is available for this group. Try a smaller group or select seats individually.','Nessun blocco adiacente disponibile per il gruppo. Prova un gruppo più piccolo o scegli i posti singolarmente.','Kein zusammenhängender Block verfügbar. Kleinere Gruppe oder Plätze einzeln wählen.')[locale]);return;}
    choose(Array.from({length:count},(_,i)=>first+i));setMessage(l('Adjacent demo seats selected.','Selezionati posti demo adiacenti.','Benachbarte Demo-Plätze ausgewählt.')[locale]);
  }
  return <section className="journey-panel seat-experience" id="seats"><EditorialHeadline>{l('Seats together','Posti insieme','Zusammen sitzen')[locale]}</EditorialHeadline>
    <p>{l('Availability simulation · no reservation or payment. The same demonstration seating plan is used for your saved programme; actual sessions and venues are not assigned.','Simulazione della disponibilità · nessuna prenotazione o pagamento. La pianta dimostrativa accompagna il programma salvato; sessioni e sedi reali non sono assegnate.','Verfügbarkeitssimulation · keine Reservierung oder Zahlung. Dieser Demo-Saal begleitet dein Programm; echte Termine und Orte sind nicht zugewiesen.')[locale]}</p>
    <div className="seat-layout"><div><div className="seat-screen">{l('Screen','Schermo','Leinwand')[locale]}</div><div className="journey-seat-map" role="group" aria-label={c.seats[locale]}>{Array.from({length:8},(_,row)=><div className="journey-seat-row" key={row}><span>{String.fromCharCode(65+row)}</span>{Array.from({length:10},(_,col)=>{const s=row*10+col;const state=selected.includes(s)?'selected':friends.has(s)?'friend':occupied.has(s)?'occupied':'available';return <button key={s} type="button" className={'journey-seat '+state} data-seat={s} aria-label={`${seatLabel(s)} · ${l(state==='selected'?'Selected':state==='friend'?'Demo friend':state==='occupied'?'Unavailable':'Available',state==='selected'?'Selezionato':state==='friend'?'Amico demo':state==='occupied'?'Non disponibile':'Disponibile',state==='selected'?'Ausgewählt':state==='friend'?'Demo-Freund':state==='occupied'?'Nicht verfügbar':'Verfügbar')[locale]}`} aria-pressed={selected.includes(s)} disabled={!available(s)} onClick={()=>{choose(selected.includes(s)?selected.filter(x=>x!==s):[...selected,s]);setMessage('');}}><span aria-hidden="true"/></button>;})}</div>)}</div>
    <p className="seat-legend">{l('Red outline: demo friends · lit REC: your selection · dim: unavailable','Bordo rosso: amici demo · REC acceso: selezione · attenuato: non disponibile','Roter Rand: Demo-Freunde · REC leuchtet: Auswahl · gedimmt: nicht verfügbar')[locale]}</p></div>
    <div className="seat-controls"><div className="seat-modes" role="group" aria-label={l('Seating mode','Modalità posti','Sitzmodus')[locale]}>{[['single',l('Single','Singolo','Einzeln')],['couple',l('Couple','Coppia','Paar')],['group',l('Group','Gruppo','Gruppe')]].map(([id,label])=><button type="button" key={id as string} aria-pressed={mode===id} onClick={()=>setMode(id as string)}>{(label as ReturnType<typeof l>)[locale]}</button>)}</div>
    {mode==='group'&&<label>{l('Group size','Persone nel gruppo','Gruppengröße')[locale]}<select value={group} onChange={e=>setGroup(+e.target.value)}>{[3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>}
    <button className="v3-cta" type="button" onClick={()=>findSeats()}>{l('Find seats','Trova posti','Plätze finden')[locale]}</button><button type="button" className="v3-cta" onClick={()=>findSeats(true)}>{l('Find Seats Near Friends','Trova posti vicino agli amici','Plätze bei Freunden finden')[locale]}</button>
    <p className="seat-selection" aria-live="polite">{selected.length?selected.map(seatLabel).join(' · '):l('Choose your seats','Scegli i tuoi posti','Wähle deine Plätze')[locale]}</p><p role="status">{message}</p>
    {selected.length>0&&<><button type="button" onClick={()=>choose([])}>{l('Clear seats','Cancella posti','Plätze löschen')[locale]}</button><a className="editorial-link" href="#ticket-options">{c.tickets[locale]} →</a></>}
    </div></div></section>;
}
const editions=[
 {id:'01',name:'REC MORE',family:l('Statement Edition','Edizione Statement','Statement Edition'),tone:'ember'},
 {id:'07',name:'Connected Stories',family:l('Chromatic Edition','Edizione cromatica','Chromatische Edition'),tone:'lagoon'},
 {id:'09',name:'Silver Lining',family:l('Limited Day Pass','Pass giornaliero · edizione limitata','Limitierter Tagespass'),tone:'silver'},
 {id:'11',name:'SEED',family:l('Knowledge Edition','Edizione Knowledge','Wissensedition'),tone:'seed'},
];
export function ArtqrPass({locale}:{locale:Locale}) {
  const [edition,setEdition]=useState('01');const [drawMessage,setDrawMessage]=useState('');const bag=useRef<string[]>([]);
  useEffect(()=>{let chosen='01';try{const saved=localStorage.getItem('isfd-artqr-edition-v86');if(editions.some(e=>e.id===saved))chosen=saved!;}catch{}const match=/^#artqr-(01|07|09)$/.exec(location.hash);if(match)chosen=match[1];select(chosen);},[]);
  function select(id:string){setEdition(id);try{localStorage.setItem('isfd-artqr-edition-v86',id);}catch{}}
  // Original Collection V02 draw: shuffled bag, without repeats in each local cycle.
  function draw(){if(!bag.current.length){bag.current=editions.map(e=>e.id);for(let i=bag.current.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag.current[i],bag.current[j]]=[bag.current[j],bag.current[i]];}}const id=bag.current.pop()!;select(id);setDrawMessage(editions.find(e=>e.id===id)!.name+' · '+l('remaining in this cycle','rimanenti nel ciclo','in diesem Zyklus übrig')[locale]+': '+bag.current.length);}
  const chosen=editions.find(e=>e.id===edition)!;
  return <section id="festival-pass" className="artqr-pass"><EditorialHeadline>ARTQR Festival Pass</EditorialHeadline><p className="v3-lede">{l('Your festival, your edition','Il tuo festival, la tua edizione','Dein Festival, deine Edition')[locale]}</p>
    <p>{l('Choose a collectible artwork or discover one at random. Artwork choice never changes ticket price or entitlement. These public discovery editions are separate from private admission credentials.','Scegli un’opera da collezione o scoprine una a caso. La scelta non modifica prezzo o diritti del biglietto. Queste edizioni pubbliche sono separate dalle credenziali private d’ingresso.','Wähle oder entdecke ein Sammlermotiv. Die Wahl ändert weder Preis noch Ticketrechte. Öffentliche Motive bleiben von privaten Einlassnachweisen getrennt.')[locale]}</p>
    <div className="artqr-toolbar"><button type="button" className="v3-cta" onClick={draw}>{l('Discover an edition','Scopri un’edizione','Edition entdecken')[locale]}</button><p aria-live="polite">{drawMessage||chosen.name}</p></div>
    <fieldset className="artqr-collection"><legend>{l('Choose your artwork edition','Scegli la tua edizione','Wähle deine Edition')[locale]}</legend>{editions.map(e=>{const record=artwork.editions.find(r=>r.id===e.id)!;const artistic=artisticArtwork.editions.find(r=>r.id===e.id)!;return <article className={'artqr-edition '+e.tone} key={e.id} id={'artqr-'+e.id} data-selected={edition===e.id}><div className="pass-top"><span>ISFD / BERLIN 2027</span><span>{l('Specimen','Esemplare','Muster')[locale]} {e.id}</span></div><label><input type="radio" name="artqr-edition" value={e.id} checked={edition===e.id} onChange={()=>select(e.id)}/><span>{e.family[locale]}</span></label><img className="artqr-matrix" src={artistic.asset} width={280} height={280} alt={e.name+' · '+l('Scannable collectible artwork','Opera da collezione scansionabile','Scannbares Sammlermotiv')[locale]}/><h3>{e.name}</h3><p className="pass-warning">{c.preview[locale]}</p><details><summary>{l('Encoded content','Contenuto codificato','Kodierter Inhalt')[locale]}</summary>{record.payload.startsWith('https:')?<a className="artqr-payload" href={record.payload}>{record.payload}</a>:<p className="artqr-payload">{record.payload}</p>}</details><a href={artistic.asset} download>{l('Save artistic SVG','Salva SVG artistico','Künstlerisches SVG speichern')[locale]} ↓</a><details className="artqr-fallback"><summary>{l('Reliable original edition','Edizione originale affidabile','Bewährte Originaledition')[locale]}</summary><img src={record.asset} width={280} height={280} loading="lazy" alt={e.name+' · '+l('Original QR fallback','QR originale alternativo','Original-QR als Alternative')[locale]}/><a href={record.asset} download>{l('Save original SVG','Salva SVG originale','Original-SVG speichern')[locale]} ↓</a></details></article>;})}</fieldset>
    <p>{l('Public demo destinations for REC MORE, Connected Stories and Silver Lining. SEED contains a short offline statement. No ticket, reward or payment is issued. Physical print and phone-camera approval remain pending.','Destinazioni demo pubbliche per REC MORE, Connected Stories e Silver Lining. SEED contiene un breve messaggio offline. Nessun biglietto, premio o pagamento viene emesso. La verifica di stampa e fotocamera resta da approvare.','Öffentliche Demo-Ziele für REC MORE, Connected Stories und Silver Lining. SEED enthält einen kurzen Offline-Text. Keine Tickets, Prämien oder Zahlungen. Druck- und Kamerafreigabe stehen aus.')[locale]}</p>
  </section>;
}
export function InviteFriends({locale}:{locale:Locale}) {
  const [share,setShare]=useState(''),[status,setStatus]=useState(''),[copyFailed,setCopyFailed]=useState(false);
  useEffect(()=>{setShare(new URL(link(locale,'tickets')+'?shared=festival#invite-friends',location.origin).href);},[locale]);
  async function copy(){try{await navigator.clipboard.writeText(share);setStatus(l('Link copied · ready to share','Link copiato · pronto da condividere','Link kopiert · bereit zum Teilen')[locale]);setCopyFailed(false);}catch{setCopyFailed(true);setStatus(l('Select and copy the preview link.','Seleziona e copia il link di anteprima.','Vorschaulink auswählen und kopieren.')[locale]);}}
  const cards=[
    {Icon:Users,title:l('Bring your people','Porta i tuoi amici','Bring deine Leute mit'),body:l('Group offers and invitations','Proposte per gruppi e inviti','Gruppenangebote und Einladungen'),action:l('View ticket preview','Anteprima biglietti','Ticketvorschau ansehen'),href:link(locale,'tickets')+'#ticket-options'},
    {Icon:Armchair,title:l('Sit together','Sedete insieme','Zusammen sitzen'),body:l('Find your place, close to friends','Trova il tuo posto, vicino agli amici','Finde deinen Platz bei Freunden'),action:l('Explore seats','Esplora i posti','Sitzplätze entdecken'),href:link(locale,'tickets')+'#seats'},
    {Icon:Sparkles,title:l('Beyond the ticket','Oltre il biglietto','Mehr als ein Ticket'),body:l('Special invitations and partner experiences','Inviti speciali ed esperienze con i partner','Besondere Einladungen und Partnererlebnisse'),action:l('Explore the festival','Esplora il festival','Festival entdecken'),href:link(locale)+'#beyond-cinema'},
    {Icon:QrCode,title:l('Collect the festival','Colleziona il festival','Sammle das Festival'),body:l('ARTQR and collectible passes','ARTQR e pass da collezione','ARTQR und Sammlerpässe'),action:l('Discover your edition','Scopri la tua edizione','Entdecke deine Edition'),href:link(locale,'tickets')+'#festival-pass'},
  ];
  return <section id="invite-friends" className="journey-panel invite-friends invite-editorial">
    <div className="invite-editorial-intro"><div><EditorialHeadline>{l('See cinema together','Il cinema, insieme','Zusammen ins Kino')[locale]}</EditorialHeadline><p className="invite-introduction">{l('Good films. Good company. New encounters. Make the festival your own and bring someone along.','Bei film. Buona compagnia. Nuovi incontri. Vivi il festival a modo tuo e porta qualcuno con te.','Gute Filme. Gute Gesellschaft. Neue Begegnungen. Mach das Festival zu deinem und bring jemanden mit.')[locale]}</p><span className="invite-kicker">{l('INVITE FRIENDS','INVITA GLI AMICI','FREUNDE EINLADEN')[locale]}</span></div>
    <div className="invite-archive-photo"><ReviewPhoto photo="screening" locale={locale}/><span>{l('Together at ISFD · 2026 archive','Insieme a ISFD · archivio 2026','Zusammen bei ISFD · Archiv 2026')[locale]}</span></div></div>
    <div className="invite-cards">{cards.map(({Icon,title,body,action,href})=><a href={href} className="invite-card" key={title.en}><Icon size={25} aria-hidden="true"/><h3>{title[locale]}</h3><p>{body[locale]}</p><span>{action[locale]}<ArrowUpRight size={17} aria-hidden="true"/></span></a>)}</div>
    <div className="invite-footer"><p className="invite-offer-note">{l('Group offers, special invitations and partner benefits are proposed, subject to approval and published terms. Sitting together depends on availability.','Proposte per gruppi, inviti speciali e vantaggi dei partner sono soggetti ad approvazione e alla pubblicazione dei termini. I posti vicini dipendono dalla disponibilità.','Gruppenangebote, besondere Einladungen und Partnervorteile sind geplant, vorbehaltlich Freigabe und veröffentlichter Bedingungen. Gemeinsame Plätze hängen von der Verfügbarkeit ab.')[locale]}</p>
    <div className="share-preview share-compact"><button type="button" className="v3-cta" onClick={()=>void copy()}><Share2 size={17} aria-hidden="true"/>{l('Share the festival','Condividi il festival','Festival teilen')[locale]}</button><details className="share-link-details" open={copyFailed||undefined}><summary>{l('Preview link','Anteprima link','Vorschaulink')[locale]}</summary><label>{l('Festival preview link','Link di anteprima del festival','Link zur Festivalvorschau')[locale]}<input readOnly value={share} onFocus={e=>e.currentTarget.select()}/></label>{share&&<a href={share}>{l('Open preview','Apri anteprima','Vorschau öffnen')[locale]} →</a>}</details></div><p className="share-status" role="status">{status}</p></div>
  </section>;
}
export function SupportCulture({locale}:{locale:Locale}) {
 return <section className="journey-panel support-culture" id="support-cinema"><div><EditorialHeadline>{l('SUPPORT INDEPENDENT CINEMA CULTURE','SOSTIENI IL CINEMA INDIPENDENTE','UNABHÄNGIGE FILMKULTUR UNTERSTÜTZEN')[locale]}</EditorialHeadline><p>{l('Help Raw Drivers create more opportunities for independent filmmakers and emerging talent.','Contribuisci con Raw Drivers a creare nuove opportunità per il cinema indipendente e i talenti emergenti.','Hilf Raw Drivers, mehr Möglichkeiten für unabhängige Filmschaffende und neue Talente zu schaffen.')[locale]}</p><p>{l('A separate contribution, independent of ticket purchase.','Un contributo separato, indipendente dall’acquisto del biglietto.','Ein eigenständiger Beitrag, unabhängig vom Ticketkauf.')[locale]}</p><p className="support-status">{l('Stripe contributions · coming soon','Contributi tramite Stripe · prossimamente','Beiträge über Stripe · demnächst')[locale]}</p><p>{l('The approved payment link will appear here when available.','Il link di pagamento approvato sarà disponibile qui.','Der freigegebene Zahlungslink wird hier erscheinen.')[locale]}</p></div><figure><img src="/assets/artqr-v861/ARTQR_support_ART.svg" width={360} height={360} alt={l('Support Cinema · chromatic festival discovery code','Support Cinema · codice cromatico per scoprire il festival','Support Cinema · chromatischer Festival-Entdeckungscode')[locale]}/><figcaption>{l('Festival discovery · no payment QR','Scopri il festival · nessun QR di pagamento','Festival entdecken · kein Zahlungs-QR')[locale]}</figcaption></figure></section>;
}
