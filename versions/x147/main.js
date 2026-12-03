/* Noche Buena x147: Christmas crackers */
(function () {
  'use strict';

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- confetti ---------- */
  var layer = $('[data-confetti]');
  var COLORS = ['#e8b04a', '#f7d98a', '#d3202f', '#ff5a4a', '#f6e7cf', '#a8701f'];

  function pop(x, y, n, spread) {
    if (reduce || !layer || !layer.animate) { return; }
    if (layer.childElementCount > 160) { return; }
    for (var i = 0; i < n; i++) {
      (function (i) {
        var p = document.createElement('i');
        p.className = 'cf';
        var w = 5 + Math.random() * 7;
        var h = w * (Math.random() < 0.5 ? 1 : 2.2);
        p.style.width = w + 'px';
        p.style.height = h + 'px';
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        p.style.background = COLORS[i % COLORS.length];
        if (Math.random() < 0.3) { p.style.borderRadius = '50%'; }
        layer.appendChild(p);
        var a = Math.random() * Math.PI * 2;
        var v = (0.35 + Math.random() * 0.65) * spread;
        var dx = Math.cos(a) * v;
        var dy = Math.sin(a) * v - spread * 0.35;
        var rot = Math.random() * 720 - 360;
        var anim = p.animate([
          { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + (dx * 0.7) + 'px,' + dy + 'px) rotate(' + (rot * 0.5) + 'deg)', opacity: 1, offset: 0.4 },
          { transform: 'translate(' + dx + 'px,' + (dy + spread * 0.9) + 'px) rotate(' + rot + 'deg)', opacity: 0 }
        ], { duration: 1000 + Math.random() * 700, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'forwards' });
        anim.onfinish = function () { if (p.parentNode) { p.parentNode.removeChild(p); } };
      })(i);
    }
  }

  /* ---------- countdown ---------- */
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }

  function initCountdown() {
    var boxes = $$('[data-countdown]');
    if (!boxes.length || !NB.openingDate) { return; }
    var open = new Date(NB.openingDate).getTime();
    var close = NB.closingDate ? new Date(NB.closingDate).getTime() : Infinity;
    if (isNaN(open)) { return; }

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var now = Date.now();
      var state = now < open ? 'before' : (now < close ? 'open' : 'after');
      boxes.forEach(function (box) {
        var units = $('[data-cd-units]', box);
        var st = $('[data-cd-state]', box);
        var dt = $('[data-open-date]', box);
        var label = $('.ticket__label', box);
        if (state === 'before') {
          var diff = Math.max(0, open - now);
          var s = Math.floor(diff / 1000);
          var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
          $$('[data-cd]', box).forEach(function (el) {
            var k = el.getAttribute('data-cd');
            el.textContent = pad(parts[k]);
          });
          if (units) { units.hidden = false; }
          if (st) { st.hidden = true; }
          if (dt) { dt.hidden = false; dt.textContent = 'Doors open ' + fmtOpen(new Date(open)); }
          if (label) { label.textContent = 'Opening Night'; }
        } else {
          if (units) { units.hidden = true; }
          if (dt) { dt.hidden = true; }
          if (st) {
            st.hidden = false;
            st.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
          }
          if (label) { label.textContent = state === 'open' ? 'Feliz Navidad' : 'Gracias'; }
        }
      });
    }
    tick();
    setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  }

  /* ---------- splash: pull the cracker ---------- */
  function initCracker() {
    var wrap = $('[data-cracker]');
    if (!wrap) { return; }
    var hint = $('[data-hint]');
    var prize = $('[data-prize]');
    var halves = $$('[data-half]', wrap);
    var opened = false;
    var drag = null;
    var didDrag = false;
    var prog = 0;

    function setP(v) { prog = v; wrap.style.setProperty('--p', String(v)); }

    function snap() {
      if (opened) { return; }
      opened = true;
      wrap.classList.remove('dragging');
      wrap.classList.add('is-open');
      setP(1);
      var r = wrap.getBoundingClientRect();
      pop(r.left + r.width / 2, r.top + r.height / 2, 70, Math.min(window.innerWidth, 520) * 0.8);
      if (hint) { hint.classList.add('gone'); }
      if (prize) { prize.hidden = false; }
      halves.forEach(function (h) { h.setAttribute('aria-disabled', 'true'); });
    }

    halves.forEach(function (h) {
      var side = h.getAttribute('data-half') === 'l' ? -1 : 1;

      h.addEventListener('pointerdown', function (e) {
        if (opened) { return; }
        drag = { x: e.clientX, side: side, id: e.pointerId };
        didDrag = false;
        try { h.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });

      h.addEventListener('pointermove', function (e) {
        if (!drag || opened) { return; }
        var out = (e.clientX - drag.x) * drag.side;
        if (Math.abs(e.clientX - drag.x) > 6) { didDrag = true; wrap.classList.add('dragging'); }
        if (!didDrag) { return; }
        var max = Math.max(60, wrap.offsetWidth * 0.3);
        var v = Math.max(0, Math.min(1, out / max));
        setP(v * 0.9);
        if (v >= 1) { drag = null; snap(); }
      });

      function end() {
        if (!drag) { return; }
        drag = null;
        wrap.classList.remove('dragging');
        if (opened) { return; }
        if (didDrag) {
          if (prog > 0.5) { snap(); } else { setP(0); }
        }
      }
      h.addEventListener('pointerup', end);
      h.addEventListener('pointercancel', end);

      h.addEventListener('click', function () {
        if (didDrag) { didDrag = false; return; }
        snap();
      });
    });
  }

  /* ---------- home: flag crackers ---------- */
  function initFlags() {
    $$('.fc').forEach(function (fc) {
      fc.addEventListener('click', function () {
        var on = !fc.classList.contains('is-pulled');
        fc.classList.toggle('is-pulled', on);
        fc.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) {
          var r = fc.getBoundingClientRect();
          pop(r.left + r.width / 2, r.top + r.height / 2, 16, 90);
        }
      });
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = $('[data-nav]');
    var btn = $('[data-nav-toggle]');
    if (!nav || !btn) { return; }
    function set(open) {
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
    $$('.nav__links a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) { set(false); } });
  }

  /* ---------- facts from config ---------- */
  function showSoon(el) {
    var holder = el.parentNode;
    var soon = holder ? $('[data-soon]', holder) : null;
    if (soon) { soon.hidden = false; }
  }

  function initFacts() {
    // reserve buttons
    $$('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (kind === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    // inquire buttons
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    // maps
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    $$('[data-maps]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      a.hidden = false;
      a.setAttribute('href', a.getAttribute('data-maps') === 'apple'
        ? 'https://maps.apple.com/?q=' + q
        : 'https://www.google.com/maps/search/?api=1&query=' + q);
    });
    // instagram
    $$('[data-instagram]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.hidden = false;
      a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    });
    // text facts
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) { el.textContent = v; }
    });
    // hours
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span');
        var t = document.createElement('span');
        d.textContent = h.day;
        t.textContent = h.time;
        li.appendChild(d);
        li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.reveal');
    $$('[data-stagger]').forEach(function (g) {
      $$('.reveal', g).forEach(function (el, i) { el.style.setProperty('--dd', (i * 80) + 'ms'); });
    });
    $$('.reveal[data-d]').forEach(function (el) { el.style.setProperty('--dd', (Number(el.getAttribute('data-d')) * 90) + 'ms'); });
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function init() {
    initCountdown();
    initCracker();
    initFlags();
    initNav();
    initFacts();
    initReveal();
    root.classList.add('ready');
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
  else { init(); }
})();
