/* Noche Buena w35: the rum distillery. Shared by splash and home. */
(function () {
  'use strict';
  window.__nbOk = 1;
  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- countdown / status ---------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    var lines = $$('[data-cd-line]');
    if (!wrap && !lines.length) return;
    var open = new Date(NB.openingDate || '').getTime();
    var close = new Date(NB.closingDate || '').getTime();
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
    } catch (e) { dateText = ''; }
    function setLines(t) { lines.forEach(function (l) { l.textContent = t; }); }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { if (wrap) wrap.hidden = true; setLines(''); return; }
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        if (wrap) wrap.hidden = false;
        if (cells.d) cells.d.textContent = pad(Math.floor(s / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(s % 60);
        setLines(dateText ? 'Opens ' + dateText : 'Opening night is coming');
      } else if (isNaN(close) || now < close) {
        if (wrap) wrap.hidden = true;
        setLines('Now Open');
      } else {
        if (wrap) wrap.hidden = true;
        setLines('See you next Navidad');
      }
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { clearInterval(timer); timer = 0; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- splash: roll, spin, pour-to-enter ---------- */
  function initSplash() {
    var roll = $('#roll');
    if (roll) {
      var done = function () { roll.classList.add('done'); };
      roll.addEventListener('animationend', function (e) { if (e.target === roll && !roll.classList.contains('spin')) done(); });
      setTimeout(done, 1500);
      var art = $('#headArt');
      if (art) art.addEventListener('click', function () {
        if (!roll.classList.contains('done') || roll.classList.contains('spin')) return;
        roll.classList.add('spin');
        setTimeout(function () { roll.classList.remove('spin'); }, 950);
      });
    }
    var enter = $('#enter'), pour = $('#pour');
    if (enter && pour && !reduce) {
      enter.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var href = enter.getAttribute('href');
        pour.classList.add('go');
        void pour.offsetWidth;
        setTimeout(function () { window.location.href = href; }, 750);
      });
      window.addEventListener('pageshow', function (e) { if (e.persisted) pour.classList.remove('go'); });
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('#menuBtn'), panel = $('#menuPanel');
    if (!btn || !panel) return;
    function set(openIt) {
      panel.hidden = !openIt;
      btn.setAttribute('aria-expanded', openIt ? 'true' : 'false');
      btn.setAttribute('aria-label', openIt ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var hasUrl = !!NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      var inCard = a.getAttribute('data-reserve') === 'card';
      if (hasUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (inCard) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var note = $('[data-soon]', a.parentNode);
          if (note) note.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      if (a.closest('#reserve')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var note = $('[data-soon]', a.parentNode);
          if (note) note.hidden = false;
        });
      }
    });

    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var d = doc.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var dots = doc.createElement('i'); dots.className = 'dots';
        var t = doc.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.textContent = '@' + NB.instagram; ig.hidden = false; }
  }

  /* ---------- barrel heads turn on tap ---------- */
  function initHeads() {
    $$('.head').forEach(function (h) {
      h.addEventListener('click', function () {
        var on = h.classList.toggle('turned');
        h.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  /* ---------- scroll reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- signature: the tap pours, the glass fills with scroll ---------- */
  function initPour() {
    var scene = $('#pourScene'), about = $('#about');
    var liquid = $('#liquid'), stream = $('#stream'), lever = $('#lever'), btn = $('#pourBtn');
    if (!scene || !about || !liquid || !stream) return;
    var RANGE = 70, SURFACE = 176, NOZZLE = 157;
    var level = 0, forceUntil = 0, visible = false, raf = 0, pouring = false;

    function apply() {
      liquid.setAttribute('transform', 'translate(0,' + ((1 - level) * RANGE).toFixed(1) + ')');
      var h = Math.max(4, SURFACE + (1 - level) * RANGE - NOZZLE);
      stream.setAttribute('height', h.toFixed(1));
      stream.classList.toggle('on', pouring);
      if (lever) lever.classList.toggle('open', pouring);
    }
    function target(now) {
      if (now < forceUntil) return 1;
      var r = about.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      return clamp((vh * 0.8 - r.top) / (r.height * 0.8), 0, 1);
    }
    function frame(now) {
      raf = 0;
      var t = target(now);
      var diff = t - level;
      if (Math.abs(diff) < 0.003) { level = t; pouring = false; }
      else { level += diff * 0.07; pouring = diff > 0; }
      apply();
      if (visible && !doc.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !doc.hidden) raf = requestAnimationFrame(frame); }

    if (reduce) {
      level = 0.8; apply();
      if (btn) btn.addEventListener('click', function () { level = level > 0.9 ? 0.3 : 1; apply(); });
      return;
    }
    if (btn) btn.addEventListener('click', function () {
      if (level > 0.9) level = 0.08;
      forceUntil = performance.now() + 3200;
      start();
    });
    var svg = $('svg', scene);
    if (svg) svg.addEventListener('click', function () { if (btn) btn.click(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '10% 0px' }).observe(scene);
    } else { visible = true; start(); }
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) start(); });
    window.addEventListener('scroll', start, { passive: true });
    apply();
  }

  function boot() {
    initCountdown();
    initSplash();
    initNav();
    initFacts();
    initHeads();
    initReveal();
    initPour();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
