/* Noche Buena x088: sticker sheet. Shared by the entrance and home pages. */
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
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours || !NB.hours.length) { return; }
    var html = '';
    NB.hours.forEach(function (h) {
      var b = document.createElement('b'); b.textContent = h.day;
      var sp = document.createElement('span'); sp.textContent = h.time;
      html += '<li class="day rv in">' + b.outerHTML + sp.outerHTML + '</li>';
    });
    list.innerHTML = html;
    if (NB.closedLine) {
      var c = document.createElement('li'); c.className = 'closed'; c.textContent = NB.closedLine; list.appendChild(c);
    }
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

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ---------- signature: peel and stick the flag stickers ---------- */
  function initStickers() {
    var desk = $('[data-desk]');
    var els = $$('[data-sticker]');
    if (!desk || !els.length) { return; }
    var board = $('[data-board]'), countEl = $('[data-count]'), resetBtn = $('[data-reset]');
    var z = 10, states = [];

    function away(s) { return Math.abs(s.x) > 24 || Math.abs(s.y) > 24; }
    function updateCount() {
      var n = 0;
      states.forEach(function (s) { if (away(s)) { n++; } });
      if (countEl) { countEl.textContent = n + ' of 9 peeled'; }
    }
    function apply(s, lift) {
      s.el.style.transform = 'translate3d(' + s.x + 'px,' + s.y + 'px,0) rotate(' + (s.rot + (lift ? 5 : 0)) + 'deg)' + (lift ? ' scale(1.1)' : '');
    }
    function clamp(s) {
      var slot = s.el.parentNode.getBoundingClientRect(), d = desk.getBoundingClientRect();
      s.x = Math.max(d.left - slot.left + 4, Math.min(d.right - slot.right - 4, s.x));
      s.y = Math.max(d.top - slot.top + 4, Math.min(d.bottom - slot.bottom - 4, s.y));
    }
    function slap(s) {
      var f = $('.face', s.el);
      if (!f) { return; }
      f.classList.remove('slapped');
      void f.offsetWidth;
      f.classList.add('slapped');
    }
    function toBoard(s) {
      var slot = s.el.parentNode.getBoundingClientRect();
      var b = board ? board.getBoundingClientRect() : desk.getBoundingClientRect();
      var w = slot.width, h = slot.height;
      var rx = Math.random(), ry = Math.random();
      s.x = b.left + 8 + rx * Math.max(0, b.width - w - 16) - slot.left;
      s.y = b.top + 6 + ry * Math.max(0, b.height - h - 12) - slot.top;
      clamp(s);
      s.rot = s.base + (Math.random() * 14 - 7);
      s.el.style.zIndex = String(++z);
      apply(s, false);
      slap(s);
      updateCount();
    }
    function home(s) { s.x = 0; s.y = 0; s.rot = s.base; apply(s, false); slap(s); updateCount(); }

    els.forEach(function (el) {
      var base = parseFloat(el.style.getPropertyValue('--r')) || 0;
      var s = { el: el, x: 0, y: 0, rot: base, base: base };
      states.push(s);
      var dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0, pid = null;

      el.addEventListener('pointerdown', function (e) {
        if (e.button > 0) { return; }
        dragging = true; moved = false; pid = e.pointerId;
        sx = e.clientX; sy = e.clientY; ox = s.x; oy = s.y;
        try { el.setPointerCapture(pid); } catch (err) { /* ignore */ }
        el.classList.add('lifted');
        el.style.zIndex = String(++z);
        apply(s, true);
      });
      el.addEventListener('pointermove', function (e) {
        if (!dragging) { return; }
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) > 5) { moved = true; }
        if (!moved) { return; }
        s.x = ox + dx; s.y = oy + dy;
        clamp(s);
        apply(s, true);
      });
      function end() {
        if (!dragging) { return; }
        dragging = false;
        el.classList.remove('lifted');
        try { el.releasePointerCapture(pid); } catch (err) { /* ignore */ }
        if (moved) {
          s.rot = s.base + (Math.random() * 10 - 5);
          apply(s, false);
          slap(s);
          updateCount();
        } else if (away(s)) {
          home(s);
        } else {
          toBoard(s);
        }
      }
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (away(s)) { home(s); } else { toBoard(s); }
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        states.forEach(function (s, i) { setTimeout(function () { home(s); }, reduce ? 0 : i * 40); });
      });
    }
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { states.forEach(function (s) { if (away(s)) { clamp(s); apply(s, false); } }); updateCount(); }, 150);
    });
  }

  /* ---------- splash: peel the enter sticker ---------- */
  function initEnter() {
    var en = $('[data-enter]');
    if (!en) { return; }
    en.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) { return; }
      e.preventDefault();
      en.classList.add('peeling');
      var href = en.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 420);
    });
  }

  initCountdown();
  initMenu();
  initReserve();
  initHours();
  initLocation();
  initReveal();
  initStickers();
  initEnter();
  window.__nbReady = true;
})();
