'use strict';
const DATA=window.SPORT_DATA||{meta:{},events:[]};
const events=DATA.events||[];
const $=s=>document.querySelector(s);
const readFavorites=()=>{try{return new Set(JSON.parse(localStorage.getItem('msk-favs')||'[]'))}catch{return new Set()}};
const requestedClub=new URLSearchParams(location.search).get('club');
const state={search:'',club:['asv','fbc'].includes(requestedClub)?requestedClub:'all',team:'all',sport:'all',favoritesOnly:false,favorites:readFavorites()};
const fmtDate=(d,opts={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>new Intl.DateTimeFormat('de-DE',opts).format(new Date(d+'T12:00:00'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clubName=e=>e.club==='asv'?'ASV München':'FBC München';
const teamType=e=>e.group==='damen'?'Damen':'Herren';
const matchName=e=>e.homeTeam&&e.awayTeam?e.homeTeam+' – '+e.awayTeam:e.team+' – '+e.competition;
const time=e=>e.time?e.time:'Zeit offen';
const filtered=()=>events.filter(e=>{
 if(state.club!=='all'&&e.club!==state.club)return false;
 if(state.team!=='all'&&e.group!==state.team)return false;
 if(state.sport!=='all'&&e.sport!==state.sport)return false;
 if(state.favoritesOnly&&!state.favorites.has(e.id))return false;
 const q=state.search.toLocaleLowerCase('de').trim();
 return !q||[e.team,e.homeTeam,e.awayTeam,e.venue,e.competition,clubName(e)].join(' ').toLocaleLowerCase('de').includes(q);
}).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''));
function fixture(e){
 const fav=state.favorites.has(e.id);
 const date=new Date(e.date+'T12:00:00');
 return '<article class="fixture match-'+esc(e.club)+'">'+
 '<a class="fixture-open" data-open="'+esc(e.id)+'" href="#termine" aria-label="Details: '+esc(matchName(e))+'">'+
 '<span class="fixture-date">'+date.getDate()+'<small>'+date.toLocaleDateString('de-DE',{weekday:'short'})+'</small></span>'+
 '<span class="fixture-match"><span class="fixture-teams">'+esc(e.homeTeam||e.team)+' <span class="versus">gegen</span> '+esc(e.awayTeam||e.competition)+'</span>'+
 '<span class="fixture-meta"><span class="'+(e.club==='asv'?'club-asv':'club-fbc')+'">'+clubName(e)+'</span><span>'+esc(e.team)+'</span><span>'+esc(e.discipline)+'</span><span>'+(e.homeAway==='heim'?'Heim':e.homeAway==='auswaerts'?'Auswärts':'Turnier')+'</span></span></span>'+
 '<span class="fixture-time">'+esc(time(e))+'<small>'+esc(e.competition)+'</small></span></a>'+
 '<button class="fixture-fav" data-fav="'+esc(e.id)+'" aria-label="'+(fav?'Aus Merkliste entfernen':'Zur Merkliste hinzufügen')+'" aria-pressed="'+fav+'" type="button">'+(fav?'★':'☆')+'</button></article>';
}
function renderNextMatch(){
 const today=new Date();
 const todayKey=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 const upcoming=events.filter(e=>e.date>=todayKey).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''));
 const host=$('#next-match');
 if(!upcoming.length){host.innerHTML='<span class="next-placeholder">Keine weiteren Begegnungen angesetzt.</span>';return;}
 const nextDate=upcoming[0].date;
 const items=upcoming.filter(e=>e.date===nextDate).slice(0,2);
 const date=new Date(nextDate+'T12:00:00');
 const day=date.toLocaleDateString('de-DE',{day:'2-digit'});
 const month=date.toLocaleDateString('de-DE',{month:'short'}).replace('.','');
 host.innerHTML='<div class="next-match-list">'+items.map(e=>{
  const venue=e.homeAway==='heim'?'Heim':e.homeAway==='auswaerts'?'Auswärts':'Turnier';
  return '<a class="next-match-link" data-open="'+esc(e.id)+'" href="#termine">'+
   '<span class="next-date"><strong>'+day+'</strong>'+esc(month)+'</span>'+
   '<span class="next-match-info"><span class="next-opponents">'+esc(e.homeTeam||e.team)+' <span class="versus">–</span> '+esc(e.awayTeam||e.competition)+'</span>'+
   '<span class="next-meta">'+esc(e.time||'Zeit offen')+' · '+esc(e.team)+' · '+venue+'</span></span></a>';
 }).join('')+'</div>';
}
function render(){
 const list=filtered();
 $('#result-count').textContent=list.length+' / '+events.length+' Spiele';
 $('#event-count').textContent=String(events.length).padStart(2,'0');
 const hasFilters=Boolean(state.search||state.club!=='all'||state.team!=='all'||state.sport!=='all'||state.favoritesOnly);
 $('#clear-filters').disabled=!hasFilters;
 if(!list.length){$('#month-index').innerHTML='';$('#fixture-list').innerHTML='<div class="empty">Keine Begegnungen für diese Auswahl.</div>';return;}
 const months=new Map();list.forEach(e=>{const key=e.date.slice(0,7);if(!months.has(key))months.set(key,[]);months.get(key).push(e)});
 const monthEntries=[...months];
 $('#month-index').innerHTML=monthEntries.map(([key,items])=>{const [y,m]=key.split('-');const d=new Date(Number(y),Number(m)-1,1);return '<a href="#month-'+key+'">'+d.toLocaleDateString('de-DE',{month:'short'}).replace('.','')+' <small>'+items.length+'</small></a>'}).join('');
 $('#fixture-list').innerHTML=monthEntries.map(([key,items])=>{const [y,m]=key.split('-');const d=new Date(Number(y),Number(m)-1,1);return '<section class="month-group" id="month-'+key+'"><div class="month-label"><strong>'+d.toLocaleDateString('de-DE',{month:'long'})+'</strong><span>'+y+' · '+items.length+' Spiele</span></div><div>'+items.map(fixture).join('')+'</div></section>'}).join('');
}
function venueKnown(name){return Boolean(name)&&!/(nicht angegeben|noch unbekannt|adresse fehlt|unbekannt|^$)/i.test(name)}
function renderVenues(){
 const groups=new Map();
 events.forEach(e=>{
  const key=e.venue||'Spielort nicht angegeben';
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(e);
 });
 const entries=[...groups].sort((a,b)=>a[0].localeCompare(b[0],'de'));
 $('#venue-list').innerHTML=entries.map(([name,items])=>{
  const unknown=!venueKnown(name);
  const parts=name.split(',').map(part=>part.trim()).filter(Boolean);
  const title=unknown?name:(parts.shift()||name);
  const address=unknown?'Keine Ortsangabe in der Quelle':(parts.join(', ')||'Adresse nicht separat angegeben');
  const kinds=new Set(items.map(e=>e.homeAway));
  const usage=kinds.size>1?'Verschiedene Spielansetzungen':kinds.has('heim')?'Heimspielort':kinds.has('turnier')?'Turnierort':'Auswärtsspielort';
  const appearances=items.slice().sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''));
  const dateLinks=appearances.map(e=>{
   const date=fmtDate(e.date,{day:'2-digit',month:'short'});
   const label=date+' · '+e.team;
   return '<a class="venue-date" data-open="'+esc(e.id)+'" href="#termine" aria-label="Details: '+esc(matchName(e))+' am '+esc(fmtDate(e.date))+'"><time datetime="'+esc(e.date)+'">'+esc(date)+'</time><span>'+esc(e.team)+'</span></a>';
  }).join('');
  const map=unknown?'':'<a class="venue-link" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/search?query='+encodeURIComponent(name)+'">Karte ↗</a>';
  return '<article class="venue">'+
   '<div class="venue-main"><div class="venue-copy"><div class="venue-name">'+esc(title)+'</div><div class="venue-address">'+esc(address)+'</div></div></div>'+
   '<div class="venue-schedule"><div class="venue-count">'+items.length+' '+(items.length===1?'Termin':'Termine')+' <span>· '+usage+'</span></div><div class="venue-appearances">'+dateLinks+'</div></div>'+
   map+
  '</article>';
 }).join('');
}
function renderSources(){
 $('#source-list').innerHTML=(DATA.meta.quellen||[]).map(s=>'<li><a target="_blank" rel="noopener" href="'+esc(s.url)+'">'+esc(s.name)+' ↗</a></li>').join('');
 $('#source-date').textContent='Datenstand der zugrunde liegenden Spielpläne: '+fmtDate(DATA.meta.dataStand,{day:'numeric',month:'long',year:'numeric'})+'. Nicht alle Spielorte oder Anstoßzeiten sind in den Quellen vollständig angegeben.';
}
function openDetail(id){
 const e=events.find(x=>x.id===id);if(!e)return;
 const d=$('#match-dialog');
 const dateTime=e.time?'<time datetime="'+esc(e.date+'T'+e.time+':00')+'">'+esc(e.time)+' Uhr</time>':'<span>Zeit noch offen</span>';
 const direction=e.homeAway==='heim'?'Heimspiel':e.homeAway==='auswaerts'?'Auswärtsspiel':'Turnier / Spieltag';
 const home=e.homeTeam||e.team;
 const away=e.awayTeam||e.competition;
 const map=venueKnown(e.venue)?'<a href="https://www.openstreetmap.org/search?query='+encodeURIComponent(e.venue)+'" target="_blank" rel="noopener noreferrer">Spielort auf Karte ↗</a>':'';
 $('#dialog-content').innerHTML=
  '<div class="detail-kicker"><span class="'+(e.club==='asv'?'club-asv':'club-fbc')+'">'+esc(clubName(e))+'</span><span>'+esc(e.discipline)+'</span><span>'+esc(e.team)+'</span></div>'+
  '<div class="detail-date"><time datetime="'+esc(e.date)+'">'+esc(fmtDate(e.date))+'</time><span class="detail-date-time">'+dateTime+'</span><span class="detail-direction">'+direction+'</span></div>'+
  '<h2 id="dialog-title" class="detail-teams"><span class="detail-side"><small>Heim</small><strong>'+esc(home)+'</strong></span><em>gegen</em><span class="detail-side"><small>Auswärts</small><strong>'+esc(away)+'</strong></span></h2>'+
  '<div class="detail-grid">'+
   [['Wettbewerb',e.competition],['Mannschaft',e.team],['Spielort',e.venue||'Keine Ortsangabe in der Quelle']].map(([k,v])=>'<div class="detail-cell"><small>'+k+'</small><strong>'+esc(v||'Keine Angabe')+'</strong></div>').join('')+
  '</div>'+
  (e.note?'<p class="detail-note">'+esc(e.note)+'</p>':'')+
  '<div class="detail-actions">'+
   '<a href="'+esc(e.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Quelle: '+esc(e.sourceName||'Original-Spielplan')+' ↗</a>'+
   map+
   '<button type="button" id="detail-ics">Termin als ICS laden ↓</button>'+
  '</div>';
 d.showModal();
 $('#detail-ics').addEventListener('click',()=>downloadIcs([e],e.id+'.ics'));
}
function icsEscape(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
function utcStamp(date,time){const [y,m,d]=date.split('-').map(Number);const [h,mi]=time.split(':').map(Number);const local=new Date(y,m-1,d,h,mi);return new Date(local.getTime()-local.getTimezoneOffset()*60000).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')}
function buildIcs(items){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Muenchner Sportkalender//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Münchner Sportkalender','BEGIN:VTIMEZONE','TZID:Europe/Berlin','BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD','END:VTIMEZONE'];
 items.forEach(e=>{lines.push('BEGIN:VEVENT','UID:'+e.id+'@muenchner-sportkalender.de','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'));if(e.time){lines.push('DTSTART;TZID=Europe/Berlin:'+e.date.replaceAll('-','')+'T'+e.time.replace(':','')+'00');if(e.endTime)lines.push('DTEND;TZID=Europe/Berlin:'+e.date.replaceAll('-','')+'T'+e.endTime.replace(':','')+'00')}else lines.push('DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''));lines.push('SUMMARY:'+icsEscape(matchName(e)),'LOCATION:'+icsEscape(e.venue),'DESCRIPTION:'+icsEscape([e.team,e.competition,e.note,'Quelle: '+e.sourceName].filter(Boolean).join('\n')),'URL:'+e.sourceUrl,'END:VEVENT')});
 lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n';
}
function downloadIcs(items,name='muenchner-sportkalender.ics'){const blob=new Blob([buildIcs(items)],{type:'text/calendar;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function toggleFav(id){if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);try{localStorage.setItem('msk-favs',JSON.stringify([...state.favorites]))}catch{}render()}
document.addEventListener('click',e=>{
 const fav=e.target.closest('[data-fav]');if(fav){e.stopPropagation();toggleFav(fav.dataset.fav);return}
 const row=e.target.closest('[data-open]');if(row&&!e.target.closest('button')){e.preventDefault();openDetail(row.dataset.open)}
});
$('#dialog-close').addEventListener('click',()=>$('#match-dialog').close());
$('#match-dialog').addEventListener('click',e=>{if(e.target===$('#match-dialog'))$('#match-dialog').close()});
[['search','search'],['club','club'],['team','team'],['sport','sport']].forEach(([id,key])=>$('#'+id).addEventListener(id==='search'?'input':'change',e=>{state[key]=e.target.value;render()}));
$('#favorites-only').addEventListener('change',e=>{state.favoritesOnly=e.target.checked;render()});
$('#clear-filters').addEventListener('click',()=>{Object.assign(state,{search:'',club:'all',team:'all',sport:'all',favoritesOnly:false});$('#search').value='';$('#club').value='all';$('#team').value='all';$('#sport').value='all';$('#favorites-only').checked=false;render()});
const feed=new URL('calendar.ics',location.href).href;$('#feed-url').textContent=feed;$('#webcal-link').href=feed.replace(/^https?:/,'webcal:');
$('#copy-feed').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(feed);$('#copy-feed').textContent='Kopiert ✓'}catch{$('#copy-feed').textContent='Kopieren nicht möglich'}});
const dataDate=DATA.meta.dataStand?fmtDate(DATA.meta.dataStand,{day:'2-digit',month:'2-digit',year:'numeric'}):'';
$('#data-stand').textContent='Datenstand: '+dataDate;
const navLinks=[...document.querySelectorAll('.main-nav a[href^="#"]')];
function setActiveNav(id){
 navLinks.forEach(link=>{
  const active=link.getAttribute('href')==='#'+id;
  link.classList.toggle('active',active);
  if(active)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 });
}
navLinks.forEach(link=>link.addEventListener('click',()=>setActiveNav(link.getAttribute('href').slice(1))));
if('IntersectionObserver' in window){
 const sections=navLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
 const navObserver=new IntersectionObserver(entries=>{
  const visible=entries.filter(entry=>entry.isIntersecting)
   .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(visible)setActiveNav(visible.target.id);
 },{rootMargin:'-18% 0px -68% 0px',threshold:[0,.1,.25,.5]});
 sections.forEach(section=>navObserver.observe(section));
}

const themeButton=$('#theme-toggle');
const savedPalette=(()=>{try{return localStorage.getItem('msk-palette')}catch{return null}})();
function applyPalette(mode){
 const monochrome=mode==='mono';
 if(monochrome)document.documentElement.dataset.palette='mono';
 else delete document.documentElement.dataset.palette;
 if(themeButton){
  themeButton.textContent=monochrome?'bunt statt braun':'schwarz-weiß';
  themeButton.setAttribute('aria-pressed',String(monochrome));
  themeButton.setAttribute('aria-label',monochrome?'Zur bunten Ansicht wechseln':'Zur Schwarz-Weiß-Ansicht wechseln');
 }
}
applyPalette(savedPalette==='mono'?'mono':'color');
if(themeButton)themeButton.addEventListener('click',()=>{
 const next=document.documentElement.dataset.palette==='mono'?'color':'mono';
 applyPalette(next);
 try{localStorage.setItem('msk-palette',next)}catch{}
});
const sideDate=$('#side-data-date');
if(sideDate&&DATA.meta.dataStand)sideDate.textContent=fmtDate(DATA.meta.dataStand,{day:'2-digit',month:'2-digit',year:'numeric'});

render();renderNextMatch();renderVenues();renderSources();
const requestedEvent=new URLSearchParams(location.search).get('event');
if(requestedEvent)openDetail(requestedEvent);
