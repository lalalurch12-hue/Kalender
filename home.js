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
      const isHockey = e.sport === 'Hockey';
      const symbol = isHockey ? 'H' : 'F';
      const layout = (index % 6) + 1;
      const title = eventTitle(e);
      return '<a class="match-poster poster-layout-' + layout + ' poster-club-' + esc(e.club) + '" data-symbol="' + symbol + '" href="spielplan.html?event=' + encodeURIComponent(e.id) + '" aria-label="Details zur Begegnung: ' + esc(title) + '">' +
        '<span class="poster-topline"><span>' + esc(clubName(e)) + ' / ' + esc(e.team || '') + '</span><span>' + esc(e.sport || '') + '</span></span>' +
        '<span class="poster-date-block"><strong>' + esc(d.day) + '</strong><span>' + esc(d.shortMonth) + '</span></span>' +
        '<strong class="poster-opponents">' + esc(e.homeTeam || e.team || clubName(e)) + '<br><span>–</span> ' + esc(e.awayTeam || e.competition || '') + '</strong>' +
        '<span class="poster-foot"><span>' + esc(e.competition || e.discipline || '') + '<br>' + esc(eventPlace(e)) + '</span><strong>' + esc(time) + ' ↗</strong></span>' +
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
