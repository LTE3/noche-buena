/* Noche Buena: wall of sequins. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { if (window.console && console.warn) console.warn('nb:', e); } }

  /* ---------------------------------------------------------------- the wall */
  var wallApi = null;

  function initWall() {
    var cv = $('#wall');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var mc = document.createElement('canvas');
    var mx = mc.getContext('2d', { willReadFrequently: true });
    if (!ctx || !mx) return;
    var wmEls = $$('[data-wm]');

    var RED = ['#a10f26', '#b3122b', '#8c0b20', '#c0152e', '#970d24'];
    var RED_LIT = ['#ff4a5f', '#ee2a45', '#ff7083', '#f5385a', '#ff5a6e'];
    var GOLD_DIM = ['#8a6420', '#7a5619', '#96702a', '#6e4d16', '#82601f'];
    var GOLD_LIT = ['#f7d98b', '#e9b44c', '#f2c866', '#ffe7a6', '#dba340'];
    var FLIP = 0.3;

    var W = 0, H = 0, cell = 9, cols = 0, rows = 0, N = 0, dpr = 1;
    var F, T, B, S, M, Pk, PU, G, ST, IA;
    var act = [], pokeList = [], glints = 0, gt = 0, last = 0;
    var ready = false, maskHad = false, lastW = 0;

    function clientW() { return document.documentElement.clientWidth || window.innerWidth; }

    function build() {
      W = clientW();
      H = window.innerHeight + 120;
      var target = W < 600 ? 9 : (W < 1100 ? 12 : 15);
      cols = Math.max(10, Math.round(W / target));
      cell = W / cols;
      rows = Math.ceil(H / cell);
      N = cols * rows;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(rows * cell * dpr);
      cv.style.width = W + 'px';
      cv.style.height = (rows * cell) + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      F = new Float32Array(N); T = new Uint8Array(N); B = new Uint8Array(N); S = new Uint8Array(N);
      M = new Uint8Array(N); Pk = new Uint8Array(N); PU = new Float64Array(N);
      G = new Float32Array(N); ST = new Float64Array(N); IA = new Uint8Array(N);
      act = []; pokeList = []; glints = 0;
      for (var i = 0; i < N; i++) {
        B[i] = Math.random() < 0.09 ? 1 : 0;
        S[i] = (Math.random() * 5) | 0;
        T[i] = B[i]; F[i] = B[i];
      }
      mc.width = cols; mc.height = rows;
    }

    function draw(i) {
      var x = (i % cols) * cell, y = ((i / cols) | 0) * cell;
      var f = F[i];
      var face = f < 0.5 ? 0 : 1;
      var sx = Math.abs(Math.cos(Math.PI * f));
      var lit = (face === 1 && M[i]) || Pk[i];
      var col = face ? (lit ? GOLD_LIT[S[i]] : GOLD_DIM[S[i]]) : (lit ? RED_LIT[S[i]] : RED[S[i]]);
      var g = G[i];
      if (g > 0.45) col = '#fff3c8';
      ctx.clearRect(x, y, cell, cell);
      var cx = x + cell / 2, cy = y + cell / 2;
      var ry = cell * 0.46, rx = ry * Math.max(sx, 0.07);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
      ctx.fill();
      if (cell >= 10 && sx > 0.35) {
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(cx - rx * 0.28, cy - ry * 0.32, rx * 0.4, ry * 0.28, 0, 0, 6.2832);
        ctx.fill();
      }
      if (g > 0) {
        ctx.strokeStyle = 'rgba(255,250,225,' + Math.min(1, g) + ')';
        ctx.lineWidth = 1;
        var L = cell * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx - L, cy); ctx.lineTo(cx + L, cy);
        ctx.moveTo(cx, cy - L); ctx.lineTo(cx, cy + L);
        ctx.stroke();
      }
    }

    function drawAll() { for (var i = 0; i < N; i++) draw(i); }
    function activate(i) { if (!IA[i]) { IA[i] = 1; act.push(i); } }

    function retarget(i) {
      var t = (M[i] ? 1 : B[i]) ^ Pk[i];
      T[i] = t;
      if (reduce) { if (F[i] !== t) { F[i] = t; draw(i); } return; }
      if (F[i] !== t) activate(i);
    }

    /* rasterise the wordmark lines into the grid: cells under the letters become gold */
    function computeMask() {
      var any = false, vis = false, k, j;
      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.clearRect(0, 0, cols, rows);
      for (k = 0; k < wmEls.length; k++) {
        var r = wmEls[k].getBoundingClientRect();
        if (r.bottom < -40 || r.top > H) continue;
        vis = true;
        var spans = $$('span', wmEls[k]);
        for (j = 0; j < spans.length; j++) {
          var sp = spans[j];
          var sr = sp.getBoundingClientRect();
          var cs = window.getComputedStyle(sp);
          var size = parseFloat(cs.fontSize) || 60;
          mx.setTransform(1, 0, 0, 1, 0, 0);
          mx.font = cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
          var txt = sp.textContent;
          var m = mx.measureText(txt);
          var asc = m.actualBoundingBoxAscent || size * 0.75;
          var desc = m.actualBoundingBoxDescent || 0;
          var y = sr.top + (sr.height - (asc + desc)) / 2 + asc;
          var x = sr.left + sr.width / 2;
          mx.setTransform(1 / cell, 0, 0, 1 / cell, 0, 0);
          mx.textAlign = 'center';
          mx.textBaseline = 'alphabetic';
          mx.fillStyle = '#000';
          mx.fillText(txt, x, y);
          any = true;
        }
      }
      if (!vis && !maskHad) return null;
      var data = mx.getImageData(0, 0, cols, rows).data;
      var nm = new Uint8Array(N);
      var cnt = 0;
      for (var i = 0; i < N; i++) { if (data[i * 4 + 3] > 110) { nm[i] = 1; cnt++; } }
      maskHad = cnt > 0;
      return nm;
    }

    function updateMask(initial) {
      if (!ready && !initial) return;
      var nm = computeMask();
      if (!nm) return;
      for (var i = 0; i < N; i++) {
        if (nm[i] !== M[i]) {
          M[i] = nm[i];
          if (!initial) retarget(i);
        }
      }
    }

    function poke(x, y, rad, t) {
      if (!ready || reduce) return;
      var cx = Math.floor(x / cell), cy = Math.floor(y / cell);
      var r = Math.max(1.5, rad / cell);
      var ri = Math.ceil(r);
      for (var dy = -ri; dy <= ri; dy++) {
        var yy = cy + dy;
        if (yy < 0 || yy >= rows) continue;
        for (var dx = -ri; dx <= ri; dx++) {
          var xx = cx + dx;
          if (xx < 0 || xx >= cols) continue;
          var d2 = dx * dx + dy * dy;
          if (d2 > r * r) continue;
          if (d2 > r * r * 0.45 && Math.random() < 0.45) continue;
          var j = yy * cols + xx;
          if (!Pk[j]) { Pk[j] = 1; pokeList.push(j); }
          PU[j] = t + 1100 + Math.random() * 600;
          retarget(j);
        }
      }
    }

    function tick(t) {
      requestAnimationFrame(tick);
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      var k, i;
      if (!reduce) {
        gt += dt;
        if (gt > 0.16 && glints < 5) {
          gt = 0;
          i = (Math.random() * N) | 0;
          if (G[i] <= 0) { G[i] = 1; glints++; activate(i); }
        }
      }
      for (k = pokeList.length - 1; k >= 0; k--) {
        i = pokeList[k];
        if (t > PU[i]) {
          Pk[i] = 0;
          pokeList[k] = pokeList[pokeList.length - 1];
          pokeList.pop();
          retarget(i);
        }
      }
      for (k = act.length - 1; k >= 0; k--) {
        i = act[k];
        if (t < ST[i]) continue;
        var changed = false;
        if (F[i] !== T[i]) {
          var d = dt / FLIP;
          F[i] = F[i] < T[i] ? Math.min(T[i], F[i] + d) : Math.max(T[i], F[i] - d);
          changed = true;
        }
        if (G[i] > 0) {
          G[i] = Math.max(0, G[i] - dt / 0.7);
          if (G[i] === 0) glints = Math.max(0, glints - 1);
          changed = true;
        }
        if (changed) draw(i);
        if (F[i] === T[i] && G[i] <= 0) {
          act[k] = act[act.length - 1];
          act.pop();
          IA[i] = 0;
        }
      }
    }

    function finishStart(animate) {
      var i;
      for (i = 0; i < N; i++) T[i] = (M[i] ? 1 : B[i]) ^ Pk[i];
      if (animate && !reduce) {
        var t0 = performance.now() + 40;
        for (i = 0; i < N; i++) {
          var x = i % cols, y = (i / cols) | 0;
          F[i] = 1 - T[i];
          ST[i] = t0 + ((x / cols) * 0.55 + (y / rows) * 0.45) * 750 + Math.random() * 140;
          activate(i);
        }
      } else {
        for (i = 0; i < N; i++) F[i] = T[i];
      }
      drawAll();
      cv.style.opacity = 1;
      if (maskHad) root.classList.add('sq-on');
    }

    function start() {
      build();
      lastW = W;
      updateMask(true);
      finishStart(true);
      ready = true;
      last = performance.now();
      if (!reduce) requestAnimationFrame(tick);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { safe(function () { updateMask(false); if (maskHad) root.classList.add('sq-on'); }); });
      }
    }

    /* events */
    var queued = false;
    function onScroll() {
      if (queued || !ready) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; safe(function () { updateMask(false); }); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        safe(function () {
          if (!ready) return;
          if (clientW() !== lastW || window.innerHeight + 120 > H + 60) {
            ready = false;
            build();
            lastW = W;
            maskHad = false;
            updateMask(true);
            finishStart(false);
            ready = true;
          } else { updateMask(false); }
        });
      }, 180);
    });

    var lp = null;
    function onMove(e) {
      if (reduce || !ready) return;
      var x = e.clientX, y = e.clientY, t = performance.now();
      var rad = W < 600 ? 20 : 28;
      if (lp && t - lp.t < 200) {
        var dx = x - lp.x, dy = y - lp.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        var steps = Math.min(30, Math.max(1, Math.ceil(d / (cell * 0.9))));
        for (var s = 1; s <= steps; s++) poke(lp.x + dx * s / steps, lp.y + dy * s / steps, rad, t);
      } else {
        poke(x, y, rad, t);
      }
      lp = { x: x, y: y, t: t };
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', function (e) {
      lp = null;
      if (reduce || !ready) return;
      poke(e.clientX, e.clientY, W < 600 ? 30 : 40, performance.now());
    }, { passive: true });
    function endPtr() { lp = null; }
    window.addEventListener('pointerup', endPtr, { passive: true });
    window.addEventListener('pointercancel', endPtr, { passive: true });

    wallApi = { poke: function (x, y, r) { poke(x, y, r, performance.now()); } };

    var fp = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    var tm = new Promise(function (res) { setTimeout(res, 900); });
    Promise.race([fp, tm]).then(function () { safe(start); });
  }

  /* ---------------------------------------------------------------- countdown / status */
  function initCountdown() {
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
    var wrap = $('[data-cd-wrap]');
    var lines = $$('[data-open-line]');
    var statuses = $$('[data-status]');
    var u = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { fmt = null; }
    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function tick() {
      var now = Date.now();
      var text, state;
      if (isNaN(open) || isNaN(close)) {
        if (wrap) wrap.hidden = true;
        text = 'Thursday to Sunday';
        state = 'none';
      } else if (now < open) {
        var diff = Math.floor((open - now) / 1000);
        if (u.d) u.d.textContent = pad(Math.floor(diff / 86400));
        if (u.h) u.h.textContent = pad(Math.floor(diff % 86400 / 3600));
        if (u.m) u.m.textContent = pad(Math.floor(diff % 3600 / 60));
        if (u.s) u.s.textContent = pad(diff % 60);
        if (wrap) wrap.hidden = false;
        text = 'Opening night: ' + (fmt ? fmt.format(new Date(open)) : '');
        state = 'pre';
      } else if (now < close) {
        if (wrap) wrap.hidden = true;
        text = 'Now Open';
        state = 'open';
      } else {
        if (wrap) wrap.hidden = true;
        text = 'See you next Navidad';
        state = 'closed';
      }
      lines.forEach(function (el) { el.textContent = text; });
      statuses.forEach(function (el) { el.textContent = text; });
      root.setAttribute('data-season', state);
    }
    tick();
    setInterval(function () { if (!document.hidden) safe(tick); }, 1000);
  }

  /* ---------------------------------------------------------------- facts from config */
  function initFacts() {
    $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
    $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
    $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });

    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      var now = Date.now(), open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
      try {
        if (now >= open && now < close) {
          today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date());
        }
      } catch (e) { today = ''; }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'hr' + (h.day === today ? ' is-today' : '');
        var d = document.createElement('span'); d.className = 'hr__day'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 'hr__time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        if (h.day === today) {
          var tag = document.createElement('span'); tag.className = 'hr__tag'; tag.textContent = 'Tonight';
          li.appendChild(tag);
        }
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var mapRow = $('[data-maps]');
    if (mapRow && q) {
      var a = $('[data-apple]', mapRow), g = $('[data-google]', mapRow);
      if (a) a.href = 'https://maps.apple.com/?q=' + q;
      if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mapRow.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---------------------------------------------------------------- reserve + inquire buttons */
  function showSoon(a) {
    var scope = a.closest('.bag') || a.parentNode;
    var soon = scope ? $('[data-soon]', scope) : null;
    if (soon) { soon.hidden = false; return true; }
    return false;
  }
  function initButtons() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) {
          if (a.closest('.bag')) { if (showSoon(a)) e.preventDefault(); }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: group inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          if (a.closest('.bag')) { if (showSoon(a)) e.preventDefault(); }
        });
      }
    });
  }

  /* ---------------------------------------------------------------- menu */
  function initMenu() {
    var btn = $('#burger'), menu = $('#menu');
    if (!btn || !menu) return;
    var timer = 0;
    function open() {
      clearTimeout(timer);
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('open'); });
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Close menu');
    }
    function close() {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Open menu');
      clearTimeout(timer);
      timer = setTimeout(function () { menu.hidden = true; }, 220);
    }
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') close(); else open();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860 && !menu.hidden) close(); });
  }

  /* ---------------------------------------------------------------- flags */
  function initFlags() {
    var name = $('[data-flagname]');
    $$('[data-flag]').forEach(function (b) {
      function show() { if (name) name.textContent = b.getAttribute('data-flag'); }
      b.addEventListener('mouseenter', show);
      b.addEventListener('focus', show);
      b.addEventListener('click', function () {
        show();
        if (wallApi) {
          var r = b.getBoundingClientRect();
          wallApi.poke(r.left + r.width / 2, r.top + r.height / 2, 70);
        }
      });
    });
  }

  /* ---------------------------------------------------------------- scroll reveals */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    window.__nb = true;
    safe(initFacts);
    safe(initCountdown);
    safe(initButtons);
    safe(initMenu);
    safe(initFlags);
    safe(initReveal);
    safe(initWall);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
