/* Noche Buena x090: a red blueprint. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function scrollTo(el) { if (el && el.scrollIntoView) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }

  /* ---------- countdown ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  function initCountdown() {
    var wrap = $('[data-cd-wrap]'), status = $('[data-cd-status]');
    if (!wrap) { return; }
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    var els = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var dateEl = $('[data-open-date]');
    if (dateEl) { dateEl.textContent = fmtDate(open); }
    var iv = null;
    function tick() {
      var now = Date.now(), t = open.getTime() - now;
      if (t > 0) {
        wrap.hidden = false;
        if (status) { status.hidden = true; }
        var s = Math.floor(t / 1000);
        if (els.d) { els.d.textContent = pad(Math.floor(s / 86400)); }
        if (els.h) { els.h.textContent = pad(Math.floor((s % 86400) / 3600)); }
        if (els.m) { els.m.textContent = pad(Math.floor((s % 3600) / 60)); }
        if (els.s) { els.s.textContent = pad(s % 60); }
      } else {
        wrap.hidden = true;
        if (status) {
          status.hidden = false;
          status.textContent = (!isNaN(close.getTime()) && now >= close.getTime()) ? 'See you next Navidad' : 'Now Open';
        }
        if (iv) { clearInterval(iv); iv = null; }
      }
    }
    function start() { if (!iv) { iv = setInterval(tick, 1000); } tick(); }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (iv) { clearInterval(iv); iv = null; } } else { start(); }
    });
    start();
  }

  /* ---------- enter door ---------- */
  function initEnter() {
    var a = $('[data-enter]');
    if (!a) { return; }
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) { return; }
      e.preventDefault();
      a.classList.add('opening');
      var href = a.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 380);
    });
  }

  /* ---------- menu ---------- */
  var menuBtn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    if (!menuBtn || !menu) { return; }
    menu.hidden = !o;
    menuBtn.classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  function initMenu() {
    if (!menuBtn || !menu) { return; }
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  }

  /* ---------- reserve / inquire / hours / location ---------- */
  function showSoon(from) {
    var card = from.closest('[data-card]');
    var msg = card ? $('[data-soon]', card) : null;
    if (msg) { msg.hidden = false; return true; }
    return false;
  }
  function initReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        setMenu(false);
        if (!showSoon(a)) { scrollTo($('#reserve')); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (!showSoon(a)) { scrollTo($('#reserve')); }
      });
    });
  }

  /* "5 PM – 2 AM" -> bar width as a share of a 5 PM to 3 AM window */
  function barWidth(time) {
    var m = String(time).match(/(\d{1,2})(?::\d{2})?\s*(AM|PM)\D+(\d{1,2})(?::\d{2})?\s*(AM|PM)/i);
    if (!m) { return '70%'; }
    function h24(h, ap) { h = parseInt(h, 10) % 12; return /pm/i.test(ap) ? h + 12 : h; }
    var a = h24(m[1], m[2]), b = h24(m[3], m[4]);
    if (b <= a) { b += 24; }
    var span = Math.max(1, Math.min(10, b - a));
    return Math.round(span / 10 * 100) + '%';
  }
  function initHours() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'); li.className = 'row rv in';
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var b = document.createElement('span'); b.className = 'b';
        var i = document.createElement('i'); i.style.setProperty('--w', barWidth(h.time)); b.appendChild(i);
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(b); li.appendChild(t); list.appendChild(li);
      });
    }
    var c = $('[data-closed]');
    if (c) { if (NB.closedLine) { c.textContent = NB.closedLine; } else { c.hidden = true; } }
  }
  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) { v.textContent = NB.venue; }
    if (a && NB.address) { a.textContent = NB.address; }
    if (ar && NB.area) { ar.textContent = NB.area; }
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), g = $('[data-google]', maps);
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
      maps.hidden = false;
    }
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* ---------- reveals + line drawing ---------- */
  function initReveal() {
    var items = $$('.rv'), draws = $$('[data-draw]');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (i) { i.classList.add('in'); });
      draws.forEach(function (i) { i.classList.add('drawn'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          if (e.target.hasAttribute('data-draw')) { e.target.classList.add('drawn'); }
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (i) { io.observe(i); });
    draws.forEach(function (i) { if (!i.classList.contains('rv')) { io.observe(i); } });
  }

  /* ---------- signature: the floor plan reads out room by room ---------- */
  var ROOMS = {
    1: ['Main room', 'Upstairs is the main room, loud, warm, and dressed for the holidays. Flags, farolitos, and Christmas decor from across Latin America.'],
    2: ['The bar', 'Holiday cocktails and zero-proof options. Come for the cocktails, stay for the culture.'],
    3: ['Salsa floor', 'On salsa nights, the floor belongs to the dancers. Live rhythm, open floor, beginners welcome. Nights to be announced.'],
    4: ['Hidden speakeasy', 'Downstairs, a hidden holiday speakeasy keeps things low and candlelit. Host your familia here, limited nights.']
  };
  function initPlan() {
    var plan = $('[data-plan]'), legend = $('[data-legend]'), call = $('[data-callout]');
    if (!plan || !call) { return; }
    var zones = $$('.z', plan), legs = legend ? $$('.leg', legend) : [];
    function pick(id) {
      var r = ROOMS[id];
      if (!r) { return; }
      zones.forEach(function (z) { z.classList.toggle('on', z.getAttribute('data-z') === String(id)); });
      legs.forEach(function (l) {
        var on = l.getAttribute('data-z') === String(id);
        l.classList.toggle('on', on);
        l.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      call.innerHTML = '';
      var art = document.createElement('article');
      var h = document.createElement('h3'); h.textContent = r[0];
      var p = document.createElement('p'); p.textContent = r[1];
      art.appendChild(h); art.appendChild(p);
      if (id === 1 || id === 4) {
        var a = document.createElement('a');
        a.className = 'btn sm'; a.href = '#reserve'; a.setAttribute('data-reserve', '');
        a.textContent = id === 1 ? 'Reserve upstairs' : 'Reserve downstairs';
        if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); }
        else { a.addEventListener('click', function (e) { e.preventDefault(); scrollTo($('#reserve')); }); }
        art.appendChild(a);
      }
      call.appendChild(art);
    }
    zones.forEach(function (z) {
      var id = parseInt(z.getAttribute('data-z'), 10);
      z.addEventListener('click', function () { pick(id); });
      z.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); }
      });
    });
    legs.forEach(function (l) {
      l.addEventListener('click', function () { pick(parseInt(l.getAttribute('data-z'), 10)); });
    });
  }

  initCountdown();
  initEnter();
  initMenu();
  initReserve();
  initHours();
  initLocation();
  initReveal();
  initPlan();
  window.__nbReady = true;
})();
