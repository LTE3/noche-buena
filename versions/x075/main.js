/* Noche Buena x075: beadwork. Beads slide onto threads and spell the words. */
(function () {
  'use strict';
  window.__nbOK = 1;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- countdown ---- */
  function fmtDate(ms) {
    try {
      return new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  var wrap = $('[data-cd-wrap]'), label = $('[data-cd-label]'), dateEl = $('[data-cd-date]'), line = $('[data-cd-line]');
  var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return;
    var state = now < o ? 'before' : (!isNaN(c) && now >= c ? 'closed' : 'open');
    if (state === 'before') {
      var t = Math.floor((o - now) / 1000);
      var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      for (var k in cd) { if (cd[k]) cd[k].textContent = pad(vals[k]); }
      if (wrap) wrap.hidden = false;
      if (label) label.textContent = 'Opening night';
      if (dateEl) dateEl.textContent = fmtDate(o);
      if (line) line.textContent = 'Opening night: ' + fmtDate(o);
    } else {
      if (wrap) wrap.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (label) label.textContent = msg;
      if (dateEl) dateEl.textContent = '';
      if (line) line.textContent = msg;
    }
  }
  if (wrap || line) {
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- hours, location, reserve links ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b);
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var apple = $('[data-apple]'), google = $('[data-google]'), insta = $('[data-insta]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    if (apple) { apple.href = 'https://maps.apple.com/?q=' + q; apple.hidden = false; }
    if (google) { google.href = 'https://www.google.com/maps/search/?api=1&query=' + q; google.hidden = false; }
  }
  if (NB.instagram && insta) { insta.href = 'https://instagram.com/' + NB.instagram; insta.hidden = false; }
  if (NB.reserveUrl) {
    $$('[data-reserve]').forEach(function (a) { a.href = NB.reserveUrl; a.removeAttribute('target'); });
  }
  $$('[data-inquire]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
      var note = $('[data-inquire-note]');
      if (note) note.hidden = false;
    });
  });

  /* ---- menu ---- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- scroll reveals ---- */
  var rises = $$('.rise');
  if (rises.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
      rises.forEach(function (el) { io.observe(el); });
    } else { rises.forEach(function (el) { el.classList.add('in'); }); }
  }

  /* ---- signature: beads thread themselves into words ---- */
  var FONT = {};
  (function () {
    var raw = {
      A: '01110.10001.10001.11111.10001.10001.10001', B: '11110.10001.10001.11110.10001.10001.11110',
      C: '01110.10001.10000.10000.10000.10001.01110', D: '11110.10001.10001.10001.10001.10001.11110',
      E: '11111.10000.10000.11110.10000.10000.11111', F: '11111.10000.10000.11110.10000.10000.10000',
      G: '01110.10001.10000.10111.10001.10001.01111', H: '10001.10001.10001.11111.10001.10001.10001',
      I: '01110.00100.00100.00100.00100.00100.01110', J: '00111.00010.00010.00010.00010.10010.01100',
      K: '10001.10010.10100.11000.10100.10010.10001', L: '10000.10000.10000.10000.10000.10000.11111',
      M: '10001.11011.10101.10101.10001.10001.10001', N: '10001.11001.10101.10011.10001.10001.10001',
      O: '01110.10001.10001.10001.10001.10001.01110', P: '11110.10001.10001.11110.10000.10000.10000',
      Q: '01110.10001.10001.10001.10101.10010.01101', R: '11110.10001.10001.11110.10100.10010.10001',
      S: '01111.10000.10000.01110.00001.00001.11110', T: '11111.00100.00100.00100.00100.00100.00100',
      U: '10001.10001.10001.10001.10001.10001.01110', V: '10001.10001.10001.10001.10001.01010.00100',
      W: '10001.10001.10001.10101.10101.11011.10001', X: '10001.10001.01010.00100.01010.10001.10001',
      Y: '10001.10001.01010.00100.00100.00100.00100', Z: '11111.00001.00010.00100.01000.10000.11111'
    };
    for (var k in raw) { FONT[k] = raw[k].split('.'); }
  })();

  var PAL = {
    gold: { a: '#fff0c0', b: '#f6c65b', c: '#9a6812' },
    cream: { a: '#ffffff', b: '#fbeed2', c: '#a98d66' },
    red: { a: '#ff9aa6', b: '#e3304a', c: '#7a0a1c' }
  };
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var ROW = 90, STEP = 28, DUR = 600;

  function sprite(scheme, r) {
    var d = Math.max(2, Math.ceil(2 * r * DPR));
    var c = document.createElement('canvas'); c.width = d; c.height = d;
    var x = c.getContext('2d'), P = PAL[scheme] || PAL.gold, R = d / 2;
    var g = x.createRadialGradient(R * 0.7, R * 0.62, R * 0.05, R, R, R);
    g.addColorStop(0, P.a); g.addColorStop(0.4, P.b); g.addColorStop(1, P.c);
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R - 0.5, 0, 6.2832); x.fill();
    x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(R * 0.68, R * 0.58, R * 0.2, R * 0.13, -0.6, 0, 6.2832); x.fill();
    return c;
  }

  function makeBead(el) {
    var spans = $$('.bl', el), lines = [], base = el.getAttribute('data-scheme') || 'gold';
    if (spans.length) {
      spans.forEach(function (s) { lines.push({ t: s.textContent.trim().toUpperCase(), s: s.getAttribute('data-scheme') || base }); });
    } else { lines.push({ t: el.textContent.trim().toUpperCase(), s: base }); }
    lines = lines.filter(function (l) { return l.t; });
    if (!lines.length) return null;
    var cv = document.createElement('canvas');
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    el.classList.add('beaded');
    var cap = parseInt(el.getAttribute('data-max'), 10) || 14;
    var S = { rows: [], W: 0, H: 0, pitch: 8, r: 4, spr: {}, start: -1e9, total: 0, inView: false, raf: 0 };

    function layout() {
      var maxW = el.clientWidth || (el.parentNode && el.parentNode.clientWidth) || 320;
      var cols = 0;
      lines.forEach(function (l) { cols = Math.max(cols, l.t.length * 6 - 1); });
      var pitch = Math.max(4, Math.min(cap, Math.floor(maxW / cols)));
      var gap = Math.round(pitch * 1.8), lh = 7 * pitch;
      S.pitch = pitch; S.r = pitch * 0.47; S.W = cols * pitch; S.H = lines.length * lh + (lines.length - 1) * gap;
      cv.width = Math.round(S.W * DPR); cv.height = Math.round(S.H * DPR);
      cv.style.width = S.W + 'px'; cv.style.height = S.H + 'px';
      S.spr = {}; S.rows = [];
      lines.forEach(function (l, li) {
        var off = (S.W - (l.t.length * 6 - 1) * pitch) / 2;
        for (var r = 0; r < 7; r++) {
          var row = { y: li * (lh + gap) + r * pitch + pitch / 2, b: [], s: l.s };
          for (var ci = 0; ci < l.t.length; ci++) {
            var g = FONT[l.t.charAt(ci)];
            if (!g) continue;
            for (var c = 0; c < 5; c++) {
              if (g[r].charAt(c) === '1') row.b.push({ tx: off + (ci * 6 + c) * pitch + pitch / 2, x: 0, dx: 0, dy: 0, vx: 0, vy: 0, on: false });
            }
          }
          row.b.reverse();
          S.rows.push(row);
        }
      });
      var maxN = 0;
      S.rows.forEach(function (r) { maxN = Math.max(maxN, r.b.length); });
      S.total = (S.rows.length - 1) * ROW + maxN * STEP + DUR;
    }
    function spr(s) { return S.spr[s] || (S.spr[s] = sprite(s, S.r)); }

    function draw(now) {
      var t = now - S.start, SX = -S.pitch * 2, r = S.r, moving = false, i, k, row, b;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, S.W, S.H);
      ctx.lineWidth = Math.max(1, S.pitch * 0.1);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(246,198,91,.6)';
      ctx.beginPath();
      for (i = 0; i < S.rows.length; i++) {
        row = S.rows[i];
        for (k = 0; k < row.b.length; k++) {
          b = row.b[k];
          var p = (t - i * ROW - k * STEP) / DUR;
          if (p <= 0) { b.x = SX; b.on = false; continue; }
          if (p >= 1) { p = 1; b.on = true; } else { b.on = false; }
          b.x = SX + (b.tx - SX) * (1 - Math.pow(1 - p, 3));
        }
        if (row.b.length && row.b[0].x > 0) {
          ctx.moveTo(0, row.y);
          ctx.lineTo(Math.min(S.W, row.b[0].x + r * 0.6), row.y);
        }
      }
      ctx.stroke();
      for (i = 0; i < S.rows.length; i++) {
        row = S.rows[i];
        var sp = spr(row.s);
        for (k = 0; k < row.b.length; k++) {
          b = row.b[k];
          if (b.x < -S.pitch) continue;
          if (b.on) {
            b.vx = (b.vx - b.dx * 0.14) * 0.84; b.vy = (b.vy - b.dy * 0.14) * 0.84;
            b.dx += b.vx; b.dy += b.vy;
            if (Math.abs(b.dx) + Math.abs(b.dy) + Math.abs(b.vx) + Math.abs(b.vy) > 0.02) moving = true;
            else { b.dx = 0; b.dy = 0; b.vx = 0; b.vy = 0; }
          }
          ctx.drawImage(sp, b.x + b.dx - r, row.y + b.dy - r, 2 * r, 2 * r);
        }
      }
      return t < S.total || moving;
    }

    function loop(now) {
      S.raf = 0;
      var more = draw(now);
      if (more && S.inView && !document.hidden) S.raf = requestAnimationFrame(loop);
    }
    function kick() {
      if (S.raf || !S.inView || document.hidden) return;
      S.raf = requestAnimationFrame(loop);
    }
    function replay() {
      if (reduce) return;
      S.start = performance.now();
      S.rows.forEach(function (row) { row.b.forEach(function (b) { b.dx = 0; b.dy = 0; b.vx = 0; b.vy = 0; b.on = false; }); });
      kick();
    }
    function push(x, y, power) {
      if (!S.inView || reduce) return;
      var rc = cv.getBoundingClientRect(), lx = x - rc.left, ly = y - rc.top, R = S.pitch * 5;
      if (lx < -R || ly < -R || lx > S.W + R || ly > S.H + R) return;
      for (var i = 0; i < S.rows.length; i++) {
        var row = S.rows[i];
        for (var k = 0; k < row.b.length; k++) {
          var b = row.b[k];
          if (!b.on) continue;
          var ex = b.x + b.dx - lx, ey = row.y + b.dy - ly, d2 = ex * ex + ey * ey;
          if (d2 < R * R && d2 > 0.01) {
            var d = Math.sqrt(d2), f = 1 - d / R;
            f = f * f * power;
            b.vx += ex / d * f; b.vy += ey / d * f;
          }
        }
      }
      kick();
    }
    function resize() {
      layout();
      draw(performance.now());
      kick();
    }

    layout();
    if (reduce) {
      S.inView = true; draw(performance.now());
    } else {
      cv.addEventListener('click', replay);
      if ('IntersectionObserver' in window) {
        var vio = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            var was = S.inView;
            S.inView = e.isIntersecting;
            if (S.inView && !was) {
              if (S.start < -1e8) S.start = performance.now();
              kick();
            }
          });
        }, { threshold: 0.2 });
        vio.observe(el);
      } else {
        S.inView = true; S.start = performance.now(); kick();
      }
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { draw(performance.now()); kick(); } });
    }
    return { push: push, resize: resize };
  }

  var beads = $$('[data-bead]').map(makeBead).filter(Boolean);
  if (beads.length && !reduce) {
    window.addEventListener('pointermove', function (e) {
      for (var i = 0; i < beads.length; i++) beads[i].push(e.clientX, e.clientY, 3.5);
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) {
      for (var i = 0; i < beads.length; i++) beads[i].push(e.clientX, e.clientY, 10);
    }, { passive: true });
  }
  if (beads.length) {
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { for (var i = 0; i < beads.length; i++) beads[i].resize(); }, 150);
    });
  }
})();
