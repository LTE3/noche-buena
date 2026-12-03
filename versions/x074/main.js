/* Noche Buena x074: punched tin. A lamp moves behind the metal; light shows through the holes. */
(function () {
  'use strict';
  window.__nbOK = 1;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- hours, location, reserve links ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b);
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
      if (note) note.hidden = false;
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

  /* ---- scroll reveals ---- */
  var rises = $$('.rise');
  if (rises.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
      rises.forEach(function (el) { io.observe(el); });
    } else { rises.forEach(function (el) { el.classList.add('in'); }); }
  }

  /* ---- signature: the lamp behind the tin ---- */
  var items = $$('.lit').map(function (el) {
    return { el: el, lamp: $('.lamp', el), vis: !('IntersectionObserver' in window) };
  }).filter(function (o) { return o.lamp; });
  if (!items.length) return;

  var flags = $$('.fl');
  var dot = $('.lamp-dot');
  var W = window.innerWidth, H = window.innerHeight, half = 320;
  var L = { x: W * 0.15, y: -H * 0.2 }, T = { x: W * 0.5, y: H * 0.4 };
  var lastInput = -1e9, running = false, raf = 0;

  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    half = (items[0].lamp.offsetWidth || 640) / 2;
  }
  measure();
  window.addEventListener('resize', function () { measure(); if (reduce) update(); });

  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        for (var i = 0; i < items.length; i++) { if (items[i].el === e.target) items[i].vis = e.isIntersecting; }
      });
    }, { rootMargin: '120px' });
    items.forEach(function (o) { vio.observe(o.el); });
  }

  function update() {
    for (var i = 0; i < items.length; i++) {
      var o = items[i];
      if (!o.vis) continue;
      var r = o.el.getBoundingClientRect();
      o.lamp.style.transform = 'translate3d(' + (L.x - r.left - half).toFixed(1) + 'px,' + (L.y - r.top - half).toFixed(1) + 'px,0)';
    }
    for (var j = 0; j < flags.length; j++) {
      var fr = flags[j].getBoundingClientRect();
      if (fr.bottom < 0 || fr.top > H) continue;
      var dx = fr.left + fr.width / 2 - L.x, dy = fr.top + fr.height / 2 - L.y;
      var g = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 170);
      flags[j].style.setProperty('--g', g.toFixed(2));
    }
    if (dot) dot.style.transform = 'translate3d(' + L.x.toFixed(1) + 'px,' + L.y.toFixed(1) + 'px,0)';
  }

  function frame(t) {
    raf = 0;
    if (!running) return;
    if (t - lastInput > 3500) {
      T.x = W * (0.5 + 0.42 * Math.sin(t * 0.00045));
      T.y = H * (0.42 + 0.32 * Math.sin(t * 0.00062 + 1.3));
      if (dot) dot.classList.remove('on');
    }
    L.x += (T.x - L.x) * 0.075;
    L.y += (T.y - L.y) * 0.075;
    update();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (reduce || running) return; running = true; raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  function aim(x, y) {
    T.x = x; T.y = y; lastInput = performance.now();
    if (dot) dot.classList.add('on');
    if (reduce) { L.x = x; L.y = y; update(); }
  }
  window.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) { var t0 = e.touches[0]; if (t0) aim(t0.clientX, t0.clientY); }, { passive: true });
  window.addEventListener('touchstart', function (e) { var t0 = e.touches[0]; if (t0) aim(t0.clientX, t0.clientY); }, { passive: true });
  if (reduce) {
    L.x = W * 0.5; L.y = H * 0.4; update();
    window.addEventListener('scroll', update, { passive: true });
  } else { start(); }
})();
