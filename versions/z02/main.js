/* Noche Buena z02: neon casita. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  var longDate = '', shortDate = '';
  if (!isNaN(opens)) {
    try {
      longDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { longDate = ''; shortDate = ''; }
  }
  if (dateEl) { if (longDate) dateEl.textContent = longDate; else dateEl.hidden = true; }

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
      if (status) status.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) status.textContent = text;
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

  /* ---------- signature: tap the casita, the lights chase and change colour ---------- */
  var PAL = ['#FF4D8D', '#FFD600', '#34D399', '#FF6B2B'];
  $$('[data-lights]').forEach(function (btn) {
    var svg = $('svg', btn);
    var bulbs = $$('[data-bulb]', btn);
    if (!svg || !bulbs.length) return;
    var shift = 0, timer = 0;
    btn.addEventListener('click', function () {
      shift = (shift + 1) % PAL.length;
      bulbs.forEach(function (b, i) { b.style.setProperty('--b', PAL[(i + shift) % PAL.length]); });
      if (reduce) return;
      svg.classList.remove('chase');
      void svg.getBoundingClientRect();
      bulbs.forEach(function (b, i) { b.style.animationDelay = (i * 55) + 'ms'; });
      svg.classList.add('chase');
      clearTimeout(timer);
      timer = setTimeout(function () {
        svg.classList.remove('chase');
        bulbs.forEach(function (b) { b.style.animationDelay = ''; });
      }, bulbs.length * 55 + 1400);
    });
  });

  /* ---------- wordmark letters hop when tapped ---------- */
  $$('[data-letter]').forEach(function (l) {
    l.addEventListener('click', function () {
      if (reduce) return;
      l.classList.remove('hop');
      void l.offsetWidth;
      l.classList.add('hop');
    });
    l.addEventListener('animationend', function (e) {
      if (e.animationName === 'hop') l.classList.remove('hop');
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

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead-dots';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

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

  /* reserve links: same tab when NB.reserveUrl is set, else a quiet inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    var box = a.closest('[data-box]');
    if (!box) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box);
      if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var box = a.closest('[data-box]');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box || document);
      if (m) m.hidden = false;
    });
  });
})();
