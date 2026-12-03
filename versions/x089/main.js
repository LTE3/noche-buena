/* Noche Buena x089: a child's letter to Santa. Shared by the entrance and home pages. */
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
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'); li.className = 'day';
        var b = document.createElement('b'); b.textContent = h.day;
        var sp = document.createElement('span'); sp.textContent = h.time;
        li.appendChild(b); li.appendChild(sp); list.appendChild(li);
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

  /* ---------- signature: scribble the flags into colour ---------- */
  function initColour() {
    var boxes = $$('[data-fb]');
    if (!boxes.length) { return; }
    var W = 240, H = 160, done = 0, total = boxes.length, finishers = [];
    var scoreEl = $('[data-score]');
    function score() {
      if (!scoreEl) { return; }
      scoreEl.textContent = done >= total ? 'All nine coloured in. Santa is proud!' : done + ' of ' + total + ' coloured in';
    }
    function rand(a, b) { return a + Math.random() * (b - a); }

    boxes.forEach(function (box) {
      var cv = $('canvas', box);
      if (!cv || !cv.getContext) { return; }
      var ctx = cv.getContext('2d');
      if (!ctx) { return; }
      cv.width = W; cv.height = H;
      ctx.fillStyle = '#8c8c8c';
      ctx.fillRect(0, 0, W, H);
      var finished = false, down = false, last = null, moves = 0, pid = null;

      function pt(e) {
        var r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * W / (r.width || 1), y: (e.clientY - r.top) * H / (r.height || 1) };
      }
      function scribble(a, b) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (var i = 0; i < 3; i++) {
          ctx.lineWidth = rand(18, 32);
          ctx.beginPath();
          ctx.moveTo(a.x + rand(-4, 4), a.y + rand(-4, 4));
          ctx.lineTo(b.x + rand(-4, 4), b.y + rand(-4, 4));
          ctx.stroke();
        }
      }
      function coverage() {
        var d;
        try { d = ctx.getImageData(0, 0, W, H).data; } catch (err) { return 0; }
        var n = 0, t = 0;
        for (var i = 3; i < d.length; i += 16) { t++; if (d[i] < 40) { n++; } }
        return t ? n / t : 0;
      }
      function finish() {
        if (finished) { return; }
        finished = true;
        box.classList.add('done');
        done++;
        score();
      }
      finishers.push(finish);

      cv.addEventListener('pointerdown', function (e) {
        if (finished || e.button > 0) { return; }
        down = true; pid = e.pointerId; moves = 0;
        try { cv.setPointerCapture(pid); } catch (err) { /* ignore */ }
        last = pt(e);
        scribble(last, { x: last.x + 1, y: last.y + 1 });
      });
      cv.addEventListener('pointermove', function (e) {
        if (!down || finished) { return; }
        var p = pt(e);
        scribble(last, p);
        last = p;
        moves++;
        if (moves % 18 === 0 && coverage() > 0.55) { finish(); }
      });
      function up() {
        if (!down) { return; }
        down = false;
        try { cv.releasePointerCapture(pid); } catch (err) { /* ignore */ }
        if (!finished && coverage() > 0.55) { finish(); }
      }
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', up);
    });

    var all = $('[data-colour-all]');
    if (all) {
      all.addEventListener('click', function () {
        finishers.forEach(function (f, i) { setTimeout(f, reduce ? 0 : i * 90); });
      });
    }
    score();
  }

  initCountdown();
  initMenu();
  initReserve();
  initHours();
  initLocation();
  initReveal();
  initColour();
  window.__nbReady = true;
})();
