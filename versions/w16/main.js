/* Noche Buena w16 "El Coctel" - shared by splash and home. Every block is guarded. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the rest of the page alive */ } }

  /* pause loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- config: reserve + inquire + hours + location ---------- */
  safe(function () {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('.coaster');
          var msg = card && $('.soon', card);
          if (msg) { msg.textContent = 'Reservations open soon.'; msg.hidden = false; }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else if (a.closest('.coaster')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var msg = $('.soon', a.closest('.coaster'));
          if (msg) { msg.textContent = 'Inquiries open soon.'; msg.hidden = false; }
        });
      }
    });
  });

  function durFrac(t) {
    var m = String(t).match(/(\d{1,2})(?::\d\d)?\s*([AaPp][Mm])\s*[–—-]\s*(\d{1,2})(?::\d\d)?\s*([AaPp][Mm])/);
    if (!m) { return 1; }
    function h24(h, ap) { return (parseInt(h, 10) % 12) + (ap.toLowerCase() === 'pm' ? 12 : 0); }
    var d = (h24(m[3], m[4]) - h24(m[1], m[2]) + 24) % 24;
    return Math.max(0.25, Math.min(1, d / 9));
  }

  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'hr rv';
        li.style.setProperty('--w', durFrac(h.time).toFixed(2));
        var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
        var b = document.createElement('span'); b.className = 'bar';
        b.appendChild(document.createElement('i'));
        li.appendChild(d); li.appendChild(t); li.appendChild(b);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  });

  safe(function () {
    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var a = $('[data-address]'); if (a && NB.address) { a.textContent = NB.address; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var am = $('[data-maps="apple"]'), gm = $('[data-maps="google"]');
    if (q && am) { am.href = 'https://maps.apple.com/?q=' + q; am.hidden = false; }
    if (q && gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gm.hidden = false; }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    var wraps = $$('[data-cd-wrap]'), labels = $$('[data-cd-label]'), stats = $$('[data-open-status]');
    var units = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { units[k] = $$('[data-cd="' + k + '"]'); });

    function fmt(d) {
      try {
        var tz = 'America/New_York';
        var day = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric' }).format(d);
        var tm = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(d).replace(':00', '');
        return day + ' · ' + tm;
      } catch (e) { return ''; }
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function set(list, txt) { list.forEach(function (el) { el.textContent = txt; }); }
    var timer = 0;

    function tick() {
      var now = Date.now(), mode;
      if (now < open.getTime()) { mode = 'before'; }
      else if (isNaN(close.getTime()) || now < close.getTime()) { mode = 'open'; }
      else { mode = 'after'; }
      wraps.forEach(function (w) { w.hidden = mode !== 'before'; });
      if (mode === 'before') {
        var s = Math.max(0, Math.floor((open.getTime() - now) / 1000));
        set(units.d, pad(Math.floor(s / 86400)));
        set(units.h, pad(Math.floor(s % 86400 / 3600)));
        set(units.m, pad(Math.floor(s % 3600 / 60)));
        set(units.s, pad(s % 60));
        set(labels, 'Opening Night');
      } else if (mode === 'open') {
        set(labels, 'Now Open');
      } else {
        set(labels, 'See you next Navidad');
        if (timer) { clearInterval(timer); timer = 0; }
      }
      stats.forEach(function (el) {
        var bare = el.hasAttribute('data-bare');
        if (mode === 'before') { el.textContent = (bare ? '' : 'Opening night: ') + fmt(open); }
        else if (mode === 'open') { el.textContent = bare ? '' : 'Now Open'; }
        else { el.textContent = bare ? '' : 'See you next Navidad'; }
      });
    }
    tick();
    timer = setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  });

  /* ---------- nav menu ---------- */
  safe(function () {
    var burger = $('[data-burger]'), menu = $('[data-menu]');
    if (!burger || !menu) { return; }
    function setMenu(o) {
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      if (o) { menu.removeAttribute('hidden'); } else { menu.setAttribute('hidden', ''); }
    }
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  });

  /* ---------- bubbles in the hero ---------- */
  safe(function () {
    var host = $('[data-bubbles]');
    if (!host || reduce) { return; }
    for (var i = 0; i < 14; i++) {
      var b = document.createElement('span');
      var s = 6 + Math.round(Math.random() * 12);
      b.style.setProperty('--x', (3 + Math.random() * 94).toFixed(1) + '%');
      b.style.setProperty('--s', s + 'px');
      b.style.setProperty('--t', (9 + Math.random() * 9).toFixed(1) + 's');
      b.style.setProperty('--dl', (-Math.random() * 14).toFixed(1) + 's');
      host.appendChild(b);
    }
  });

  /* ---------- reveals + glass fills ---------- */
  var io = null;
  safe(function () {
    var rv = $$('.rv'), fills = $$('.gl, .fillgl');
    function fill(el) { el.style.setProperty('--f', el.getAttribute('data-f') || '.8'); }
    if (!('IntersectionObserver' in window)) {
      rv.forEach(function (el) { el.classList.add('in'); });
      fills.forEach(fill);
      return;
    }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var el = en.target;
        if (el.classList.contains('rv')) { el.classList.add('in'); }
        if (el.hasAttribute('data-f')) { fill(el); }
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    fills.forEach(function (el) { io.observe(el); });
  });

  /* ---------- clink: tap a glass ---------- */
  safe(function () {
    $$('.gl, .coupe-btn').forEach(function (g) {
      var t = 0;
      g.addEventListener('click', function () {
        g.classList.remove('clink');
        void g.offsetWidth;
        g.classList.add('clink');
        clearTimeout(t);
        t = setTimeout(function () { g.classList.remove('clink'); }, 700);
      });
    });
  });

  /* ---------- the recipe glass fills as you scroll ---------- */
  safe(function () {
    var rec = $('[data-recipe]');
    if (!rec) { return; }
    var g = $('.bigg', rec), items = $$('.ingr li', rec), queued = false;
    function upd() {
      queued = false;
      var r = rec.getBoundingClientRect(), vh = window.innerHeight || 800;
      var p = (vh * 0.82 - r.top) / Math.max(1, r.height);
      p = Math.max(0, Math.min(1, p));
      if (g) { g.style.setProperty('--f', p.toFixed(3)); }
      items.forEach(function (li, i) {
        li.classList.toggle('lit', p >= (i + 0.4) / items.length);
      });
    }
    function req() { if (!queued) { queued = true; window.requestAnimationFrame(upd); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    upd();
  });

  /* ---------- shaker: tap to shake, then pour ---------- */
  safe(function () {
    var btn = $('[data-shaker]'), art = $('[data-mix]'), cup = $('.mcoupe'), hint = $('[data-hint]');
    if (!btn || !art || !cup) { return; }
    var busy = false;
    btn.addEventListener('click', function () {
      if (busy) { return; }
      busy = true;
      cup.style.setProperty('--f', '0');
      art.classList.add('shaking');
      if (hint) { hint.textContent = 'Shaking...'; }
      setTimeout(function () {
        art.classList.remove('shaking');
        cup.style.setProperty('--f', '.88');
        if (hint) { hint.textContent = 'Salud! Tap to shake again'; }
        busy = false;
      }, reduce ? 80 : 1000);
    });
  });

  /* ---------- done: cancel the failsafe ---------- */
  if (window.__nbFail) { clearTimeout(window.__nbFail); }
})();
