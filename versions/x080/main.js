/* Noche Buena, bobbin lace. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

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
        if (els.d) els.d.textContent = pad(Math.floor(t / 86400));
        if (els.h) els.h.textContent = pad(Math.floor((t % 86400) / 3600));
        if (els.m) els.m.textContent = pad(Math.floor((t % 3600) / 60));
        if (els.s) els.s.textContent = pad(t % 60);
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

  /* ---------- lace medallions, drawn thread by thread ---------- */
  function P(a, r) { return (200 + r * Math.cos(a)).toFixed(1) + ' ' + (200 + r * Math.sin(a)).toFixed(1); }
  function buildLace(svg, kind) {
    var small = kind === 'small';
    var n = small ? 10 : 12;
    var step = Math.PI * 2 / n;
    var layers = small ? 3 : 4;
    var gap = small ? 44 : 38;
    var frag = document.createDocumentFragment();
    function path(d, cls, dl) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('pathLength', '1');
      p.setAttribute('class', cls);
      p.style.setProperty('--dl', Math.round(dl) + 'ms');
      frag.appendChild(p);
    }
    function pearl(a, r, rad, dl) {
      var c = document.createElementNS(NS, 'circle');
      var xy = P(a, r).split(' ');
      c.setAttribute('cx', xy[0]); c.setAttribute('cy', xy[1]); c.setAttribute('r', rad);
      c.style.setProperty('--dl', Math.round(dl) + 'ms');
      frag.appendChild(c);
    }
    var i, k;
    path('M8 200A192 192 0 1 1 392 200A192 192 0 1 1 8 200', 'l1', 0);
    path('M15 200A185 185 0 1 1 385 200A185 185 0 1 1 15 200', 'l2', 120);
    for (i = 0; i < n * 3; i++) pearl(i * step / 3, 196, 2.3, 250 + i * 14);
    for (k = 0; k < layers; k++) {
      var R = 174 - k * gap;
      var off = (k % 2) * step / 2;
      for (i = 0; i < n; i++) {
        var a0 = off + i * step, a1 = a0 + step;
        var dl = 300 + k * 300 + i * 30;
        path('M' + P(a0, R) + ' Q' + P((a0 + a1) / 2, R - (small ? 52 : 46)) + ' ' + P(a1, R), 'l' + (k % 3 + 1), dl);
        pearl(a0, R, 2.4, dl + 500);
      }
    }
    for (i = 0; i < n; i++) {
      var a = i * step;
      path('M' + P(a, 174) + ' L' + P(a, 174 - (layers - 1) * gap), 'l3', 700 + i * 30);
    }
    for (i = 0; i < n; i++) {
      var b = i * step;
      path('M' + P(b, 16) + ' C' + P(b - step * 0.55, 60) + ' ' + P(b - step * 0.4, 100) + ' ' + P(b, 124) +
        ' C' + P(b + step * 0.4, 100) + ' ' + P(b + step * 0.55, 60) + ' ' + P(b, 16), 'l1', 1200 + i * 45);
    }
    path('M190 200A10 10 0 1 1 210 200A10 10 0 1 1 190 200', 'l2', 1700);
    pearl(0, 0, 3.4, 1900);
    svg.appendChild(frag);
  }
  function initLace() {
    $$('[data-lace]').forEach(function (svg) { buildLace(svg, svg.getAttribute('data-lace')); });
  }

  /* ---------- the signature: the lace pillow ---------- */
  function initPillow() {
    var cv = $('[data-pillow]');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var pillow = cv.parentNode;
    var status = $('[data-pstatus]');
    var folds = 8;
    var pins = [];
    var segs = [];
    var running = [];
    var raf = 0, last = 0;
    var size = 0, dpr = 1;
    var colors = ['#f3d78a', '#d9a441', '#f6e7cf'];
    var autoTimer = null, autoStarted = false, userTouched = false;

    function setStatus() {
      if (!status) return;
      status.textContent = 'Pins set: ' + pins.length + (segs.length ? ' • Threads: ' + segs.length : '');
    }
    function toPx(x, y) { var h = size * dpr / 2; return [h + x * h, h + y * h]; }
    function copies(x, y, fn) {
      for (var k = 0; k < folds; k++) {
        var th = k * Math.PI * 2 / folds, c = Math.cos(th), s = Math.sin(th);
        for (var m = 0; m < 2; m++) {
          var xx = m ? -x : x;
          fn(xx * c - y * s, xx * s + y * c);
        }
      }
    }
    function qpt(seg, t) {
      var A = pins[seg.a], B = pins[seg.b];
      var cx = (A.x + B.x) * 0.5 * 0.4, cy = (A.y + B.y) * 0.5 * 0.4;
      var u = 1 - t;
      return { x: u * u * A.x + 2 * u * t * cx + t * t * B.x, y: u * u * A.y + 2 * u * t * cy + t * t * B.y };
    }
    function drawPart(seg, t0, t1) {
      var steps = Math.max(2, Math.ceil((t1 - t0) * 28));
      var pts = [];
      for (var i = 0; i <= steps; i++) pts.push(qpt(seg, t0 + (t1 - t0) * i / steps));
      ctx.strokeStyle = colors[seg.idx % 3];
      ctx.lineWidth = 1.4 * dpr;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var k = 0; k < folds; k++) {
        var th = k * Math.PI * 2 / folds, c = Math.cos(th), s = Math.sin(th);
        for (var m = 0; m < 2; m++) {
          for (var j = 0; j < pts.length; j++) {
            var xx = m ? -pts[j].x : pts[j].x, yy = pts[j].y;
            var p = toPx(xx * c - yy * s, xx * s + yy * c);
            if (j === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
          }
        }
      }
      ctx.stroke();
    }
    function drawPin(pin) {
      ctx.fillStyle = '#f3d78a';
      ctx.beginPath();
      copies(pin.x, pin.y, function (x, y) {
        var p = toPx(x, y);
        ctx.moveTo(p[0] + 2.4 * dpr, p[1]);
        ctx.arc(p[0], p[1], 2.4 * dpr, 0, Math.PI * 2);
      });
      ctx.fill();
    }
    function renderAll() {
      if (!size) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = 'rgba(217,164,65,.35)';
      ctx.lineWidth = 1 * dpr;
      ctx.setLineDash([2 * dpr, 5 * dpr]);
      ctx.beginPath();
      ctx.arc(cv.width / 2, cv.height / 2, cv.width * 0.46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      segs.forEach(function (s) { drawPart(s, 0, 1); });
      pins.forEach(drawPin);
    }
    function resize() {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.round(r.width);
      cv.width = size * dpr;
      cv.height = size * dpr;
      renderAll();
    }
    function frame(now) {
      raf = 0;
      var dt = Math.min(64, now - last);
      last = now;
      for (var i = running.length - 1; i >= 0; i--) {
        var it = running[i];
        var t1 = Math.min(1, it.t + dt / 380);
        if (segs.indexOf(it.seg) !== -1) drawPart(it.seg, it.t, t1);
        it.t = t1;
        if (t1 >= 1) running.splice(i, 1);
      }
      if (running.length) raf = requestAnimationFrame(frame);
    }
    function addPin(x, y, instant) {
      pins.push({ x: x, y: y });
      var pin = pins[pins.length - 1];
      drawPin(pin);
      if (pins.length > 1) {
        var seg = { a: pins.length - 2, b: pins.length - 1, idx: segs.length };
        segs.push(seg);
        if (instant || reduce) drawPart(seg, 0, 1);
        else {
          running.push({ seg: seg, t: 0 });
          if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
        }
      }
      setStatus();
    }
    function snap(x, y) {
      var r = Math.sqrt(x * x + y * y);
      if (r > 0.92) { x *= 0.92 / r; y *= 0.92 / r; r = 0.92; }
      var ang = Math.atan2(y, x);
      var as = Math.PI * 2 / 48;
      ang = Math.round(ang / as) * as;
      r = Math.max(0.1, Math.round(r / 0.08) * 0.08);
      return { x: r * Math.cos(ang), y: r * Math.sin(ang) };
    }
    function stopAuto() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } }
    cv.addEventListener('click', function (e) {
      var rc = cv.getBoundingClientRect();
      if (!rc.width) return;
      stopAuto();
      userTouched = true;
      pillow.classList.add('used');
      var p = snap(((e.clientX - rc.left) / rc.width) * 2 - 1, ((e.clientY - rc.top) / rc.height) * 2 - 1);
      var lp = pins[pins.length - 1];
      if (lp && Math.abs(lp.x - p.x) < 0.001 && Math.abs(lp.y - p.y) < 0.001) return;
      addPin(p.x, p.y, false);
    });

    function setFolds(n) {
      folds = n;
      $$('[data-folds]').forEach(function (b) { b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-folds'), 10) === n)); });
      renderAll();
    }
    $$('[data-folds]').forEach(function (b) {
      b.addEventListener('click', function () { stopAuto(); setFolds(parseInt(b.getAttribute('data-folds'), 10)); });
    });
    var undo = $('[data-undo]');
    if (undo) undo.addEventListener('click', function () {
      stopAuto();
      if (!pins.length) return;
      pins.pop();
      if (segs.length && segs[segs.length - 1].b >= pins.length) segs.pop();
      running = [];
      renderAll();
      setStatus();
    });
    var clear = $('[data-clear]');
    if (clear) clear.addEventListener('click', function () {
      stopAuto();
      pins = []; segs = []; running = [];
      pillow.classList.remove('used');
      renderAll();
      setStatus();
    });

    /* a demonstration weave that plays once when the pillow comes into view */
    var demo = [[0.8, 0], [0.48, 12], [0.84, 22.5], [0.32, 30], [0.72, 45], [0.2, 52.5], [0.64, 60], [0.88, 7.5], [0.4, -7.5], [0.76, -15], [0.56, 30], [0.84, 0]];
    function play(i) {
      if (userTouched || i >= demo.length) return;
      var d = demo[i], a = d[1] * Math.PI / 180;
      addPin(d[0] * Math.cos(a), d[0] * Math.sin(a), false);
      autoTimer = setTimeout(function () { play(i + 1); }, 480);
    }
    function startAuto() {
      if (autoStarted) return;
      autoStarted = true;
      if (reduce) { demo.forEach(function (d) { var a = d[1] * Math.PI / 180; addPin(d[0] * Math.cos(a), d[0] * Math.sin(a), true); }); return; }
      play(0);
    }
    resize();
    setStatus();
    window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { startAuto(); io.disconnect(); } });
      }, { threshold: 0.55 });
      io.observe(pillow);
    } else startAuto();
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
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        if (String(h.day).toLowerCase() === today) li.className = 'today';
        var b = document.createElement('b'); b.textContent = h.day;
        var lead = document.createElement('i'); lead.className = 'lead'; lead.setAttribute('aria-hidden', 'true');
        var sp = document.createElement('span'); sp.textContent = h.time;
        li.appendChild(b); li.appendChild(lead); li.appendChild(sp);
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
  initLace();
  initFacts();
  initPillow();
  initMenu();
  initReveal();
})();
