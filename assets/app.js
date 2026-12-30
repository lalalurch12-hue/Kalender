'use strict';

const events = Array.isArray(window.SPORT_KALENDER_EVENTS) ? window.SPORT_KALENDER_EVENTS : [];
const meta = window.SPORT_KALENDER_META || { dataStand: '', quellen: [] };
const clubNames = { fbc: 'FBC München', asv: 'ASV München' };
const groupNames = { herren: 'Herren', damen: 'Damen', jugend: 'Jugend' };
const homeAwayNames = { heim: 'Heim', auswaerts: 'Auswärts', unbekannt: 'Nicht angegeben' };
const elements = {};

function parseDate(value) {
  return new Date(`${value}T12:00:00`);
}

function toIsoDate(value) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfMonth(value) {
  return new Date(value.getFullYear(), value.getMonth(), 1, 12);
}

function addMonths(value, amount) {
  return new Date(value.getFullYear(), value.getMonth() + amount, 1, 12);
}

function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
}

function formatDate(value, options = { day: '2-digit', month: '2-digit', year: 'numeric' }) {
  return new Intl.DateTimeFormat('de-DE', options).format(parseDate(value));
}

function compareEvents(first, second) {
  return first.date.localeCompare(second.date)
    || (first.time || '23:59').localeCompare(second.time || '23:59')
    || first.team.localeCompare(second.team)
    || first.id.localeCompare(second.id);
}

function getUpcomingEvents() {
  const today = getToday();
  return events.filter(item => parseDate(item.date) >= today).sort(compareEvents);
}

function escapeHtml(value) {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(value ?? '').replace(/[&<>"']/g, character => replacements[character]);
}

function escapeIcs(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function foldIcsLine(line) {
  const chunks = [];
  let remaining = line;
  while (remaining.length > 75) {
    chunks.push(remaining.slice(0, 75));
    remaining = ` ${remaining.slice(75)}`;
  }
  chunks.push(remaining);
  return chunks.join('\r\n');
}

function eventTitle(item) {
  if (item.homeTeam && item.awayTeam) {
    return `${item.homeTeam} – ${item.awayTeam}`;
  }
  return `${item.team} – ${item.competition}`;
}

function loadFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem('muenchner-sportkalender-favoriten') || '[]');
    return new Set(Array.isArray(stored) ? stored : []);
  } catch {
    return new Set();
  }
}

const upcomingEvents = getUpcomingEvents();
const sortedEvents = [...events].sort(compareEvents);
const initialEvent = upcomingEvents[0] || sortedEvents[0];
const state = {
  search: '',
  club: 'all',
  discipline: 'all',
  group: 'all',
  homeAway: 'all',
  favoritesOnly: false,
  view: 'list',
  favorites: loadFavorites(),
  calendarMonth: initialEvent ? startOfMonth(parseDate(initialEvent.date)) : startOfMonth(getToday()),
  selectedDate: initialEvent ? initialEvent.date : null
};

function saveFavorites() {
  try {
    localStorage.setItem('muenchner-sportkalender-favoriten', JSON.stringify([...state.favorites]));
  } catch {
    return;
  }
}

