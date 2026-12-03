/* Noche Buena v18 : Cabana de Pino. Shared by splash and home. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var NB = window.NB || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- scroll reveals (once) ---------- */
  var rv = $$('.rv');
  function show(el) { el.classList.add('in'); }
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      rv.forEach(show);
    } else {
      var fired = false;
      var io = new IntersectionObserver(function (entries) {
        fired = true;
        entries.forEach(function (e) {
          if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
      setTimeout(function () { if (!fired) rv.forEach(show); }, 4000);
    }
  }

  /* ---------- countdown ---------- */
  var cds = $$('[data-cd-root]');
  if (cds.length) {
    var openAt = new Date(NB.openingDate).getTime();
    var closeAt = new Date(NB.closingDate).getTime();
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', year: 'numeric', month: 'long',
        day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(openAt));
    } catch (err) { dateText = ''; }
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var timer = null;
    var tick = function () {
      var now = Date.now();
      var state = isNaN(openAt) ? 'before' : (now < openAt ? 'before' : (now < closeAt ? 'open' : 'after'));
      var left = Math.max(0, openAt - now);
      var s = Math.floor(left / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      cds.forEach(function (r) {
        var label = $('[data-cd-label]', r), grid = $('[data-cd-grid]', r), date = $('[data-cd-date]', r), st = $('[data-cd-state]', r);
        if (label) label.textContent = state === 'before' ? 'Opening Night' : '';
        if (label) label.hidden = state !== 'before';
        if (grid) grid.hidden = state !== 'before' || isNaN(openAt);
        if (date) { date.hidden = state !== 'before' || !dateText; date.textContent = dateText; }
        if (st) {
          st.hidden = state === 'before';
          st.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
        }
        if (state === 'before') {
          ['d', 'h', 'm', 's'].forEach(function (k) {
            var el = $('[data-cd="' + k + '"]', r);
            if (el) el.textContent = k === 'd' ? String(vals[k]) : pad(vals[k]);
          });
        }
      });
    };
    var start = function () { if (!timer) timer = setInterval(tick, 1000); };
    var stop = function () { clearInterval(timer); timer = null; };
    tick(); start();
    document.addEventListener('visibilitychange', function () {
      root.classList.toggle('paused', document.hidden);
      if (document.hidden) stop(); else { tick(); start(); }
    });
  } else {
    document.addEventListener('visibilitychange', function () {
      root.classList.toggle('paused', document.hidden);
    });
  }

  /* ---------- menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  if (burger && menu) {
    var setMenu = function (open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
    };
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- hours ---------- */
  var hrs = $('[data-hours]');
  if (hrs && NB.hours && NB.hours.length) {
    hrs.textContent = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hrs.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- location ---------- */
  $$('[data-venue]').forEach(function (e) { if (NB.venue) e.textContent = NB.venue; });
  $$('[data-address]').forEach(function (e) { if (NB.address) e.textContent = NB.address; });
  $$('[data-area]').forEach(function (e) { if (NB.area) e.textContent = NB.area; });
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    var mw = $('[data-map-wrap]'); if (mw) mw.hidden = false;
    var me = $('[data-maps-empty]'); if (me) me.hidden = true;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    ig.textContent = '@' + NB.instagram;
    ig.hidden = false;
  }

  /* ---------- reserve + inquire wiring ---------- */
  function soon(btn) {
    var card = btn.closest('.card');
    var note = card && $('.soon', card);
    if (note) { note.hidden = false; }
  }
  function toReserve() {
    var r = document.getElementById('reserve');
    if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('[data-reserve-link]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-reserve-btn]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (NB.reserveUrl) window.open(NB.reserveUrl, '_blank', 'noopener');
      else soon(b);
    });
  });
  $$('[data-inquire]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
      if (b.closest('.card')) soon(b); else toReserve();
    });
  });
})();
