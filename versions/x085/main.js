/* Noche Buena | Gold mosaic. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbok = 1;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- countdown ---------------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    if (!wrap) { return; }
    var msg = $('[data-cd-msg]');
    var label = $('[data-cd-label]');
    var dateEl = $('[data-cd-date]');
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var nums = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    if (dateEl && !isNaN(open.getTime())) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime()) || now < open.getTime()) {
        var diff = isNaN(open.getTime()) ? 0 : Math.max(0, Math.floor((open.getTime() - now) / 1000));
        var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
        if (nums.d) { nums.d.textContent = pad(d); }
        if (nums.h) { nums.h.textContent = pad(h); }
        if (nums.m) { nums.m.textContent = pad(m); }
        if (nums.s) { nums.s.textContent = pad(s); }
        return;
      }
      wrap.hidden = true;
      if (label) { label.hidden = true; }
      if (dateEl) { dateEl.hidden = true; }
      if (msg) {
        msg.hidden = false;
        msg.textContent = (!isNaN(close.getTime()) && now >= close.getTime()) ? 'See you next Navidad' : 'Now Open';
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- menu, reveal, reserve, facts ---------------- */
  function initMenu() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) { return; }
    function set(o) { panel.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('[data-card]');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { e.preventDefault(); soon.hidden = !soon.hidden; }
        });
      }
    });
    var em = NB.email;
    $$('[data-inquire]').forEach(function (a) {
      a.setAttribute('href', em ? 'mailto:' + em + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry') : '#reserve');
    });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        pk.appendChild(li);
      });
    }
  }

  function setText(sel, txt) { var el = $(sel); if (el && txt) { el.textContent = txt; } }
  function initFacts() {
    var box = $('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); box.appendChild(li);
      });
    }
    setText('[data-closed]', NB.closedLine);
    setText('[data-venue]', NB.venue);
    setText('[data-address]', NB.address);
    setText('[data-area]', NB.area);
    var q = NB.mapsQuery;
    if (q) {
      var a = $('[data-map="apple"]'), g = $('[data-map="google"]');
      if (a) { a.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); a.hidden = false; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); g.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------------- the mosaic ---------------- */
  var N = 42, T = N * N, DUR = 950;
  var NAMES = {
    star: 'La Estrella', bell: 'La Campana', ornament: 'El Adorno',
    tree: 'El Arbolito', flower: 'Flor de Nochebuena', mono: 'Noche Buena'
  };
  var GOLD = [
    [0, [84, 46, 8]], [0.3, [150, 98, 24]], [0.55, [214, 160, 52]], [0.8, [246, 208, 118]], [1, [255, 242, 196]]
  ];
  function goldAt(l) {
    var t = l / 255, i, a, b, k;
    for (i = 1; i < GOLD.length; i++) {
      if (t <= GOLD[i][0]) {
        a = GOLD[i - 1]; b = GOLD[i]; k = (t - a[0]) / (b[0] - a[0]);
        return [a[1][0] + (b[1][0] - a[1][0]) * k, a[1][1] + (b[1][1] - a[1][1]) * k, a[1][2] + (b[1][2] - a[1][2]) * k];
      }
    }
    return GOLD[GOLD.length - 1][1];
  }
  function gr(v) { v = Math.max(0, Math.min(255, v | 0)); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function poly(o, pts, fill) {
    var i;
    o.fillStyle = fill; o.beginPath(); o.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) { o.lineTo(pts[i][0], pts[i][1]); }
    o.closePath(); o.fill();
  }
  function dot(o, x, y, r, v) { o.fillStyle = gr(v); o.beginPath(); o.arc(x, y, r, 0, Math.PI * 2); o.fill(); }
  function rgrad(o, x, y, r0, x2, y2, r1, a, b) {
    var g = o.createRadialGradient(x, y, r0, x2, y2, r1);
    g.addColorStop(0, gr(a)); g.addColorStop(1, gr(b));
    return g;
  }

  /* each picture is drawn in greys; the grey becomes the shade of gold */
  var DRAW = {
    star: function (o) {
      var pts = [], i, a, r;
      for (i = 0; i < 16; i++) {
        a = (i * 22.5 - 90) * Math.PI / 180;
        r = (i % 4 === 0) ? 46 : (i % 2 === 0 ? 26 : 10);
        pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
      }
      poly(o, pts, gr(170));
      for (i = 0; i < 16; i += 2) {
        var p0 = pts[(i + 15) % 16], p1 = pts[i], p2 = pts[(i + 1) % 16];
        poly(o, [[50, 50], p0, p1], gr(i % 4 === 0 ? 252 : 222));
        poly(o, [[50, 50], p1, p2], gr(i % 4 === 0 ? 140 : 105));
      }
      dot(o, 14, 16, 2.8, 255); dot(o, 87, 84, 2.4, 230); dot(o, 88, 14, 1.8, 200); dot(o, 12, 86, 1.8, 200);
    },
    bell: function (o) {
      var g = o.createLinearGradient(13, 0, 87, 0);
      g.addColorStop(0, gr(95)); g.addColorStop(0.3, gr(250)); g.addColorStop(0.62, gr(190)); g.addColorStop(1, gr(90));
      o.fillStyle = g; o.beginPath(); o.moveTo(50, 18);
      o.bezierCurveTo(31, 18, 29, 38, 27, 54); o.bezierCurveTo(26, 66, 20, 72, 13, 80);
      o.lineTo(87, 80); o.bezierCurveTo(80, 72, 74, 66, 73, 54); o.bezierCurveTo(71, 38, 69, 18, 50, 18);
      o.closePath(); o.fill();
      o.fillStyle = gr(150); o.fillRect(10, 78, 80, 8);
      o.fillStyle = gr(215); o.fillRect(10, 78, 80, 2.5);
      o.strokeStyle = gr(215); o.lineWidth = 4; o.beginPath(); o.arc(50, 13, 6, 0, Math.PI * 2); o.stroke();
      o.fillStyle = rgrad(o, 48, 89, 1, 50, 91, 8, 255, 120); o.beginPath(); o.arc(50, 91, 7, 0, Math.PI * 2); o.fill();
      o.strokeStyle = gr(255); o.lineWidth = 3; o.beginPath(); o.moveTo(39, 30); o.quadraticCurveTo(34, 50, 31, 66); o.stroke();
      o.strokeStyle = gr(110); o.lineWidth = 2.4; o.beginPath(); o.moveTo(30, 58); o.quadraticCurveTo(50, 63, 70, 58); o.stroke();
    },
    ornament: function (o) {
      o.fillStyle = rgrad(o, 38, 44, 2, 50, 56, 38, 255, 95);
      o.beginPath(); o.arc(50, 56, 34, 0, Math.PI * 2); o.fill();
      o.strokeStyle = gr(70); o.lineWidth = 3;
      o.beginPath(); o.ellipse(50, 56, 34, 11, 0, 0, Math.PI * 2); o.stroke();
      o.beginPath(); o.ellipse(50, 56, 12, 34, 0, 0, Math.PI * 2); o.stroke();
      o.strokeStyle = gr(235); o.lineWidth = 2;
      o.beginPath(); o.moveTo(30, 40); o.lineTo(50, 28); o.lineTo(70, 40); o.moveTo(30, 72); o.lineTo(50, 84); o.lineTo(70, 72); o.stroke();
      o.fillStyle = gr(150); o.fillRect(42, 17, 16, 10);
      o.fillStyle = gr(235); o.fillRect(42, 17, 16, 3);
      o.strokeStyle = gr(215); o.lineWidth = 2.5; o.beginPath(); o.arc(50, 12, 5, 0, Math.PI * 2); o.stroke();
      o.fillStyle = gr(255); o.beginPath(); o.ellipse(38, 42, 7, 4, -0.6, 0, Math.PI * 2); o.fill();
    },
    tree: function (o) {
      var tiers = [[50, 14, 30, 42, 70], [50, 30, 22, 64, 78], [50, 46, 13, 86, 87]], i, t;
      for (i = 0; i < tiers.length; i++) {
        t = tiers[i];
        poly(o, [[t[0], t[1]], [t[0], t[3]], [t[2], t[3]]], gr(205));
        poly(o, [[t[0], t[1]], [t[4], t[3]], [t[0], t[3]]], gr(125));
      }
      o.fillStyle = gr(110); o.fillRect(44, 86, 12, 10);
      poly(o, [[50, 2], [53, 9], [60, 10], [54, 14], [56, 21], [50, 17], [44, 21], [46, 14], [40, 10], [47, 9]], gr(255));
      dot(o, 44, 50, 3, 255); dot(o, 58, 60, 3, 245); dot(o, 36, 72, 3, 255); dot(o, 64, 76, 3, 240); dot(o, 50, 70, 2.6, 255); dot(o, 44, 32, 2.4, 245); dot(o, 56, 40, 2.4, 250);
    },
    flower: function (o) {
      var i;
      for (i = 0; i < 8; i++) {
        o.save(); o.translate(50, 50); o.rotate(i * Math.PI / 4);
        o.fillStyle = gr(i % 2 ? 150 : 185); o.beginPath(); o.ellipse(0, -28, 10, 22, 0, 0, Math.PI * 2); o.fill();
        o.strokeStyle = gr(90); o.lineWidth = 1.3; o.beginPath(); o.moveTo(0, -8); o.lineTo(0, -46); o.stroke();
        o.restore();
      }
      for (i = 0; i < 5; i++) {
        o.save(); o.translate(50, 50); o.rotate(i * 2 * Math.PI / 5 + 0.3);
        o.fillStyle = gr(i % 2 ? 238 : 255); o.beginPath(); o.ellipse(0, -17, 7.5, 15, 0, 0, Math.PI * 2); o.fill();
        o.strokeStyle = gr(130); o.lineWidth = 1.1; o.beginPath(); o.moveTo(0, -4); o.lineTo(0, -29); o.stroke();
        o.restore();
      }
      dot(o, 50, 50, 6.5, 70); dot(o, 47, 48, 1.8, 230); dot(o, 53, 47, 1.8, 230); dot(o, 51, 53, 1.8, 230); dot(o, 46, 53, 1.6, 200);
    },
    mono: function (o) {
      o.strokeStyle = gr(235); o.lineWidth = 5; o.beginPath(); o.arc(50, 52, 42, 0, Math.PI * 2); o.stroke();
      o.strokeStyle = gr(130); o.lineWidth = 2; o.beginPath(); o.arc(50, 52, 34, 0, Math.PI * 2); o.stroke();
      var g = o.createLinearGradient(0, 30, 0, 74);
      g.addColorStop(0, gr(255)); g.addColorStop(1, gr(170));
      o.fillStyle = g; o.textAlign = 'center'; o.textBaseline = 'middle';
      o.font = '900 40px "Playfair Display", Georgia, serif';
      o.fillText('NB', 50, 56);
      poly(o, [[50, 8], [52, 14], [58, 16], [52, 18], [50, 24], [48, 18], [42, 16], [48, 14]], gr(255));
    }
  };

  function mosaic(cv) {
    var ctx = cv.getContext('2d');
    if (!ctx) { return; }
    var wrap = cv.closest('[data-mosaic-wrap]') || document;
    var list = (cv.getAttribute('data-pics') || 'star').split(',');
    var nameEl = $('[data-pic-name]', wrap.parentNode || document);
    var dotsEl = $('[data-pic-dots]', wrap.parentNode || document);
    if (nameEl && wrap.parentNode && wrap.parentNode.querySelectorAll('[data-mosaic-wrap]').length > 1) { nameEl = null; dotsEl = null; }
    var off = document.createElement('canvas'); off.width = N; off.height = N;
    var o = off.getContext('2d');
    var W = 0, cell = 0, gap = 1, dpr = 1;
    var i, seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var dl = new Float32Array(T), fxs = new Float32Array(T), fys = new Float32Array(T), rt = new Float32Array(T);
    var pxs = new Float32Array(T), pys = new Float32Array(T), rn = new Float32Array(T);
    var c0r = new Float32Array(T), c0g = new Float32Array(T), c0b = new Float32Array(T);
    var c1r = new Float32Array(T), c1g = new Float32Array(T), c1b = new Float32Array(T);
    var g0 = new Uint8Array(T), g1 = new Uint8Array(T);
    var bgr = new Float32Array(T), bgg = new Float32Array(T), bgb = new Float32Array(T);
    var BG = [[74, 6, 16], [96, 10, 22], [122, 14, 30], [86, 8, 19]];
    for (i = 0; i < T; i++) {
      var x = i % N, y = (i / N) | 0, v = BG[(rand() * 4) | 0];
      var dx = (x + 0.5) / N - 0.5, dy = (y + 0.5) / N - 0.5, vig = 1 - 0.55 * (dx * dx + dy * dy) * 2;
      bgr[i] = v[0] * vig; bgg[i] = v[1] * vig; bgb[i] = v[2] * vig;
      c1r[i] = bgr[i]; c1g[i] = bgg[i]; c1b[i] = bgb[i];
      fxs[i] = (rand() - 0.5) * N * 1.7; fys[i] = (rand() - 0.5) * N * 1.7; rt[i] = (rand() - 0.5) * 5; rn[i] = rand();
    }
    var idx = 0, t0 = 0, burst = false, started = false, visible = false, running = false;
    var mx = -99, my = -99, lastUser = 0, lastDraw = 0;

    function sample(name) {
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, N, N);
      var s = N / 100; o.setTransform(s, 0, 0, s, 0, 0);
      if (DRAW[name]) { DRAW[name](o); }
      o.setTransform(1, 0, 0, 1, 0, 0);
      return o.getImageData(0, 0, N, N).data;
    }
    function setPic(n, isBurst, instant) {
      idx = (n + list.length) % list.length;
      var d = sample(list[idx]);
      for (var k = 0; k < T; k++) {
        c0r[k] = c1r[k]; c0g[k] = c1g[k]; c0b[k] = c1b[k]; g0[k] = g1[k];
        var a = d[k * 4 + 3];
        if (a > 120) {
          var c = goldAt(d[k * 4]);
          c1r[k] = c[0]; c1g[k] = c[1]; c1b[k] = c[2]; g1[k] = 1;
        } else {
          c1r[k] = bgr[k]; c1g[k] = bgg[k]; c1b[k] = bgb[k]; g1[k] = 0;
        }
        var ddx = ((k % N) + 0.5) / N - 0.5, ddy = (((k / N) | 0) + 0.5) / N - 0.5;
        dl[k] = (isBurst ? 280 : 0) + (Math.sqrt(ddx * ddx + ddy * ddy) * 380 + rn[k] * 430);
      }
      burst = !!isBurst;
      t0 = performance.now();
      if (instant) { t0 -= 6000; }
      if (nameEl) { nameEl.textContent = NAMES[list[idx]] || ''; }
      if (dotsEl) {
        $$('button', dotsEl).forEach(function (b, j) { b.setAttribute('aria-pressed', j === idx ? 'true' : 'false'); });
      }
      if (reduce) { draw(performance.now()); } else { kick(); }
    }

    function size() {
      var r = cv.getBoundingClientRect();
      if (!r.width) { return false; }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(r.width * dpr);
      cv.width = W; cv.height = W;
      cell = W / N; gap = Math.max(1, Math.round(cell * 0.13));
      return true;
    }

    function draw(now) {
      if (!W) { return; }
      var tb = now - t0, w = cell - gap, R = 5, R2 = R * R;
      var gl = reduce ? -9 : ((now / 1000) * 0.2) % 2.2 - 0.4;
      var k, x, y, p, e, kk, gg, r, g, b, sx, sy, tx, ty, ddx, ddy, d2, d, f, boost, vv;
      ctx.fillStyle = '#220207'; ctx.fillRect(0, 0, W, W);
      for (k = 0; k < T; k++) {
        x = k % N; y = (k / N) | 0;
        p = (tb - dl[k]) / DUR; p = p < 0 ? 0 : (p > 1 ? 1 : p);
        e = 1 - Math.pow(1 - p, 3);
        r = c0r[k] + (c1r[k] - c0r[k]) * e; g = c0g[k] + (c1g[k] - c0g[k]) * e; b = c0b[k] + (c1b[k] - c0b[k]) * e;
        gg = g0[k] + (g1[k] - g0[k]) * e;
        kk = 0;
        if (g1[k] && (burst || !g0[k])) {
          kk = p <= 0 ? ((burst && g0[k]) ? 1 - Math.pow(1 - Math.min(1, tb / 260), 3) : 1) : 1 - e;
        }
        tx = 0; ty = 0;
        if (mx > -50) {
          ddx = x + 0.5 - mx; ddy = y + 0.5 - my; d2 = ddx * ddx + ddy * ddy;
          if (d2 < R2 && d2 > 0.0001) { d = Math.sqrt(d2); f = 1 - d / R; f = f * f * 3.4; tx = ddx / d * f; ty = ddy / d * f; }
        }
        pxs[k] += (tx - pxs[k]) * 0.2; pys[k] += (ty - pys[k]) * 0.2;
        if (gg > 0.5 && gl > -5) {
          vv = (x + y) / (2 * N) - gl; boost = Math.max(0, 1 - Math.abs(vv) / 0.07) * 70;
          r += boost; g += boost; b += boost * 0.7;
        }
        sx = (x + fxs[k] * kk + pxs[k]) * cell + gap / 2;
        sy = (y + fys[k] * kk + pys[k]) * cell + gap / 2;
        ctx.fillStyle = 'rgb(' + (r > 255 ? 255 : r | 0) + ',' + (g > 255 ? 255 : g | 0) + ',' + (b > 255 ? 255 : b | 0) + ')';
        if (kk > 0.002) {
          ctx.save(); ctx.translate(sx + w / 2, sy + w / 2); ctx.rotate(rt[k] * kk);
          ctx.fillRect(-w / 2, -w / 2, w, w); ctx.restore();
        } else {
          ctx.fillRect(sx, sy, w, w);
          if (gg > 0.5) {
            var hl = Math.max(1, Math.round(dpr));
            ctx.fillStyle = 'rgba(255,246,200,0.5)'; ctx.fillRect(sx, sy, w, hl); ctx.fillRect(sx, sy, hl, w);
            ctx.fillStyle = 'rgba(60,25,0,0.38)'; ctx.fillRect(sx, sy + w - hl, w, hl);
          }
        }
      }
    }

    function loop(t) {
      if (!visible || document.hidden) { running = false; return; }
      if (t - lastDraw >= 30) { lastDraw = t; draw(t); }
      requestAnimationFrame(loop);
    }
    function kick() {
      if (reduce || running || !started) { return; }
      running = true; requestAnimationFrame(loop);
    }

    function begin() {
      if (started) { return; }
      if (!size()) { return; }
      started = true;
      setPic(0, false, reduce);
    }

    /* dots + name */
    if (dotsEl && !dotsEl.children.length) {
      list.forEach(function (nm, j) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', 'Show ' + (NAMES[nm] || nm)); b.setAttribute('aria-pressed', j === 0 ? 'true' : 'false');
        b.appendChild(document.createElement('i'));
        b.addEventListener('click', function () { lastUser = Date.now(); setPic(j, true, reduce); });
        dotsEl.appendChild(b);
      });
    }

    cv.addEventListener('click', function () { lastUser = Date.now(); setPic(idx + 1, true, reduce); });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width * N; my = (e.clientY - r.top) / r.height * N;
      if (reduce) { return; }
    });
    function leave() { mx = -99; my = -99; }
    cv.addEventListener('pointerleave', leave);
    cv.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { leave(); } });
    cv.addEventListener('pointercancel', leave);

    window.addEventListener('resize', function () { if (started && size()) { draw(performance.now()); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { kick(); } });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) { begin(); kick(); }
      }, { threshold: 0.15 }).observe(cv);
    } else {
      visible = true; begin(); kick();
    }

    if (!reduce && list.length > 1) {
      setInterval(function () {
        if (visible && !document.hidden && started && Date.now() - lastUser > 9000) { setPic(idx + 1, false, false); }
      }, 6500);
    }
  }

  function initMosaics() {
    $$('canvas[data-mosaic]').forEach(function (cv) { try { mosaic(cv); } catch (e) { /* the page still works without the canvas */ } });
  }

  initMenu();
  initReserve();
  initFacts();
  initCountdown();
  initReveal();
  initMosaics();
})();