function getFilteredEvents() {
  const query = state.search.trim().toLocaleLowerCase('de');
  return events.filter(item => {
    if (state.club !== 'all' && item.club !== state.club) {
      return false;
    }
    if (state.discipline !== 'all' && item.discipline !== state.discipline) {
      return false;
    }
    if (state.group !== 'all' && item.group !== state.group) {
      return false;
    }
    if (state.homeAway !== 'all' && item.homeAway !== state.homeAway) {
      return false;
    }
    if (state.favoritesOnly && !state.favorites.has(item.id)) {
      return false;
    }
    if (query) {
      const haystack = [
        clubNames[item.club],
        item.team,
        item.competition,
        item.homeTeam,
        item.awayTeam,
        item.venue,
        item.note,
        item.discipline
      ].join(' ').toLocaleLowerCase('de');
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  }).sort(compareEvents);
}

function renderStats() {
  elements.statEvents.textContent = String(events.length);
  const nextEvent = getUpcomingEvents()[0];
  elements.statNext.textContent = nextEvent
    ? `${formatDate(nextEvent.date)} · ${clubNames[nextEvent.club]}`
    : 'Keine kommenden Termine';
  elements.dataStand.textContent = meta.dataStand
    ? `Datenstand: ${formatDate(meta.dataStand)} · ${events.length} Termine`
    : `${events.length} Termine`;
}

function renderSources() {
  elements.sourceList.innerHTML = (meta.quellen || []).map(source => `
    <li>
      <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">
        <span>${escapeHtml(source.name)}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </li>
  `).join('');
}

function renderEventCards(items) {
  return items.map(item => {
    const favorite = state.favorites.has(item.id);
    const timeLabel = item.time
      ? `${item.time}${item.endTime ? ` – ${item.endTime}` : ''} Uhr`
      : 'Uhrzeit siehe Notiz';
    const note = item.note
      ? item.homeAway === 'unbekannt'
        ? `<details class="event-note"><summary>Details aus dem Spielplan</summary><p>${escapeHtml(item.note)}</p></details>`
        : `<p class="event-note">${escapeHtml(item.note)}</p>`
      : '';
    const typeBadge = item.eventType === 'turnier' ? '<span class="badge badge-outline">Turnier</span>' : '';
    return `
      <article class="event-card" data-club="${escapeHtml(item.club)}" data-event-id="${escapeHtml(item.id)}">
        <div class="event-date-badge" aria-hidden="true">
          <strong>${parseDate(item.date).getDate()}</strong>
          <span>${formatDate(item.date, { month: 'short' }).replace('.', '')}</span>
        </div>
        <div class="event-main">
          <div class="event-badges">
            <span class="badge badge-${escapeHtml(item.club)}">${escapeHtml(clubNames[item.club])}</span>
            <span class="badge badge-outline">${escapeHtml(item.discipline)}</span>
            ${typeBadge}
          </div>
          <h3>${escapeHtml(eventTitle(item))}</h3>
          <p class="event-team">${escapeHtml(item.team)} · ${escapeHtml(groupNames[item.group])} · ${escapeHtml(item.competition)}</p>
          <div class="event-meta">
            <span>${escapeHtml(timeLabel)}</span>
            <span>${escapeHtml(item.venue)}</span>
            <span class="home-away">${escapeHtml(homeAwayNames[item.homeAway])}</span>
          </div>
          ${note}
          <div class="event-actions">
            <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener">Originalquelle <span aria-hidden="true">↗</span></a>
            <button class="favorite-button" type="button" data-favorite="${escapeHtml(item.id)}" aria-pressed="${favorite}">
              ${favorite ? '★ Favorit' : '☆ Favorit'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderEmptyState() {
  return `
    <div class="empty-state">
      <h3>Keine Termine gefunden</h3>
      <p>Für die aktuelle Auswahl gibt es keine Einträge. Passe die Filter an oder setze sie zurück.</p>
      <button class="button button-primary" type="button" data-reset>Filter zurücksetzen</button>
    </div>
  `;
}

function renderEventList(items) {
  if (!items.length) {
    elements.eventList.innerHTML = renderEmptyState();
    return;
  }
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.date)) {
      groups.set(item.date, []);
    }
    groups.get(item.date).push(item);
  }
  elements.eventList.innerHTML = [...groups.entries()].map(([day, dayEvents]) => `
    <section class="date-group">
      <div class="date-heading">
        <time datetime="${escapeHtml(day)}">${escapeHtml(formatDate(day, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }))}</time>
        <span>${dayEvents.length} ${dayEvents.length === 1 ? 'Termin' : 'Termine'}</span>
      </div>
      <div class="event-cards">${renderEventCards(dayEvents)}</div>
    </section>
  `).join('');
}

function renderCalendarDayEvents(eventsByDate) {
  if (!state.selectedDate) {
    elements.calendarDayEvents.innerHTML = '';
    return;
  }
  const dayEvents = eventsByDate.get(state.selectedDate) || [];
  const title = formatDate(state.selectedDate, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  elements.calendarDayEvents.innerHTML = `
    <h4>${escapeHtml(title)}</h4>
    ${dayEvents.length
      ? `<div class="event-cards">${renderEventCards(dayEvents)}</div>`
      : '<div class="empty-state"><h3>Keine Termine an diesem Tag</h3><p>Für diesen Tag sind keine Einträge nach den aktuellen Filtern vorhanden.</p></div>'}
  `;
}

function renderCalendar(items) {
  const year = state.calendarMonth.getFullYear();
  const month = state.calendarMonth.getMonth();
  elements.calendarTitle.textContent = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })
    .format(state.calendarMonth);
  const eventsByDate = new Map();
  for (const item of items) {
    if (!eventsByDate.has(item.date)) {
      eventsByDate.set(item.date, []);
    }
    eventsByDate.get(item.date).push(item);
  }
  const firstOfMonth = new Date(year, month, 1, 12);
  const offset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - offset, 12);
  const today = toIsoDate(getToday());
  let cells = '';
  for (let index = 0; index < 42; index += 1) {
    const day = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index, 12);
    const isoDay = toIsoDate(day);
    const dayEvents = eventsByDate.get(isoDay) || [];
    const classes = ['calendar-day'];
    if (day.getMonth() !== month) {
      classes.push('other-month');
    }
    if (isoDay === today) {
      classes.push('today');
    }
    if (isoDay === state.selectedDate) {
      classes.push('selected');
    }
    if (dayEvents.length) {
      classes.push('has-events');
    }
    const visibleEvents = dayEvents.slice(0, 2).map(item => `
      <span class="day-event" data-club="${escapeHtml(item.club)}">
        ${escapeHtml(`${item.time ? `${item.time} ` : ''}${clubNames[item.club]} · ${item.team}`)}
      </span>
    `).join('');
    const moreEvents = dayEvents.length > 2 ? `<span class="more-events">+${dayEvents.length - 2} weitere</span>` : '';
    const label = `${formatDate(isoDay, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}, ${dayEvents.length} Termine`;
    cells += `
      <button class="${classes.join(' ')}" type="button" data-date="${escapeHtml(isoDay)}" aria-label="${escapeHtml(label)}">
        <span class="day-number">${day.getDate()}</span>
        <span class="day-events">${visibleEvents}${moreEvents}</span>
      </button>
    `;
  }
  elements.calendarGrid.innerHTML = cells;
  renderCalendarDayEvents(eventsByDate);
}

function render() {
  const filteredEvents = getFilteredEvents();
  elements.resultCount.textContent = `${filteredEvents.length} von ${events.length} Terminen`;
  elements.viewList.classList.toggle('active', state.view === 'list');
  elements.viewCalendar.classList.toggle('active', state.view === 'calendar');
  elements.viewList.setAttribute('aria-pressed', String(state.view === 'list'));
  elements.viewCalendar.setAttribute('aria-pressed', String(state.view === 'calendar'));
  elements.eventList.hidden = state.view !== 'list';
  elements.calendarView.hidden = state.view !== 'calendar';
  if (state.view === 'list') {
    renderEventList(filteredEvents);
  } else {
    renderCalendar(filteredEvents);
  }
}

function resetFilters() {
  state.search = '';
  state.club = 'all';
  state.discipline = 'all';
  state.group = 'all';
  state.homeAway = 'all';
  state.favoritesOnly = false;
  elements.filterSearch.value = '';
  elements.filterClub.value = 'all';
  elements.filterDiscipline.value = 'all';
  elements.filterGroup.value = 'all';
  elements.filterHomeAway.value = 'all';
  elements.filterFavorites.checked = false;
  render();
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  saveFavorites();
  render();
}

function selectFirstEventInCalendarMonth() {
  const year = state.calendarMonth.getFullYear();
  const month = state.calendarMonth.getMonth();
  const firstEvent = getFilteredEvents().find(item => {
    const day = parseDate(item.date);
    return day.getFullYear() === year && day.getMonth() === month;
  });
  state.selectedDate = firstEvent ? firstEvent.date : null;
}

function icsDateTime(day, time) {
  return `${day.replaceAll('-', '')}T${time.replace(':', '')}00`;
}

function buildIcs(items) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Muenchner Sportkalender//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Münchner Sportkalender'
  ];
  for (const item of items) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${item.id}@muenchner-sportkalender.local`);
    lines.push(`DTSTAMP:${stamp}`);
    if (item.time) {
      lines.push(`DTSTART;TZID=Europe/Berlin:${icsDateTime(item.date, item.time)}`);
      if (item.endTime) {
        lines.push(`DTEND;TZID=Europe/Berlin:${icsDateTime(item.date, item.endTime)}`);
      }
    } else {
      lines.push(`DTSTART;VALUE=DATE:${item.date.replaceAll('-', '')}`);
    }
    lines.push(`SUMMARY:${escapeIcs(eventTitle(item))}`);
    lines.push(`LOCATION:${escapeIcs(item.venue)}`);
    const description = [item.team, item.competition, item.note, `Quelle: ${item.sourceName}`]
      .filter(Boolean)
      .join('\n');
    lines.push(`DESCRIPTION:${escapeIcs(description)}`);
    lines.push(`URL:${item.sourceUrl}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

function exportIcs() {
  const filteredEvents = getFilteredEvents();
  if (!filteredEvents.length) {
    window.alert('Keine Termine für den Export ausgewählt.');
    return;
  }
  const blob = new Blob([buildIcs(filteredEvents)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'muenchner-sportkalender.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function handleDocumentClick(clickEvent) {
  if (!(clickEvent.target instanceof Element)) {
    return;
  }
  const favoriteButton = clickEvent.target.closest('[data-favorite]');
  if (favoriteButton) {
    clickEvent.preventDefault();
    toggleFavorite(favoriteButton.dataset.favorite);
    return;
  }
  const resetButton = clickEvent.target.closest('[data-reset]');
  if (resetButton) {
    clickEvent.preventDefault();
    resetFilters();
  }
}

function init() {
  Object.assign(elements, {
    statEvents: document.getElementById('stat-events'),
    statNext: document.getElementById('stat-next'),
    dataStand: document.getElementById('data-stand'),
    sourceList: document.getElementById('source-list'),
    filterSearch: document.getElementById('filter-search'),
    filterClub: document.getElementById('filter-club'),
    filterDiscipline: document.getElementById('filter-discipline'),
    filterGroup: document.getElementById('filter-group'),
    filterHomeAway: document.getElementById('filter-home-away'),
    filterFavorites: document.getElementById('filter-favorites'),
    resetFilters: document.getElementById('reset-filters'),
    resultCount: document.getElementById('result-count'),
    viewList: document.getElementById('view-list'),
    viewCalendar: document.getElementById('view-calendar'),
    eventList: document.getElementById('event-list'),
    calendarView: document.getElementById('calendar-view'),
    calendarTitle: document.getElementById('calendar-title'),
    calendarGrid: document.getElementById('calendar-grid'),
    calendarDayEvents: document.getElementById('calendar-day-events'),
    calendarPrev: document.getElementById('calendar-prev'),
    calendarNext: document.getElementById('calendar-next'),
    exportIcs: document.getElementById('export-ics')
  });
  if (!elements.eventList || !elements.calendarGrid) {
    return;
  }
  renderStats();
  renderSources();
  elements.filterSearch.addEventListener('input', inputEvent => {
    state.search = inputEvent.target.value;
    render();
  });
  elements.filterClub.addEventListener('change', changeEvent => {
    state.club = changeEvent.target.value;
    render();
  });
  elements.filterDiscipline.addEventListener('change', changeEvent => {
    state.discipline = changeEvent.target.value;
    render();
  });
  elements.filterGroup.addEventListener('change', changeEvent => {
    state.group = changeEvent.target.value;
    render();
  });
  elements.filterHomeAway.addEventListener('change', changeEvent => {
    state.homeAway = changeEvent.target.value;
    render();
  });
  elements.filterFavorites.addEventListener('change', changeEvent => {
    state.favoritesOnly = changeEvent.target.checked;
    render();
  });
  elements.resetFilters.addEventListener('click', resetFilters);
  elements.viewList.addEventListener('click', () => {
    state.view = 'list';
    render();
  });
  elements.viewCalendar.addEventListener('click', () => {
    state.view = 'calendar';
    selectFirstEventInCalendarMonth();
    render();
  });
  elements.calendarPrev.addEventListener('click', () => {
    state.calendarMonth = addMonths(state.calendarMonth, -1);
    selectFirstEventInCalendarMonth();
    render();
  });
  elements.calendarNext.addEventListener('click', () => {
    state.calendarMonth = addMonths(state.calendarMonth, 1);
    selectFirstEventInCalendarMonth();
    render();
  });
  elements.calendarGrid.addEventListener('click', clickEvent => {
    const dayButton = clickEvent.target.closest('[data-date]');
    if (!dayButton) {
      return;
    }
    const selectedDay = parseDate(dayButton.dataset.date);
    if (selectedDay.getFullYear() !== state.calendarMonth.getFullYear()
      || selectedDay.getMonth() !== state.calendarMonth.getMonth()) {
      state.calendarMonth = startOfMonth(selectedDay);
    }
    state.selectedDate = dayButton.dataset.date;
    render();
  });
  elements.exportIcs.addEventListener('click', exportIcs);
  document.addEventListener('click', handleDocumentClick);
  render();
}

if (typeof document !== 'undefined') {
  init();
}
