/* Noche Buena, patchwork quilt. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function rand(n) { return Math.floor(Math.random() * n); }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var root = $('[data-countdown]');
    if (!root) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var units = $('[data-cd-units]', root);
    var msg = $('[data-cd-msg]', root);
    var dateEl = $('[data-open-date]', root);
    var label = $('.cd-label', root);
    var els = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { els[k] = $('[data-cd="' + k + '"]', root); });
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Date(open).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
      } catch (e) { dateEl.textContent = ''; }
    }
    var timer = null;
    function tick() {
      var now = Date.now();
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        var d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
        if (els.d) els.d.textContent = pad(d);
        if (els.h) els.h.textContent = pad(h);
        if (els.m) els.m.textContent = pad(m);
        if (els.s) els.s.textContent = pad(s);
      } else {
        if (units) units.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) {
          msg.hidden = false;
          if (now < close) { msg.textContent = 'Now Open'; if (label) label.textContent = 'Tonight'; }
          else { msg.textContent = 'See you next Navidad'; if (label) label.textContent = 'Gracias'; }
        }
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else { tick(); if (!timer && Date.now() < open) timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- quilt patches ---------- */
  var KINDS = 7, WAYS = 6;
  function makePatch(k, c) {
    var el = document.createElement('span');
    el.className = 'pt cw' + c;
    el._k = k; el._c = c;
    el.innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><use href="#p' + k + '"/></svg>';
    return el;
  }
  function paint(el) {
    el.className = el.className.replace(/\bcw\d\b/, 'cw' + el._c);
    var u = el.querySelector('use');
    if (u) u.setAttribute('href', '#p' + el._k);
  }
  function advance(el) {
    el._k = (el._k + 1) % KINDS;
    if (el._k === 0) el._c = (el._c + 1) % WAYS;
    paint(el);
  }
  function flip(el, done) {
    if (el._busy) return;
    el._busy = true;
    el.classList.add('flip');
    setTimeout(function () { advance(el); el.classList.remove('flip'); }, 125);
    setTimeout(function () { el._busy = false; if (done) done(); }, 260);
  }

  function fillGrid(host, size, opts) {
    if (!host) return;
    host.innerHTML = '';
    var w = host.clientWidth || window.innerWidth;
    var h = host.clientHeight || window.innerHeight;
    var cols = Math.ceil(w / size) + 1, rows = Math.ceil(h / size) + 1;
    var cx = (cols - 1) / 2, cy = (rows - 1) / 2;
    var frag = document.createDocumentFragment();
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var p = makePatch(rand(KINDS), rand(WAYS));
        var dist = opts.center ? Math.sqrt((c - cx) * (c - cx) + (r - cy) * (r - cy)) : (c + r) * 0.7;
        p.style.setProperty('--dl', Math.min(1100, Math.round(dist * 55)) + 'ms');
        if (opts.tap) p.addEventListener('click', function (e) { flip(e.currentTarget); });
        frag.appendChild(p);
      }
    }
    host.appendChild(frag);
  }

  function initSplash() {
    var host = $('[data-quilt-bg]');
    if (!host) return;
    function build() { fillGrid(host, 64, { center: true, tap: true }); }
    build();
    var lastW = window.innerWidth, t = null;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(build, 200);
    });
  }

  function initHeroQuilt() {
    var host = $('[data-hero-quilt]');
    if (!host) return;
    function build() { fillGrid(host, 56, { center: false, tap: false }); }
    build();
    var lastW = window.innerWidth, t = null;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(build, 250);
    });
  }

  /* ---------- the signature: piece your own block ---------- */
  function initBlock() {
    var host = $('[data-block]');
    if (!host) return;
    var status = $('[data-block-status]');
    var loom = host.parentNode;
    var turned = {};
    var count = 0;
    var cells = [];
    for (var i = 0; i < 25; i++) {
      (function (idx) {
        var p = makePatch((idx * 3 + 1) % KINDS, (idx + (idx % 5)) % WAYS);
        p.setAttribute('role', 'button');
        p.setAttribute('tabindex', '0');
        p.setAttribute('aria-label', 'Quilt patch ' + (idx + 1) + ', tap to turn');
        function go() {
          flip(p);
          if (!turned[idx]) {
            turned[idx] = true; count++;
            update();
          }
        }
        p.addEventListener('click', go);
        p.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
        });
        cells.push(p);
        host.appendChild(p);
      })(i);
    }
    function update() {
      if (!status) return;
      if (count >= 25) {
        status.textContent = 'Block complete. Your patchwork is sewn into the holiday quilt.';
        loom.classList.add('done');
        loom.classList.add('stitched');
      } else {
        status.textContent = 'Patches turned: ' + count + ' of 25';
      }
    }
    var shuffle = $('[data-shuffle]');
    if (shuffle) shuffle.addEventListener('click', function () {
      loom.classList.remove('stitched');
      cells.forEach(function (p, i) {
        setTimeout(function () {
          p._k = rand(KINDS); p._c = rand(WAYS);
          p.classList.add('flip');
          setTimeout(function () { paint(p); p.classList.remove('flip'); }, 125);
        }, i * 22);
      });
    });
    var stitch = $('[data-stitch]');
    if (stitch) stitch.addEventListener('click', function () {
      loom.classList.remove('stitched');
      void loom.offsetWidth;
      loom.classList.add('stitched');
      if (status && count < 25) status.textContent = 'Stitched. Turn every patch to finish the block (' + count + ' of 25).';
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours) {
      var today = '';
      try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }).toLowerCase(); } catch (e) {}
      var ways = [0, 1, 2, 4], kinds = [6, 1, 0, 3];
      NB.hours.forEach(function (h, i) {
        var li = document.createElement('li');
        li.className = 'hp cw' + ways[i % 4] + (String(h.day).toLowerCase() === today ? ' today' : '');
        li.setAttribute('data-reveal', '');
        li.style.setProperty('--d', (i * 60) + 'ms');
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 60 60'); svg.setAttribute('aria-hidden', 'true');
        var use = document.createElementNS(ns, 'use');
        use.setAttribute('href', '#p' + kinds[i % 4]);
        svg.appendChild(use);
        var em = document.createElement('em'); em.textContent = 'Today';
        var b = document.createElement('b'); b.textContent = h.day;
        var sp = document.createElement('span'); sp.textContent = h.time;
        li.appendChild(svg); li.appendChild(em); li.appendChild(b); li.appendChild(sp);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed) closed.textContent = NB.closedLine || '';
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('[data-address]'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var pk = $('[data-package-list]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    $$('[data-map]').forEach(function (m) {
      if (!q) { m.hidden = true; return; }
      m.href = m.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      m.target = '_blank'; m.rel = 'noopener'; m.hidden = false;
    });
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; ig.target = '_blank'; ig.rel = 'noopener'; }
      else ig.hidden = true;
    }
    $$('[data-reserve-link]').forEach(function (a2) {
      if (NB.reserveUrl) { a2.href = NB.reserveUrl; a2.setAttribute('data-live', '1'); }
    });
    $$('[data-inquire]').forEach(function (a2) {
      if (NB.email) { a2.href = 'mailto:' + NB.email; a2.setAttribute('data-live', '1'); }
    });
    $$('[data-card-btn]').forEach(function (a2) {
      a2.addEventListener('click', function (e) {
        if (a2.getAttribute('data-live')) return;
        e.preventDefault();
        var note = a2.parentNode ? $('[data-soon]', a2.parentNode) : null;
        if (note) note.hidden = false;
      });
    });
  }

  initCountdown();
  initSplash();
  initHeroQuilt();
  initFacts();
  initBlock();
  initMenu();
  initReveal();
})();
