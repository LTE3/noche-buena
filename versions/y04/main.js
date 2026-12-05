/* Noche Buena y04: the family table seen from above. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (dateEl && !isNaN(opens)) {
    try {
      dateEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { dateEl.hidden = true; }
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (dateEl) dateEl.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.hidden = true;
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.hidden = false; status.textContent = text; }
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- signature: the candles. Tap to blow out or relight; the room follows. ---------- */
  var candles = $$('[data-candle]');
  function setLight() {
    var on = candles.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).length;
    var f = candles.length ? on / candles.length : 1;
    root.style.setProperty('--lit', (0.1 + 0.9 * f).toFixed(2));
    root.style.setProperty('--dim', (0.6 * (1 - f)).toFixed(2));
  }
  candles.forEach(function (c) {
    c.addEventListener('click', function () {
      var wasLit = c.getAttribute('aria-pressed') === 'true';
      c.setAttribute('aria-pressed', wasLit ? 'false' : 'true');
      c.setAttribute('aria-label', wasLit ? 'Candle, out. Tap to light it' : 'Candle, lit. Tap to blow it out');
      c.classList.remove('puff');
      if (wasLit) { void c.offsetWidth; c.classList.add('puff'); }
      setLight();
    });
  });

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* scroll reveals (once): text blocks and the place settings */
  var targets = $$('.rv, .rvp');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* a small inline message inside the card that owns the button */
  function showNote(a, text) {
    var box = a.closest ? a.closest('[data-box]') : null;
    var note = box ? $('[data-note]', box) : null;
    if (!note) return false;
    note.textContent = text;
    note.hidden = false;
    return true;
  }

  /* reserve buttons: booking page when set, otherwise an inline "open soon" */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) {
      if (showNote(a, 'Reservations open soon.')) e.preventDefault();
    });
  });

  /* email buttons */
  $$('[data-email]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent(a.getAttribute('data-subject') || 'Inquiry'));
      return;
    }
    a.addEventListener('click', function (e) {
      if (showNote(a, 'Email inquiries open soon.')) e.preventDefault();
    });
  });

  /* location facts */
  var venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = NB.venue;
  var area = $('[data-area]'); if (area && NB.area) area.textContent = NB.area;
  var addr = $('[data-address]'); if (addr) { if (NB.address) addr.textContent = NB.address; else addr.hidden = true; }
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (go) go.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var insta = $('[data-insta]');
  if (insta && NB.instagram) {
    insta.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
    insta.setAttribute('target', '_blank');
    insta.setAttribute('rel', 'noopener noreferrer');
    insta.hidden = false;
  }
})();
