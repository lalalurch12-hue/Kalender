'use strict';
(() => {
  const data = window.SPORT_DATA || {events:[]};
  const events = (data.events || []).filter(e => e && e.date);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clubName = e => e.club === 'asv' ? 'ASV München' : 'FBC München';
  const dateParts = dateString => {
    const date = new Date(dateString + 'T12:00:00');
    return {
      day: new Intl.DateTimeFormat('de-DE',{day:'2-digit'}).format(date),
      month: new Intl.DateTimeFormat('de-DE',{month:'long'}).format(date),
      weekday: new Intl.DateTimeFormat('de-DE',{weekday:'long'}).format(date),
      shortMonth: new Intl.DateTimeFormat('de-DE',{month:'short'}).format(date).replace('.','')
    };
  };
  const eventTitle = e => [e.homeTeam || e.team || clubName(e), e.awayTeam || e.competition].filter(Boolean).join(' – ');
  const eventPlace = e => e.homeAway === 'heim' ? 'Heimspiel' : e.homeAway === 'auswaerts' ? 'Auswärts' : 'Turnier / Spieltag';
  const today = new Date();
  const todayKey = [today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  const upcoming = events.filter(e => e.date >= todayKey)
    .sort((a,b) => a.date.localeCompare(b.date) || String(a.time || '').localeCompare(String(b.time || '')));
  const featureHost = document.getElementById('home-feature');
  const postersHost = document.getElementById('home-posters');
  const countHost = document.getElementById('home-event-count');
  const filterButtons = [...document.querySelectorAll('[data-home-filter]')];
  let activeFilter = 'all';
  if (countHost) countHost.textContent = String(events.length).padStart(2,'0');

  if (featureHost) {
    if (!upcoming.length) {
      featureHost.innerHTML = '<div class="feature-loading">Für die kommende Zeit sind derzeit keine Begegnungen eingetragen.</div>';
    } else {
      const e = upcoming[0];
      const d = dateParts(e.date);
      const time = e.time || 'Zeit offen';
      featureHost.innerHTML =
        '<a class="feature-card" href="spielplan.html?event=' + encodeURIComponent(e.id) + '" aria-label="Details zur Begegnung: ' + esc(eventTitle(e)) + '">' +
          '<span class="feature-date"><span>' + esc(d.weekday) + '</span><strong>' + esc(d.day) + '</strong><small>' + esc(d.month) + ' ' + new Date(e.date + 'T12:00:00').getFullYear() + '</small></span>' +
          '<span class="feature-match">' +
            '<span class="feature-match-kicker">ALS NÄCHSTES / ' + esc(clubName(e)) + '</span>' +
            '<h2>' + esc(e.homeTeam || e.team || clubName(e)) + ' <em>–</em><br>' + esc(e.awayTeam || e.competition || '') + '</h2>' +
            '<span class="feature-match-meta"><span>' + esc(e.team || '') + '</span><span>' + esc(e.discipline || e.sport || '') + '</span><span>' + esc(e.competition || '') + '</span></span>' +
            '<span class="feature-match-foot"><span>' + esc(eventPlace(e)) + '</span><strong>' + esc(time) + '</strong><span>Begegnung öffnen&nbsp; ↗</span></span>' +
          '</span>' +
        '</a>';
    }
  }

  const compactVenue = event => {
    const venue = String(event.venue || '').trim();
    if (!venue || /spielort (?:nicht angegeben|noch unbekannt)/i.test(venue)) return 'Spielort folgt';
    const tail = venue.split(',').map(part => part.trim()).filter(Boolean).pop() || venue;
    const postalCity = tail.match(/^\\d{5}\\s+(.+)$/);
    return postalCity ? postalCity[1] : tail;
  };
  const renderPosters = () => {
    if (!postersHost) return;
    const pool = upcoming.filter((e,index) => {
      if (index === 0) return false;
      if (activeFilter === 'all') return true;
      if (activeFilter === 'Hockey' || activeFilter === 'Floorball') return e.sport === activeFilter;
      return e.club === activeFilter;
    });
    const shown = pool.slice(0,6);
    if (!shown.length) {
      postersHost.innerHTML = '<p class="home-loading">Für diese Auswahl sind derzeit keine kommenden Begegnungen eingetragen.</p>';
      return;
    }
    postersHost.innerHTML = shown.map((e,index) => {
      const d = dateParts(e.date);
      const time = e.time || 'Zeit offen';
      const layout = (index % 6) + 1;
      const title = eventTitle(e);
      const home = e.homeTeam || e.team || clubName(e);
      const away = e.awayTeam || e.competition || '';
      const location = compactVenue(e);
      const placeLabel = e.homeAway === 'heim' ? 'Heim' : e.homeAway === 'auswaerts' ? 'Auswärts' : 'Spieltag';
      const date = new Date(e.date + 'T12:00:00');
      const weekday = new Intl.DateTimeFormat('de-DE',{weekday:'short'}).format(date).replace('.','');
      return '<a class="match-poster poster-layout-' + layout + ' poster-club-' + esc(e.club) + '" href="spielplan.html?event=' + encodeURIComponent(e.id) + '" aria-label="Details zur Begegnung: ' + esc(title) + '">' +
        '<span class="poster-topline"><span class="poster-club-line">' + esc(clubName(e)) + ' / ' + esc(e.team || '') + '</span><span class="poster-sport">' + esc(e.discipline || e.sport || '') + '</span></span>' +
        '<span class="poster-date-block"><strong>' + esc(d.day) + '</strong><span>' + esc(d.shortMonth) + '</span><small>' + esc(weekday) + '</small></span>' +
        '<strong class="poster-opponents"><span class="poster-team-home">' + esc(home) + '</span><span class="poster-vs">gegen</span><span class="poster-team-away">' + esc(away) + '</span></strong>' +
        '<span class="poster-foot"><span class="poster-foot-info"><span class="poster-league">' + esc(e.competition || e.discipline || '') + '</span><span class="poster-location"><b>' + esc(placeLabel) + '</b><span> · ' + esc(location) + '</span></span></span><strong class="poster-time">' + esc(time) + ' <span>↗</span></strong></span>' +
      '</a>';
    }).join('');
  };

  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.homeFilter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    renderPosters();
  }));
  renderPosters();
})();
