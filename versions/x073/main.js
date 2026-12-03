/* Noche Buena x073: damask wallpaper */
(function () {
  'use strict';
  window.__nbOK = 1;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- countdown ---- */
  function fmtDate(ms) {
    try {
      return new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  var wrap = $('[data-cd-wrap]'), label = $('[data-cd-label]'), dateEl = $('[data-cd-date]'), line = $('[data-cd-line]');
  var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return;
    var state = now < o ? 'before' : (!isNaN(c) && now >= c ? 'closed' : 'open');
    if (state === 'before') {
      var t = Math.floor((o - now) / 1000);
      var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      for (var k in cd) { if (cd[k]) cd[k].textContent = pad(vals[k]); }
      if (wrap) wrap.hidden = false;
      if (label) label.textContent = 'Opening night';
      if (dateEl) dateEl.textContent = fmtDate(o);
      if (line) line.textContent = 'Opening night: ' + fmtDate(o);
    } else {
      if (wrap) wrap.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (label) label.textContent = msg;
      if (dateEl) dateEl.textContent = '';
      if (line) line.textContent = msg;
    }
  }
  if (wrap || line) {
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); } else { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- hours, location, reserve links ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var m = document.createElement('em');
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(m); li.appendChild(b);
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var apple = $('[data-apple]'), google = $('[data-google]'), insta = $('[data-insta]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    if (apple) { apple.href = 'https://maps.apple.com/?q=' + q; apple.hidden = false; }
    if (google) { google.href = 'https://www.google.com/maps/search/?api=1&query=' + q; google.hidden = false; }
  }
  if (NB.instagram && insta) { insta.href = 'https://instagram.com/' + NB.instagram; insta.hidden = false; }
  if (NB.reserveUrl) {
    $$('[data-reserve]').forEach(function (a) { a.href = NB.reserveUrl; a.removeAttribute('target'); });
  }
  $$('[data-inquire]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
      var note = $('[data-inquire-note]');
      if (note) { note.hidden = false; }
    });
  });

  /* ---- menu ---- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- scroll reveals: wallpaper unrolls ---- */
  var un = $$('.unroll');
  function show(el) {
    el.classList.add('in');
    el.addEventListener('animationend', function () { el.classList.add('done'); }, { once: true });
  }
  if (un.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
      un.forEach(function (el, i) { el.style.setProperty('--d', String(i % 3)); io.observe(el); });
    } else { un.forEach(show); }
  }

  /* ---- flags swing on tap ---- */
  $$('.frame').forEach(function (f) {
    f.addEventListener('click', function () {
      f.classList.remove('swing'); void f.offsetWidth; f.classList.add('swing');
    });
  });

  /* ---- signature: choose your paper, a new roll is hung over the wall ---- */
  var papers = {
    rubi: ['#6e0d19', '#9a1c2d'],
    vino: ['#3b0610', '#6a1426'],
    noche: ['#130507', 'rgba(224,178,90,.32)']
  };
  var root = document.documentElement, hang = $('.hang'), sws = $$('.sw'), busy = false;
  function mark(name) {
    sws.forEach(function (s) { s.setAttribute('aria-pressed', s.getAttribute('data-paper') === name ? 'true' : 'false'); });
  }
  function apply(name) {
    if (name === 'rubi') root.removeAttribute('data-paper'); else root.setAttribute('data-paper', name);
    mark(name);
    try { localStorage.setItem('nb073paper', name); } catch (e) {}
  }
  function choose(name) {
    if (!papers[name] || busy) return;
    var cur = root.getAttribute('data-paper') || 'rubi';
    if (cur === name) return;
    if (!hang || reduce || !hang.animate) { apply(name); return; }
    busy = true;
    hang.style.setProperty('--hw', papers[name][0]);
    hang.style.setProperty('--hp', papers[name][1]);
    var down = hang.animate([{ transform: 'translateY(-101%)' }, { transform: 'translateY(0)' }], { duration: 460, easing: 'cubic-bezier(.3,.85,.25,1)', fill: 'forwards' });
    down.onfinish = function () {
      apply(name);
      var up = hang.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
      up.onfinish = function () {
        hang.getAnimations().forEach(function (a) { a.cancel(); });
        busy = false;
      };
    };
  }
  sws.forEach(function (s) { s.addEventListener('click', function () { choose(s.getAttribute('data-paper')); }); });
  try {
    var saved = localStorage.getItem('nb073paper');
    if (saved && papers[saved] && sws.length) apply(saved);
  } catch (e) {}
})();
