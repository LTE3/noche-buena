/* Noche Buena x048: the curiosity cabinet. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var D = document, R = D.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- facts from config ---------- */
  safe(function () {
    $$('[data-nb]').forEach(function (el) {
      var k = el.getAttribute('data-nb');
      if (NB[k]) el.textContent = NB[k];
    });
    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      hrs.innerHTML = NB.hours.map(function (h, i) {
        return '<div class="icard rv" style="--d:' + (i * 0.06).toFixed(2) + 's"><span class="tab">' + esc(String(h.day).slice(0, 3).toUpperCase()) + '</span><span class="d">' + esc(h.day) + '</span><span class="t">' + esc(h.time) + '</span></div>';
      }).join('');
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var q = NB.mapsQuery;
    $$('[data-map]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      var enc = encodeURIComponent(q);
      a.href = a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + enc : 'https://www.google.com/maps/search/?api=1&query=' + enc;
      a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    $$('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    var pl = $('[data-package-list]');
    if (pl && NB.packageIncludes && NB.packageIncludes.length) {
      pl.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
  });

  /* ---------- reserve buttons ---------- */
  safe(function () {
    function soon(a) {
      var card = a.closest('[data-card]');
      var s = card && $('[data-soon]', card);
      if (s) s.hidden = false;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); }
      });
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var nums = $$('[data-cd]');
    if (!nums.length) return;
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var dateEl = $('[data-cd-date]');
    if (dateEl && !isNaN(o)) {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      dateEl.textContent = f.format(new Date(o)) + ' ET';
    }
    var cur = '', timer = 0;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      var st = (isNaN(o) || now < o) ? 'before' : ((isNaN(c) || now < c) ? 'open' : 'closed');
      if (st !== cur) {
        cur = st;
        $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== st; });
      }
      if (st === 'before' && !isNaN(o)) {
        var t = Math.max(0, Math.floor((o - now) / 1000));
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        nums.forEach(function (el) {
          var k = el.getAttribute('data-cd');
          var s = k === 'd' ? String(v.d) : pad(v[k]);
          if (el.textContent !== s) el.textContent = s;
        });
      }
    }
    function start() { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    D.addEventListener('visibilitychange', function () { if (D.hidden) clearInterval(timer); else start(); });
    start();
  });

  /* ---------- menu ---------- */
  safe(function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('click', function (e) { if (!panel.contains(e.target)) set(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* ---------- reveals ---------- */
  safe(function () {
    var items = $$('.rv');
    function all() { items.forEach(function (el) { el.classList.add('in'); }); }
    if (reduce || !('IntersectionObserver' in window)) { all(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  });

  /* ---------- splash: the cabinet opens, then you walk in ---------- */
  safe(function () {
    var doors = $('[data-doors]'), go = $('[data-enter]');
    if (!doors || !go) return;
    var busy = false;
    go.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (busy) return;
      busy = true;
      doors.classList.add('open');
      setTimeout(function () { window.location.href = go.getAttribute('href'); }, 700);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { busy = false; doors.classList.remove('open'); }
    });
  });

  /* ---------- hero cubbies: pick a flag off the shelf ---------- */
  safe(function () {
    var cubs = $$('.cub'), strip = $('[data-strip]');
    if (!cubs.length) return;
    var base = strip ? strip.textContent : '';
    cubs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var on = !b.classList.contains('sel');
        cubs.forEach(function (o) { o.classList.remove('sel'); o.setAttribute('aria-pressed', 'false'); });
        if (on) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); }
        if (strip) {
          strip.textContent = on ? 'No. ' + (i < 9 ? '0' : '') + (i + 1) + ', ' + b.getAttribute('data-cub') : base;
        }
      });
    });
  });

  /* ---------- about drawers ---------- */
  safe(function () {
    $$('[data-drawer]').forEach(function (dw) {
      var fr = $('.dw-front', dw);
      if (!fr) return;
      fr.addEventListener('click', function () {
        var open = !dw.classList.contains('open');
        dw.classList.toggle('open', open);
        fr.setAttribute('aria-expanded', open ? 'true' : 'false');
        var h = $('.dw-hint', fr);
        if (h) h.textContent = open ? 'Push to close' : 'Pull to open';
      });
    });
  });

  /* ---------- reserve drawers (trays hidden only when JS runs) ---------- */
  safe(function () {
    $$('.rdw').forEach(function (rd) {
      var tray = $('[data-tray]', rd), pb = $('.pullbtn', rd);
      if (!tray || !pb) return;
      tray.hidden = true;
      pb.hidden = false;
      var label = $('span', pb);
      pb.addEventListener('click', function () {
        var open = tray.hidden;
        tray.hidden = !open;
        rd.classList.toggle('pulled', open);
        pb.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (label) label.textContent = open ? 'Push to close' : 'Pull to see inside';
      });
    });
  });
})();
