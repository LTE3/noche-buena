/* Noche Buena x148: tree-top star */
(function () {
  'use strict';

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- sparks ---------- */
  var layer = $('[data-sparks]');
  var COLORS = ['#f7d98a', '#e8b04a', '#fff3cf', '#f6e7cf', '#ff6f61'];

  function sparkle(x, y, n, spread) {
    if (reduce || !layer || !layer.animate) { return; }
    if (layer.childElementCount > 120) { return; }
    for (var i = 0; i < n; i++) {
      (function (i) {
        var p = document.createElement('i');
        p.className = 'spark';
        var s = 6 + Math.random() * 12;
        p.style.width = s + 'px';
        p.style.height = s + 'px';
        p.style.left = (x - s / 2) + 'px';
        p.style.top = (y - s / 2) + 'px';
        p.style.background = COLORS[i % COLORS.length];
        layer.appendChild(p);
        var a = Math.random() * Math.PI * 2;
        var v = (0.3 + Math.random() * 0.7) * spread;
        var dx = Math.cos(a) * v;
        var dy = Math.sin(a) * v;
        var anim = p.animate([
          { transform: 'translate(0px,0px) scale(.6) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + (dx * 0.6) + 'px,' + (dy * 0.6) + 'px) scale(1.15) rotate(90deg)', opacity: 1, offset: 0.35 },
          { transform: 'translate(' + dx + 'px,' + (dy + spread * 0.25) + 'px) scale(.3) rotate(180deg)', opacity: 0 }
        ], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'forwards' });
        anim.onfinish = function () { if (p.parentNode) { p.parentNode.removeChild(p); } };
      })(i);
    }
  }

  /* ---------- the turning star ---------- */
  var spinners = [];
  var raf = 0;
  var lastT = 0;

  function makeSpinner(wrap) {
    var handle = $('[data-spin]', wrap);
    var a = $('[data-ray-a]', wrap);
    var b = $('[data-ray-b]', wrap);
    if (!handle || !a || !b) { return; }
    var base = parseFloat(wrap.getAttribute('data-base')) || 8;
    var s = {
      wrap: wrap, a: a, b: b, base: base,
      k: parseFloat(wrap.getAttribute('data-scroll')) || 0,
      angle: 0, vel: base, visible: true, dragging: false,
      lastAng: 0, lastTime: 0, moved: 0
    };
    handle.setAttribute('tabindex', '0');
    handle.setAttribute('role', 'button');

    function center() {
      var r = handle.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    function kick() {
      s.vel += 520;
      if (s.vel > 1100) { s.vel = 1100; }
      var c = center();
      sparkle(c.x, c.y, 22, Math.min(window.innerWidth, 520) * 0.5);
    }
    function angleOf(e) {
      var c = center();
      return Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI;
    }

    handle.addEventListener('pointerdown', function (e) {
      s.dragging = true;
      s.moved = 0;
      s.lastAng = angleOf(e);
      s.lastTime = performance.now();
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    handle.addEventListener('pointermove', function (e) {
      if (!s.dragging) { return; }
      var ang = angleOf(e);
      var d = ang - s.lastAng;
      if (d > 180) { d -= 360; }
      if (d < -180) { d += 360; }
      var now = performance.now();
      var dtm = Math.max(8, now - s.lastTime) / 1000;
      s.angle += d;
      var inst = d / dtm;
      s.vel = Math.max(-1100, Math.min(1100, s.vel * 0.5 + inst * 0.5));
      s.moved += Math.abs(d);
      s.lastAng = ang;
      s.lastTime = now;
    });
    function up() {
      if (!s.dragging) { return; }
      s.dragging = false;
      if (s.moved < 4) { kick(); }
      else if (Math.abs(s.vel) > 200) {
        var c = center();
        sparkle(c.x, c.y, 10, Math.min(window.innerWidth, 520) * 0.35);
      }
    }
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
    handle.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kick(); }
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { s.visible = en.isIntersecting; });
      });
      io.observe(wrap);
    }
    spinners.push(s);
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;
    var sy = window.pageYOffset || 0;
    for (var i = 0; i < spinners.length; i++) {
      var s = spinners[i];
      if (!s.visible) { continue; }
      if (!s.dragging) {
        s.vel += (s.base - s.vel) * (1 - Math.exp(-dt * 0.9));
        s.angle += s.vel * dt;
      }
      var ang = s.angle + sy * s.k;
      s.a.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      s.b.style.transform = 'rotate(' + (-ang * 0.6).toFixed(2) + 'deg)';
      var g = Math.min(1, Math.abs(s.vel - s.base) / 420);
      s.wrap.style.setProperty('--glow', g.toFixed(3));
    }
  }
  function startLoop() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } }
  function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  function initSpinners() {
    if (reduce) {
      $$('[data-spin]').forEach(function (h) {
        h.addEventListener('click', function () {
          var r = h.getBoundingClientRect();
          sparkle(r.left + r.width / 2, r.top + r.height / 2, 0, 0);
        });
      });
      return;
    }
    $$('[data-spin-wrap]').forEach(makeSpinner);
    if (!spinners.length) { return; }
    startLoop();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopLoop(); } else { startLoop(); }
    });
  }

  /* small stars that turn with the page */
  function initScrollSpin() {
    var els = $$('[data-scrollspin]');
    if (!els.length || reduce) { return; }
    var ticking = false;
    function apply() {
      ticking = false;
      var sy = window.pageYOffset || 0;
      els.forEach(function (el) { el.style.transform = 'rotate(' + (sy * 0.35).toFixed(1) + 'deg)'; });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }, { passive: true });
    apply();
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
        var label = $('.coins__label', box);
        if (state === 'before') {
          var s = Math.floor(Math.max(0, open - now) / 1000);
          var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
          $$('[data-cd]', box).forEach(function (el) { el.textContent = pad(parts[el.getAttribute('data-cd')]); });
          if (units) { units.hidden = false; }
          if (st) { st.hidden = true; }
          if (dt) { dt.hidden = false; dt.textContent = 'Doors open ' + fmtOpen(new Date(open)); }
          if (label) { label.textContent = 'Opening Night'; }
        } else {
          if (units) { units.hidden = true; }
          if (dt) { dt.hidden = true; }
          if (st) { st.hidden = false; st.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
          if (label) { label.textContent = state === 'open' ? 'Feliz Navidad' : 'Gracias'; }
        }
      });
    }
    tick();
    setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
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
    $$('.top__links a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) { set(false); } });
  }

  /* ---------- reserve baubles ---------- */
  function initTabs() {
    var wrap = $('[data-tabs]');
    if (!wrap) { return; }
    var tabs = $$('[role="tab"]', wrap);
    var panels = $$('[role="tabpanel"]', wrap);
    if (!tabs.length || tabs.length !== panels.length) { return; }

    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-on', on);
        t.classList.remove('swing');
      });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      wrap.style.setProperty('--sel', String(i));
      var t = tabs[i];
      if (!reduce) {
        void t.offsetWidth;
        t.classList.add('swing');
      }
      if (focus) { t.focus(); }
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        select(i, false);
        var r = t.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height * 0.55, 12, 70);
      });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true); }
      });
    });
    select(0, false);
  }

  /* ---------- facts from config ---------- */
  function showSoon(el) {
    var soon = el.parentNode ? $('[data-soon]', el.parentNode) : null;
    if (soon) { soon.hidden = false; }
  }

  function initFacts() {
    $$('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (kind === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    $$('[data-maps]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      a.hidden = false;
      a.setAttribute('href', a.getAttribute('data-maps') === 'apple'
        ? 'https://maps.apple.com/?q=' + q
        : 'https://www.google.com/maps/search/?api=1&query=' + q);
    });
    $$('[data-instagram]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.hidden = false;
      a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    });
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) { el.textContent = v; }
    });
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'reveal';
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
    initSpinners();
    initScrollSpin();
    initNav();
    initFacts();
    initTabs();
    initReveal();
    root.classList.add('ready');
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
  else { init(); }
})();
