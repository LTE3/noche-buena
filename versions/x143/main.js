(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { root.classList.add('failsafe'); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var live = $('[data-cd-live]');
    var msg = $('[data-cd-msg]');
    var title = $('[data-cd-title]');
    var dateEls = $$('[data-open-date]');
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) { if (live) { live.hidden = true; } return; }
    var f = {
      d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]')
    };
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(open));
    } catch (e) { fmt = null; }
    var timer = null;

    function tick() {
      var now = Date.now();
      if (now < open) {
        if (live) live.hidden = false;
        if (msg) msg.hidden = true;
        var diff = Math.floor((open - now) / 1000);
        var d = Math.floor(diff / 86400);
        var h = Math.floor((diff % 86400) / 3600);
        var m = Math.floor((diff % 3600) / 60);
        var s = diff % 60;
        if (f.d) f.d.textContent = pad(d);
        if (f.h) f.h.textContent = pad(h);
        if (f.m) f.m.textContent = pad(m);
        if (f.s) f.s.textContent = pad(s);
        if (title) title.textContent = 'Opening night';
        dateEls.forEach(function (el) { if (fmt) el.textContent = fmt; });
      } else {
        if (live) live.hidden = true;
        if (msg) {
          msg.hidden = false;
          msg.textContent = (now < close || isNaN(close)) ? 'Now Open' : 'See you next Navidad';
        }
        if (title) title.hidden = true;
        dateEls.forEach(function (el) { el.hidden = true; });
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    function start() { if (!timer) timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    tick();
    if (Date.now() < open) {
      start();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { stop(); } else { tick(); if (Date.now() < open) start(); }
      });
    }
  }

  /* ---------- splash conch ---------- */
  function initConch() {
    var c = $('[data-conch]');
    if (!c) return;
    c.addEventListener('click', function () {
      c.classList.remove('sound');
      void c.offsetWidth;
      c.classList.add('sound');
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]');
    var panel = $('[data-panel]');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 880) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv, .tide');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- shells ---------- */
  function initShells() {
    var shells = $$('[data-shell]');
    if (!shells.length) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            var el = en.target;
            var i = shells.indexOf(el);
            setTimeout(function () { el.classList.add('open'); }, 350 + i * 180);
            io.unobserve(el);
          }
        });
      }, { threshold: 0.45 });
      shells.forEach(function (s) { io.observe(s); });
    } else {
      shells.forEach(function (s) { s.classList.add('open'); });
    }
    shells.forEach(function (s) {
      var v = $('[data-valve]', s);
      if (!v) return;
      v.addEventListener('click', function () {
        var open = !s.classList.contains('open');
        s.classList.toggle('open', open);
        v.setAttribute('aria-pressed', open ? 'true' : 'false');
        if (open) {
          s.classList.remove('bounce');
          void s.offsetWidth;
          s.classList.add('bounce');
        }
      });
    });
  }

  /* ---------- reserve / inquire wiring ---------- */
  function showSoon(el) {
    var card = el.closest('[data-card]');
    var soon = card ? $('.soon', card) : null;
    if (soon) soon.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.closest('[data-card]')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
  }

  /* ---------- flags ---------- */
  function initFlags() {
    var cap = $('[data-flagcap]');
    $$('[data-flag]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-flag].pick').forEach(function (p) { p.classList.remove('pick'); });
        void b.offsetWidth;
        b.classList.add('pick');
        if (cap) cap.textContent = b.getAttribute('data-flag') + ', feliz Navidad';
        setTimeout(function () { b.classList.remove('pick'); }, 1200);
      });
    });
  }

  /* ---------- hours, location, footer ---------- */
  function parseDur(t) {
    var m = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*(?:–|-|to)\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i.exec(t || '');
    if (!m) return null;
    var s = (parseInt(m[1], 10) % 12) + (m[2].toUpperCase() === 'PM' ? 12 : 0);
    var e = (parseInt(m[3], 10) % 12) + (m[4].toUpperCase() === 'PM' ? 12 : 0);
    var d = (e - s + 24) % 24;
    return d === 0 ? 24 : d;
  }
  function initHours() {
    var list = $('[data-hours]');
    var closed = $('[data-closed]');
    if (list && NB.hours && NB.hours.length) {
      var durs = NB.hours.map(function (h) { return parseDur(h.time); });
      var max = Math.max.apply(null, durs.map(function (d) { return d || 0; })) || 1;
      list.innerHTML = '';
      NB.hours.forEach(function (h, i) {
        var li = document.createElement('li');
        li.className = 'tide-row';
        li.style.setProperty('--w', durs[i] ? (durs[i] / max).toFixed(3) : '1');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var b = document.createElement('span'); b.className = 'tbar'; b.appendChild(document.createElement('i'));
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(b); li.appendChild(t);
        list.appendChild(li);
      });
    }
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  }
  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }

  safe(initHours);
  safe(initCountdown);
  safe(initConch);
  safe(initNav);
  safe(initReserve);
  safe(initFlags);
  safe(initLocation);
  safe(initShells);
  safe(initReveal);
  if (window.__nbFs) { clearTimeout(window.__nbFs); }
  if (reduce) { root.classList.add('failsafe'); }
})();
