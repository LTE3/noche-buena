(function () {
  'use strict';
  window.__nb = 1;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown + status ---------- */
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function initCountdown() {
    var wrap = $('[data-cdwrap]'), msg = $('[data-state]'), status = $('[data-status]'), opens = $('[data-opens]');
    if (!NB.openingDate) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    var eD = $('[data-d]'), eH = $('[data-h]'), eM = $('[data-m]'), eS = $('[data-s]');
    if (opens) opens.textContent = fmtOpen();
    function tick() {
      var now = Date.now();
      if (now >= close || now >= open) {
        var text = now >= close ? 'See you next Navidad' : 'Now Open';
        if (wrap) wrap.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = text; }
        if (status) status.textContent = text;
        return false;
      }
      var s = Math.floor((open - now) / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (eD) eD.textContent = pad(d);
      if (eH) eH.textContent = pad(h);
      if (eM) eM.textContent = pad(m);
      if (eS) eS.textContent = pad(s);
      if (status) status.textContent = 'Opening night: ' + fmtOpen();
      return true;
    }
    if (!tick()) return;
    var t = setInterval(function () {
      if (document.hidden) return;
      if (!tick()) clearInterval(t);
    }, 1000);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- reserve + inquire ---------- */
  function goReserve() {
    var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function initReserve() {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      var key = a.getAttribute('data-reserve');
      if (!key) return;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="' + key + '"]');
        if (note) note.hidden = false;
        goReserve();
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="large"]');
        if (note) note.hidden = false;
        goReserve();
      });
    });
  }

  /* ---------- hours + location ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'day' + (h.day === today ? ' today' : '');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = 'Hosted at ' + NB.venue + (NB.area ? ', ' + NB.area : '') + '.';
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a1 = $('[data-apple]'), a2 = $('[data-google]');
      if (a1) a1.href = 'https://maps.apple.com/?q=' + q;
      if (a2) a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
  }

  /* ---------- the pins: drag, press, collect ---------- */
  function burst(host, cx, cy, n) {
    if (reduce || !host) return;
    var b = host.getBoundingClientRect();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      var a = Math.random() * Math.PI * 2, dist = 28 + Math.random() * 44;
      s.style.setProperty('--sx', (cx - b.left) + 'px');
      s.style.setProperty('--sy', (cy - b.top) + 'px');
      s.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(a) * dist + 'px');
      host.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950); })(s);
    }
  }

  function makeDraggable(el, bounds, onTap, onDrop) {
    var x = 0, y = 0, sx = 0, sy = 0, ox = 0, oy = 0, minX = 0, maxX = 0, minY = 0, maxY = 0, active = false, moved = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      active = true; moved = false; sx = e.clientX; sy = e.clientY; ox = x; oy = y;
      var b = bounds.getBoundingClientRect(), r = el.getBoundingClientRect();
      minX = ox + (b.left - r.left) + 3; maxX = ox + (b.right - r.right) - 3;
      minY = oy + (b.top - r.top) + 3; maxY = oy + (b.bottom - r.bottom) - 3;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add('lift');
    });
    el.addEventListener('pointermove', function (e) {
      if (!active) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      moved = true;
      x = Math.min(Math.max(ox + dx, Math.min(minX, maxX)), Math.max(minX, maxX));
      y = Math.min(Math.max(oy + dy, Math.min(minY, maxY)), Math.max(minY, maxY));
      el.style.setProperty('--x', x + 'px');
      el.style.setProperty('--y', y + 'px');
    });
    function end() {
      if (!active) return;
      active = false;
      el.classList.remove('lift');
      el.classList.add('drop');
      setTimeout(function () { el.classList.remove('drop'); }, 450);
      if (moved) { if (onDrop) onDrop(el); } else if (onTap) onTap(el);
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el._reset = function () {
      x = 0; y = 0;
      el.classList.add('tidying');
      el.style.setProperty('--x', '0px');
      el.style.setProperty('--y', '0px');
      setTimeout(function () { el.classList.remove('tidying'); }, 560);
    };
  }

  function initBoard() {
    var board = $('[data-board]');
    var cap = $('[data-flagcap]'), countEl = $('[data-count]');
    if (!board) return;
    var pins = $$('.pin', board);
    var base = cap ? cap.textContent : '';
    var capTimer;
    function say(t) {
      if (!cap) return;
      cap.textContent = t;
      clearTimeout(capTimer);
      capTimer = setTimeout(function () { cap.textContent = base; }, 2600);
    }
    function recount() {
      var n = pins.filter(function (p) { return p.classList.contains('got'); }).length;
      if (countEl) countEl.textContent = String(n);
      return n;
    }
    function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    function collect(p) {
      var on = !p.classList.contains('got');
      p.classList.toggle('got', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
      var n = recount();
      var name = p.getAttribute('data-name') || '';
      var c = center(p);
      if (on) burst(board, c.x, c.y, 7);
      if (n === 9) {
        if (cap) { clearTimeout(capTimer); cap.textContent = 'Colección completa. Feliz Navidad!'; }
        board.classList.add('full');
        var bc = center(board);
        burst(board, bc.x, bc.y, 26);
        setTimeout(function () { board.classList.remove('full'); }, 1300);
      } else {
        say(on ? name + ' collected' : name);
      }
    }
    pins.forEach(function (p) {
      makeDraggable(p, board, collect, function (el) {
        var c = center(el); burst(board, c.x, c.y + 6, 4);
      });
      p.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); collect(p); }
      });
    });
    var tidy = $('[data-tidy]');
    if (tidy) tidy.addEventListener('click', function () { pins.forEach(function (p) { if (p._reset) p._reset(); }); say('All tidy'); });
  }

  function initDecor() {
    var stage = $('.stage');
    if (!stage) return;
    $$('.dp', stage).forEach(function (p) { makeDraggable(p, stage, null, null); });
  }

  /* ---------- enter: press the pin, then go ---------- */
  function initEnter() {
    var a = $('[data-enter]'); if (!a) return;
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      var href = a.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 380);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }

  initCountdown(); initNav(); initReveal(); initReserve(); initFacts();
  initBoard(); initDecor(); initEnter();
})();
