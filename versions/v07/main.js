/* Noche Buena v07 - Postal Aerea. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }

  /* ---------- countdown / postmark ---------- */
  var openAt = new Date(NB.openingDate).getTime();
  var closeAt = new Date(NB.closingDate).getTime();
  var cd = {
    d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]')
  };
  var wraps = $$('[data-cd-wrap]');
  var msgs = $$('[data-cd-msg]');
  var kickers = $$('[data-pm-kicker]');
  var mains = $$('[data-pm-main]');
  var dates = $$('[data-open-date]');

  function fmtOpenDate() {
    if (isNaN(openAt)) return 'Soon';
    try {
      var tz = 'America/New_York';
      var day = new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'short', day: 'numeric' }).format(openAt);
      var hr = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: true }).format(openAt);
      return day + ' · ' + hr.replace(/[  ]/g, ' ');
    } catch (e) { return 'Soon'; }
  }
  function fmtShort() {
    if (isNaN(openAt)) return 'Soon';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(openAt);
    } catch (e) { return 'Soon'; }
  }
  var dateLong = fmtOpenDate();
  var dateShort = fmtShort();

  function setAll(list, t) { list.forEach(function (el) { setText(el, t); }); }

  function tick() {
    var now = Date.now();
    var state = (isNaN(openAt) || now < openAt) ? 'before' : (isNaN(closeAt) || now < closeAt ? 'open' : 'after');
    wraps.forEach(function (el) { el.hidden = state !== 'before'; });
    msgs.forEach(function (el) {
      el.hidden = state === 'before';
      setText(el, state === 'open' ? 'Now Open' : 'See you next Navidad');
    });
    setAll(dates, dateLong);
    if (state === 'before') {
      var diff = Math.max(0, openAt - now);
      var d = Math.floor(diff / 864e5);
      var h = Math.floor((diff % 864e5) / 36e5);
      var m = Math.floor((diff % 36e5) / 6e4);
      var s = Math.floor((diff % 6e4) / 1e3);
      setAll(cd.d, pad(d)); setAll(cd.h, pad(h)); setAll(cd.m, pad(m)); setAll(cd.s, pad(s));
      setAll(kickers, 'Opening night');
      setAll(mains, dateShort);
    } else if (state === 'open') {
      setAll(kickers, 'Now');
      setAll(mains, 'Open');
    } else {
      setAll(kickers, 'See you next');
      setAll(mains, 'Navidad');
    }
  }

  var timer = null;
  function startTimer() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  if (wraps.length || kickers.length || mains.length) {
    startTimer();
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stopTimer(); else startTimer(); });
  }

  /* ---------- nav / hamburger ---------- */
  var nav = $('[data-nav]');
  var burger = $('[data-burger]');
  var panel = $('[data-panel]');
  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (nav && burger && panel) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- scroll reveals + postmarking ---------- */
  var revealEls = $$('.rv, .hang');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- reserve links and buttons ---------- */
  var reserveUrl = (NB.reserveUrl || '').trim();
  $$('[data-reserve-link]').forEach(function (a) {
    if (reserveUrl) { a.setAttribute('href', reserveUrl); a.setAttribute('rel', 'noopener'); }
  });
  $$('[data-book]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (reserveUrl) { window.location.assign(reserveUrl); return; }
      var tag = btn.closest('.tag');
      var msg = tag ? $('[data-soon]', tag) : null;
      if (msg) {
        msg.hidden = true;
        void msg.offsetWidth;
        msg.hidden = false;
      }
    });
  });
  var email = (NB.email || '').trim();
  $$('[data-inquire]').forEach(function (a) {
    if (email) a.setAttribute('href', 'mailto:' + email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
  });

  /* ---------- hours ---------- */
  var rows = $('[data-hours]');
  if (rows && Array.isArray(NB.hours)) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (row) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = row.day;
      var dots = doc.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var t = doc.createElement('span'); t.className = 't'; t.textContent = row.time;
      li.appendChild(d);
      if (row.day === today) { var em = doc.createElement('em'); em.textContent = 'Today'; li.appendChild(em); }
      li.appendChild(dots); li.appendChild(t);
      rows.appendChild(li);
    });
  }
  setText($('[data-closed]'), NB.closedLine || '');

  /* ---------- location (address block) ---------- */
  var venueEl = $('[data-addr-venue]');
  if (venueEl) {
    if (NB.venue) setText(venueEl, 'Hosted at ' + NB.venue); else venueEl.hidden = true;
  }
  var lineEl = $('[data-addr-line]');
  if (lineEl) { if (NB.address) setText(lineEl, NB.address); else lineEl.hidden = true; }
  setText($('[data-addr-city]'), NB.area || 'New York City');
  setText($('[data-addr-area]'), NB.area || 'New York City');

  var q = (NB.mapsQuery || '').trim();
  var mapBox = $('[data-map]');
  if (mapBox && q) {
    var ap = $('[data-apple]', mapBox), gg = $('[data-google]', mapBox);
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + encodeURIComponent(q));
    if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q));
    mapBox.hidden = false;
  }
  var ig = $('[data-ig]');
  var handle = (NB.instagram || '').trim().replace(/^@/, '');
  if (ig && handle) {
    ig.setAttribute('href', 'https://www.instagram.com/' + encodeURIComponent(handle));
    ig.textContent = '@' + handle;
    ig.hidden = false;
  }
})();
