'use strict';
(() => {
  const data = window.SPORT_DATA || {events:[],meta:{}};
  const events = (data.events || []).filter(event => event && event.date);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const clubName = event => event.club === 'asv' ? 'ASV München' : 'FBC München';
  const dateInfo = value => {
    const date = new Date(value + 'T12:00:00');
    return {
      day: new Intl.DateTimeFormat('de-DE',{day:'2-digit'}).format(date),
      month: new Intl.DateTimeFormat('de-DE',{month:'long'}).format(date),
      monthShort: new Intl.DateTimeFormat('de-DE',{month:'short'}).format(date).replace('.',''),
      weekday: new Intl.DateTimeFormat('de-DE',{weekday:'long'}).format(date),
      weekdayShort: new Intl.DateTimeFormat('de-DE',{weekday:'short'}).format(date).replace('.',''),
      year: date.getFullYear()
    };
  };
  const timeLabel = event => event.time || 'Zeit offen';
  const locationLabel = event => event.homeAway === 'heim' ? 'Heim' : event.homeAway === 'auswaerts' ? 'Auswärts' : 'Turnier';
  const matchTitle = event => [event.homeTeam || event.team || clubName(event),event.awayTeam || event.competition].filter(Boolean).join(' – ');
  const knownVenue = name => Boolean(name) && !/(nicht angegeben|noch unbekannt|adresse fehlt|unbekannt|^$)/i.test(name);
  const today = new Date();
  const todayKey = [today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  const upcoming = events.filter(event => event.date >= todayKey)
    .sort((a,b) => a.date.localeCompare(b.date) || String(a.time || '').localeCompare(String(b.time || '')));
  const groups = new Map();
  upcoming.forEach(event => {
    if (!groups.has(event.date)) groups.set(event.date,[]);
    groups.get(event.date).push(event);
  });
  const dateGroups = [...groups.entries()];
  const count = document.getElementById('home-event-count');
  if (count) count.textContent = String(events.length).padStart(2,'0');

  const feature = document.getElementById('home-feature');
  const featureCount = document.getElementById('next-matchday-count');
  if (feature) {
    if (!dateGroups.length) {
      feature.innerHTML = '<p class="loading-note">Aktuell sind keine kommenden Begegnungen eingetragen.</p>';
      if (featureCount) featureCount.textContent = '0 Spiele';
    } else {
      const [date, dayEvents] = dateGroups[0];
      const info = dateInfo(date);
      if (featureCount) featureCount.textContent = dayEvents.length + (dayEvents.length === 1 ? ' Spiel' : ' Spiele');
      feature.innerHTML =
        '<div class="feature-date-line"><strong>' + esc(info.day) + '</strong><span><b>' + esc(info.month) + '</b><small>' + esc(info.weekday) + ' · ' + info.year + '</small></span></div>' +
        '<div class="feature-games">' + dayEvents.map(event =>
          '<a class="feature-game" href="spielplan.html?event=' + encodeURIComponent(event.id) + '">' +
            '<span class="club-tag club-' + esc(event.club) + '">' + (event.club === 'asv' ? 'ASV' : 'FBC') + '</span>' +
            '<span class="feature-game-main"><strong>' + esc(matchTitle(event)) + '</strong><small>' + esc(event.team || '') + ' · ' + esc(event.competition || event.discipline || '') + '</small></span>' +
            '<span class="feature-game-time">' + esc(timeLabel(event)) + ' ↗</span>' +
          '</a>'
        ).join('') + '</div>';
    }
  }

  const calendar = document.getElementById('home-calendar');
  if (calendar) {
    const followingDays = dateGroups.slice(1,7);
    if (!followingDays.length) {
      calendar.innerHTML = '<p class="loading-note">Weitere Spieltage werden ergänzt, sobald sie veröffentlicht sind.</p>';
    } else {
      calendar.innerHTML = followingDays.map(([date,dayEvents]) => {
        const info = dateInfo(date);
        return '<section class="calendar-day">' +
          '<div class="calendar-date"><strong>' + esc(info.day) + '</strong><span>' + esc(info.monthShort) + '<small>' + esc(info.weekdayShort) + '</small></span></div>' +
          '<div class="calendar-day-games">' + dayEvents.map(event =>
            '<a class="calendar-game" href="spielplan.html?event=' + encodeURIComponent(event.id) + '">' +
              '<span class="club-tag club-' + esc(event.club) + '">' + (event.club === 'asv' ? 'ASV' : 'FBC') + '</span>' +
              '<span class="calendar-game-title"><strong>' + esc(matchTitle(event)) + '</strong><small>' + esc(event.team || '') + ' · ' + esc(event.discipline || event.sport || '') + ' · ' + esc(event.competition || '') + '</small></span>' +
              '<span class="calendar-game-time">' + esc(timeLabel(event)) + '</span>' +
              '<span class="calendar-game-place">' + esc(locationLabel(event)) + '</span>' +
              '<span class="calendar-game-arrow">↗</span>' +
            '</a>'
          ).join('') + '</div>' +
        '</section>';
      }).join('');
    }
  }

  const venueHost = document.getElementById('home-venues');
  if (venueHost) {
    const venueGroups = new Map();
    events.filter(event => event.homeAway === 'heim' && knownVenue(event.venue)).forEach(event => {
      const name = event.venue.split(',')[0].trim();
      if (!venueGroups.has(name)) venueGroups.set(name,{name,count:0,clubs:new Set(),address:event.venue});
      const item = venueGroups.get(name);
      item.count++;
      item.clubs.add(event.club);
      if (event.venue.length > item.address.length) item.address = event.venue;
    });
    const venues = [...venueGroups.values()].sort((a,b) => b.count-a.count).slice(0,4);
    venueHost.innerHTML = venues.map((venue,index) =>
      '<a class="home-venue" href="https://www.openstreetmap.org/search?query=' + encodeURIComponent(venue.address) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="venue-index">0' + (index+1) + '</span><strong>' + esc(venue.name) + '</strong>' +
        '<span class="venue-meta">' + venue.count + ' Heim-' + (venue.count === 1 ? 'Termin' : 'termine') + '</span><span class="venue-arrow">↗</span>' +
      '</a>'
    ).join('') || '<p class="loading-note">Derzeit sind noch keine bestätigten Heimspielorte hinterlegt.</p>';
  }

  const sourceHost = document.getElementById('home-sources');
  const sources = (data.meta && data.meta.quellen) || [];
  if (sourceHost && sources.length) {
    sourceHost.innerHTML = '<span>SPIELPLÄNE UND LIGADIENSTE</span>' +
      sources.slice(0,4).map(source => '<a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.name) + ' ↗</a>').join('') +
      '<a href="spielplan.html#info">Alle Quellen und Datenstand ↗</a>';
  }
})();
