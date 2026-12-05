/* Noche Buena y19: Star of the Kings. Shared by the entrance and the home page. */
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
  var openLabel = '';
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (!isNaN(opens)) {
    try {
      openLabel = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { openLabel = ''; }
  }
  if (dateEl) { if (openLabel) dateEl.textContent = openLabel; else dateEl.hidden = true; }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) {
        if (openLabel) { status.textContent = 'Opening night: ' + openLabel; status.hidden = false; }
        else status.hidden = true;
      }
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.hidden = false; status.textContent = text; }
    }
    return state;
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- the constellation: tap a flag, its star and its lines light up ---------- */
  var nodes = $$('.node');
  var lines = $$('.ln');
  var cap = $('[data-caption]');
  var capDefault = cap ? cap.textContent : '';
  function clearSky() {
    nodes.forEach(function (n) { n.classList.remove('on'); n.setAttribute('aria-pressed', 'false'); });
    lines.forEach(function (l) { l.classList.remove('lit'); });
  }
  nodes.forEach(function (n, i) {
    n.addEventListener('click', function () {
      var wasOn = n.classList.contains('on');
      clearSky();
      if (wasOn) { if (cap) cap.textContent = capDefault; return; }
      n.classList.add('on');
      n.setAttribute('aria-pressed', 'true');
      lines.forEach(function (l) {
        if (Number(l.getAttribute('data-a')) === i || Number(l.getAttribute('data-b')) === i) l.classList.add('lit');
      });
      if (cap) cap.textContent = n.getAttribute('data-name') || capDefault;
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
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* scroll reveals (once) */
  var targets = $$('.rv');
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

  /* hours from config, and mark tonight while the run is on */
  var list = $('[data-hours]');
  var today = '';
  try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
  var running = !isNaN(opens) && !isNaN(closes) && Date.now() >= opens && Date.now() < closes;
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      if (running && today && h.day === today) {
        li.className = 'today';
        var tag = document.createElement('span'); tag.className = 'tonight'; tag.textContent = 'Tonight';
        d.appendChild(tag);
      }
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve buttons: same tab when NB.reserveUrl is set, otherwise a calm inline message */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  $$('.king [data-reserve]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (url) return;
      e.preventDefault();
      var m = $('[data-msg]', a.parentNode);
      if (m) m.hidden = false;
    });
  });

  /* inquire buttons: email when set, otherwise a calm inline message */
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-inquire]').forEach(function (a) {
    if (mail) a.setAttribute('href', mail);
    a.addEventListener('click', function (e) {
      if (mail) return;
      e.preventDefault();
      var m = $('[data-msg]', a.parentNode);
      if (m) m.hidden = false;
    });
  });
})();
