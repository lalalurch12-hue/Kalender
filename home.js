'use strict';
(() => {
  const data = window.SPORT_DATA || {events:[]};
  const events = (data.events || []).filter(e => e && e.date);
  const host = document.getElementById('home-upcoming');
  if (!host) return;
  const today = new Date();
  const todayKey = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  const upcoming = events
    .filter(e => e.date >= todayKey)
    .sort((a,b) => a.date.localeCompare(b.date) || String(a.time||'').localeCompare(String(b.time||'')))
    .slice(0,4);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clubName = e => e.club === 'asv' ? 'ASV München' : 'FBC München';
  if (!upcoming.length) {
    host.innerHTML = '<p class="home-loading">Aktuell sind keine kommenden Begegnungen eingetragen.</p>';
    return;
  }
  host.innerHTML = upcoming.map(e => {
    const date = new Date(e.date + 'T12:00:00');
    const day = new Intl.DateTimeFormat('de-DE',{day:'2-digit'}).format(date);
    const weekday = new Intl.DateTimeFormat('de-DE',{weekday:'short'}).format(date).replace('.','');
    const month = new Intl.DateTimeFormat('de-DE',{month:'short'}).format(date).replace('.','');
    const home = e.homeTeam || e.team || clubName(e);
    const away = e.awayTeam || e.competition || '';
    const game = home + (away ? ' – ' + away : '');
    const time = e.time || 'Zeit offen';
    const place = e.homeAway === 'heim' ? 'Heim' : e.homeAway === 'auswaerts' ? 'Auswärts' : 'Turnier';
    const detail = [clubName(e), e.team, e.discipline || e.sport, e.competition].filter(Boolean).join(' · ');
    return '<a class="home-match" href="spielplan.html?event=' + encodeURIComponent(e.id) + '" aria-label="' + esc(game + ', ' + day + '. ' + month + ', ' + time) + '">' +
      '<span class="home-match-date"><strong>' + esc(day) + '</strong><span>' + esc(weekday + ' / ' + month) + '</span></span>' +
      '<span class="home-match-main"><strong>' + esc(game) + '</strong><small>' + esc(detail) + '</small></span>' +
      '<span class="home-match-side"><strong>' + esc(time) + '</strong><span>' + esc(place) + '</span></span>' +
    '</a>';
  }).join('');
})();
