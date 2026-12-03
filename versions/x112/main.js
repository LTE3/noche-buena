/* Noche Buena x112: pinball. One script for the splash and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduce = false; }

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n, l) { var s = String(n); while (s.length < (l || 2)) { s = '0' + s; } return s; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- sound (only after a tap, off by default) ---------- */
  var ac = null, soundOn = false;
  function audio() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { ac = new C(); } catch (e) { ac = null; } }
    }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e2) { /* ignore */ } }
    return ac;
  }
  function tone(f, d, type, v, delay) {
    if (!soundOn) { return; }
    var a = audio(); if (!a) { return; }
    try {
      var t = a.currentTime + (delay || 0);
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(v || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + d + 0.02);
    } catch (e) { /* ignore */ }
  }
  var NOTES = [523, 587, 659, 698, 784, 880, 988, 1047, 1175];
  function jingle() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.07, i * 0.09); }); }

  /* ---------- opening countdown / status ---------- */
  function phase() {
    var n = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o) || n < o) { return 'before'; }
    if (!isNaN(c) && n >= c) { return 'after'; }
    return 'open';
  }
  function nyDate(ms) {
    try {
      return new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { return ''; }
  }
  var cdBox = $('[data-countdown]'), msg = $('[data-msg]'), when = $('[data-when]'), label = $('[data-label]'), status = $('[data-status]');
  var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  var lastS = -1;
  function tick() {
    var p = phase(), o = Date.parse(NB.openingDate);
    if (p === 'before') {
      var diff = Math.max(0, o - Date.now());
      var d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      if (cdBox) { cdBox.hidden = false; }
      if (cells.d) { cells.d.textContent = pad(d); }
      if (cells.h) { cells.h.textContent = pad(h); }
      if (cells.m) { cells.m.textContent = pad(m); }
      if (cells.s) {
        cells.s.textContent = pad(s);
        if (s !== lastS && !reduce) { cells.s.classList.remove('tk'); void cells.s.offsetWidth; cells.s.classList.add('tk'); }
        lastS = s;
      }
      if (when) { when.textContent = 'Doors open ' + nyDate(o); }
      if (msg) { msg.hidden = true; }
      if (label) { label.hidden = false; }
      if (status) { status.textContent = 'Opening night: ' + nyDate(o) + ' (' + d + 'd ' + h + 'h to go)'; }
    } else {
      if (cdBox) { cdBox.hidden = true; }
      if (label) { label.hidden = true; }
      if (when) { when.textContent = ''; }
      var text = p === 'open' ? 'Now Open' : 'See you next Navidad';
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.textContent = text; }
    }
  }
  var timer = null;
  function startTimer() { if (timer === null) { timer = setInterval(tick, 1000); } }
  function stopTimer() { if (timer !== null) { clearInterval(timer); timer = null; } }
  if (cdBox || status) {
    tick(); startTimer();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopTimer(); } else { tick(); startTimer(); }
    });
  }

  /* ---------- reserve / inquire / facts ---------- */
  function showSoon(el) {
    var card = el.closest ? el.closest('[data-card]') : null;
    var s = card ? $('[data-soon]', card) : null;
    if (s) { s.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.closest && a.closest('[data-card]')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  var pack = $('[data-pack]');
  if (pack && NB.packageIncludes && NB.packageIncludes.length) {
    pack.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pack.appendChild(li); });
  }
  var hb = $('[data-hours]');
  if (hb && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }).toLowerCase(); } catch (e) { today = ''; }
    hb.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var b = document.createElement('span'); b.className = 'dy'; b.textContent = h.day;
      var d = document.createElement('span'); d.className = 'tm'; d.textContent = h.time;
      if (today && String(h.day).toLowerCase() === today) {
        li.className = 'today';
        var t = document.createElement('span'); t.className = 'td'; t.textContent = 'Today'; b.appendChild(t);
      }
      li.appendChild(b); li.appendChild(d);
      hb.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  $$('[data-venue]').forEach(function (e) { if (NB.venue) { e.textContent = NB.venue; } });
  $$('[data-address]').forEach(function (e) { if (NB.address) { e.textContent = NB.address; } });
  $$('[data-area]').forEach(function (e) { if (NB.area) { e.textContent = NB.area; } });
  $$('[data-map]').forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.setAttribute('href', a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
    a.hidden = false;
  });
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
    a.hidden = false;
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) { return; }
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  }

  /* ---------- reveal ---------- */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.12 });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- the pinball table ---------- */
  var table = $('[data-table]'), pf = $('[data-pf]'), cv = $('[data-pfc]');
  var ctx = (cv && cv.getContext) ? cv.getContext('2d') : null;
  if (table && pf && cv && ctx) {
    var W = 360, H = 520, BR = 8, G = 720, VMAX = 1100;
    var fgs = $$('.fg', pf), lit = [], rects = [];
    var ledBall = $('[data-ball]'), ledPts = $('[data-pts]'), ledLit = $('[data-lit]');
    var jackEl = $('[data-jack]'), sndBtn = $('[data-snd]');
    var score = 0, ballN = 1, litCount = 0;
    fgs.forEach(function () { lit.push(false); });

    var walls = [
      [3, 36, 3, 410], [3, 36, 36, 3], [36, 3, 280, 3], [280, 3, 357, 80],
      [357, 80, 357, 512], [324, 190, 324, 512], [324, 512, 357, 512],
      [3, 410, 86, 468], [324, 410, 238, 468]
    ];
    var bumpers = [
      { x: 104, y: 300, r: 19, f: 0 },
      { x: 220, y: 300, r: 19, f: 0 },
      { x: 162, y: 362, r: 19, f: 0 }
    ];
    var REST = 28 * Math.PI / 180, ACT = -32 * Math.PI / 180, FL = 62, FSPD = 17;
    var flips = [
      { px: 86, py: 468, side: 0, a: REST, w: 0, on: false },
      { px: 238, py: 468, side: 1, a: REST, w: 0, on: false }
    ];
    var ball = { x: 340.5, y: 502, vx: 0, vy: 0 };
    var state = 'wait', autoIn = 1.3, laneStill = 0;
    var parts = [];
    var vis = true, running = false, lastT = 0, raf = 0;
    var cw = 360, k = 1, dpr = 1;
    var staticMode = reduce || !window.requestAnimationFrame;

    function paintLed() {
      if (ledBall) { ledBall.textContent = String(Math.min(ballN, 3)); }
      if (ledPts) { ledPts.textContent = pad(score, 6); }
      if (ledLit) { ledLit.textContent = String(litCount); }
    }
    function addScore(n) { score += n; if (ledPts) { ledPts.textContent = pad(score, 6); } }
    function jack(a, b) {
      if (!jackEl) { return; }
      jackEl.textContent = a;
      var sm = document.createElement('small'); sm.textContent = b; jackEl.appendChild(sm);
      jackEl.classList.remove('show'); void jackEl.offsetWidth; jackEl.classList.add('show');
    }
    function spawn(x, y, n) {
      if (staticMode) { return; }
      var cols = ['#f0b94a', '#ffe08a', '#d41f3a', '#fff1d6'];
      for (var i = 0; i < n && parts.length < 70; i++) {
        var a = rnd(0, 6.283), sp = rnd(50, 200);
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rnd(0.4, 0.8), c: cols[i % 4] });
      }
    }

    function measure() {
      var pr = pf.getBoundingClientRect();
      if (!pr.width) { return; }
      cw = pr.width; k = W / pr.width;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var px = Math.round(cw * dpr), py = Math.round(cw * (H / W) * dpr);
      if (cv.width !== px || cv.height !== py) { cv.width = px; cv.height = py; }
      rects = fgs.map(function (f) {
        var r = f.getBoundingClientRect();
        return { x: (r.left - pr.left) * k, y: (r.top - pr.top) * k, w: r.width * k, h: r.height * k };
      });
      if (!running) { draw(); }
    }

    function lightFlag(i) {
      if (i < 0 || i >= fgs.length) { return; }
      var r = rects[i];
      if (lit[i]) { addScore(50); return; }
      lit[i] = true; litCount++;
      fgs[i].classList.add('lit'); fgs[i].setAttribute('aria-pressed', 'true');
      addScore(500);
      tone(NOTES[i % NOTES.length], 0.14, 'triangle', 0.07);
      if (r) { spawn(r.x + r.w / 2, r.y + r.h / 2, 8); }
      if (ledLit) { ledLit.textContent = String(litCount); }
      if (litCount >= fgs.length) { jackpot(); }
    }
    function jackpot() {
      addScore(5000);
      jack('Feliz Navidad', 'Jackpot');
      jingle();
      spawn(W / 2, 170, 36);
      setTimeout(function () {
        lit = lit.map(function () { return false; }); litCount = 0;
        fgs.forEach(function (f) { f.classList.remove('lit'); f.setAttribute('aria-pressed', 'false'); });
        paintLed();
      }, 3600);
    }
    fgs.forEach(function (f, i) {
      f.setAttribute('aria-pressed', 'false');
      f.addEventListener('click', function () { lightFlag(i); });
    });

    function launch() {
      state = 'play'; autoIn = 0; laneStill = 0;
      ball.x = 340.5; ball.y = 502; ball.vx = 0; ball.vy = -(960 + rnd(0, 50));
      tone(180, 0.18, 'sawtooth', 0.06);
    }
    function resetBall() {
      state = 'wait'; ball.x = 340.5; ball.y = 502; ball.vx = 0; ball.vy = 0; laneStill = 0;
    }
    function drain() {
      tone(160, 0.3, 'sawtooth', 0.06);
      ballN++;
      if (ballN > 3) {
        ballN = 1; score = 0;
        resetBall(); autoIn = null;
        jack('Game over', 'Press a flipper');
      } else {
        resetBall(); autoIn = 1.1;
      }
      paintLed();
    }

    function tipOf(f) {
      var dir = f.side === 0 ? 1 : -1;
      return { x: f.px + dir * FL * Math.cos(f.a), y: f.py + FL * Math.sin(f.a) };
    }
    function clampSpeed() {
      var s = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
      if (s > VMAX) { ball.vx *= VMAX / s; ball.vy *= VMAX / s; }
    }
    function hitSeg(x1, y1, x2, y2, rad, e) {
      var dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
      var t = l2 ? ((ball.x - x1) * dx + (ball.y - y1) * dy) / l2 : 0;
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      var cx = x1 + dx * t, cy = y1 + dy * t;
      var ox = ball.x - cx, oy = ball.y - cy, d = Math.sqrt(ox * ox + oy * oy), min = BR + rad;
      if (d >= min) { return; }
      var nx = 0, ny = -1;
      if (d > 0.0001) { nx = ox / d; ny = oy / d; }
      ball.x = cx + nx * min; ball.y = cy + ny * min;
      var vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        var ee = vn > -45 ? 0 : e;
        ball.vx -= (1 + ee) * vn * nx; ball.vy -= (1 + ee) * vn * ny;
      }
    }
    function hitFlip(f) {
      var t = tipOf(f), dx = t.x - f.px, dy = t.y - f.py, l2 = dx * dx + dy * dy;
      var u = ((ball.x - f.px) * dx + (ball.y - f.py) * dy) / l2;
      u = u < 0 ? 0 : (u > 1 ? 1 : u);
      var cx = f.px + dx * u, cy = f.py + dy * u, rad = 9 - 4 * u;
      var ox = ball.x - cx, oy = ball.y - cy, d = Math.sqrt(ox * ox + oy * oy), min = BR + rad;
      if (d >= min) { return; }
      var nx = 0, ny = -1;
      if (d > 0.0001) { nx = ox / d; ny = oy / d; }
      ball.x = cx + nx * min; ball.y = cy + ny * min;
      var rx = cx - f.px, ry = cy - f.py, sx, sy;
      if (f.side === 0) { sx = f.w * (-ry); sy = f.w * rx; } else { sx = f.w * ry; sy = f.w * (-rx); }
      var rvx = ball.vx - sx, rvy = ball.vy - sy, vn = rvx * nx + rvy * ny;
      if (vn < 0) {
        var e = Math.abs(f.w) > 1 ? 0.55 : 0.2;
        ball.vx -= (1 + e) * vn * nx; ball.vy -= (1 + e) * vn * ny;
        if (Math.abs(f.w) > 1) { tone(220, 0.05, 'square', 0.04); }
      }
    }

    function sub(h) {
      var i;
      for (i = 0; i < 2; i++) {
        var f = flips[i], target = f.on ? ACT : REST, da = target - f.a;
        if (Math.abs(da) < 0.0001) { f.w = 0; }
        else {
          var stp = Math.min(Math.abs(da), FSPD * h);
          f.a += da > 0 ? stp : -stp;
          f.w = (da > 0 ? 1 : -1) * stp / h;
        }
      }
      ball.vy += G * h;
      ball.x += ball.vx * h; ball.y += ball.vy * h;
      for (i = 0; i < walls.length; i++) { hitSeg(walls[i][0], walls[i][1], walls[i][2], walls[i][3], 2, 0.5); }
      for (i = 0; i < bumpers.length; i++) {
        var b = bumpers[i], ox = ball.x - b.x, oy = ball.y - b.y, d = Math.sqrt(ox * ox + oy * oy), min = BR + b.r;
        if (d < min) {
          var nx = d > 0.001 ? ox / d : 0, ny = d > 0.001 ? oy / d : -1;
          ball.x = b.x + nx * min; ball.y = b.y + ny * min;
          var sp = Math.max(420, Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) * 0.8);
          ball.vx = nx * sp; ball.vy = ny * sp;
          b.f = 1; addScore(100); spawn(ball.x, ball.y, 5);
          tone(330 + i * 110, 0.09, 'square', 0.05);
        }
      }
      hitFlip(flips[0]); hitFlip(flips[1]);
      clampSpeed();
    }

    function step(dt) {
      if (dt > 1 / 30) { dt = 1 / 30; }
      var i, n = 8, h = dt / n;
      for (i = 0; i < parts.length; i++) {
        var p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt;
      }
      parts = parts.filter(function (p2) { return p2.life > 0; });
      for (i = 0; i < bumpers.length; i++) { if (bumpers[i].f > 0) { bumpers[i].f = Math.max(0, bumpers[i].f - dt * 5); } }
      if (state === 'wait') {
        for (i = 0; i < 2; i++) { var f = flips[i]; f.a += ((f.on ? ACT : REST) - f.a) * Math.min(1, dt * 20); f.w = 0; }
        if (autoIn !== null) { autoIn -= dt; if (autoIn <= 0) { launch(); } }
        return;
      }
      for (i = 0; i < n; i++) { sub(h); }
      for (i = 0; i < rects.length; i++) {
        var r = rects[i];
        if (ball.x > r.x - 3 && ball.x < r.x + r.w + 3 && ball.y > r.y - 3 && ball.y < r.y + r.h + 3) {
          lightFlag(i);
          ball.vx *= 0.992; ball.vy *= 0.992;
        }
      }
      if (ball.x > 326 && ball.y > 470 && Math.abs(ball.vy) < 8) {
        laneStill += dt;
        if (laneStill > 0.5) { launch(); }
      } else { laneStill = 0; }
      if (ball.y > H + 30) { drain(); }
    }

    function drawFlip(f) {
      var t = tipOf(f), dx = t.x - f.px, dy = t.y - f.py, l = Math.sqrt(dx * dx + dy * dy);
      var nx = -dy / l, ny = dx / l;
      ctx.fillStyle = '#f0b94a';
      ctx.beginPath();
      ctx.moveTo(f.px + nx * 9, f.py + ny * 9); ctx.lineTo(t.x + nx * 5, t.y + ny * 5);
      ctx.lineTo(t.x - nx * 5, t.y - ny * 5); ctx.lineTo(f.px - nx * 9, f.py - ny * 9); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(f.px, f.py, 9, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(t.x, t.y, 5, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#d41f3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.px, f.py); ctx.lineTo(t.x, t.y); ctx.stroke();
      ctx.fillStyle = '#8e0c22'; ctx.beginPath(); ctx.arc(f.px, f.py, 4, 0, 6.283); ctx.fill();
    }
    function draw() {
      var s = cw / W * dpr;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var i, b;
      for (i = 0; i < bumpers.length; i++) {
        b = bumpers[i];
        var pul = 1 + b.f * 0.12;
        ctx.beginPath(); ctx.arc(b.x, b.y, (b.r + 5) * pul, 0, 6.283); ctx.fillStyle = '#f0b94a'; ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, (b.r + 1) * pul, 0, 6.283); ctx.fillStyle = b.f > 0.3 ? '#ffe9a8' : '#a50f28'; ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, (b.r - 7) * pul, 0, 6.283); ctx.fillStyle = b.f > 0.3 ? '#fff' : '#d41f3a'; ctx.fill();
      }
      drawFlip(flips[0]); drawFlip(flips[1]);
      for (i = 0; i < parts.length; i++) {
        var p = parts[i]; ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.c;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(ball.x + 1.5, ball.y + 3, BR, 0, 6.283); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
      var gr = ctx.createRadialGradient(ball.x - 2.5, ball.y - 3, 1, ball.x, ball.y, BR);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#d5dbe2'); gr.addColorStop(1, '#4a5059');
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, 6.283); ctx.fillStyle = gr; ctx.fill();
    }

    function frame(t) {
      if (!running) { return; }
      var dt = lastT ? (t - lastT) / 1000 : 0.016;
      lastT = t;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function go() {
      if (staticMode || running || !vis || document.hidden) { return; }
      running = true; lastT = 0; raf = requestAnimationFrame(frame);
    }
    function halt() { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    function press(side, on) {
      var f = flips[side]; if (staticMode) { return; }
      if (f.on === on) { return; }
      f.on = on;
      var btn = $('[data-flip="' + (side === 0 ? 'l' : 'r') + '"]');
      if (btn) { btn.classList.toggle('down', on); }
      if (on) {
        tone(120, 0.05, 'square', 0.04);
        if (state === 'wait' && running) { launch(); }
      }
    }
    $$('[data-flip]').forEach(function (btn) {
      var side = btn.getAttribute('data-flip') === 'l' ? 0 : 1;
      btn.addEventListener('pointerdown', function (e) { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } press(side, true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) {
        btn.addEventListener(ev, function () { press(side, false); });
      });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !vis) { return; }
      var tg = e.target && e.target.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') { return; }
      var kk = e.key;
      if (kk === 'z' || kk === 'Z' || kk === 'ArrowLeft') { press(0, true); }
      else if (kk === 'm' || kk === 'M' || kk === 'ArrowRight') { press(1, true); }
    });
    document.addEventListener('keyup', function (e) {
      var kk = e.key;
      if (kk === 'z' || kk === 'Z' || kk === 'ArrowLeft') { press(0, false); }
      else if (kk === 'm' || kk === 'M' || kk === 'ArrowRight') { press(1, false); }
    });
    window.addEventListener('blur', function () { press(0, false); press(1, false); });

    if (sndBtn) {
      sndBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        sndBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
        sndBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        if (soundOn) { audio(); tone(880, 0.1, 'triangle', 0.07); }
      });
    }

    if (staticMode) { table.classList.add('static'); }
    paintLed();
    measure();
    if ('ResizeObserver' in window) { new ResizeObserver(measure).observe(pf); } else { window.addEventListener('resize', measure); }
    window.addEventListener('load', measure);
    fgs.forEach(function (f) { var im = $('img', f); if (im && !im.complete) { im.addEventListener('load', measure); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        vis = es[0].isIntersecting;
        if (vis) { go(); } else { halt(); }
      }, { threshold: 0.3 }).observe(pf);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { halt(); } else { go(); } });
    draw();
    go();
  }

  /* ---------- splash: enter ---------- */
  var enter = $('[data-enter]');
  if (enter) { enter.addEventListener('click', function () { /* link navigates; nothing to block */ }); }

  root.setAttribute('data-ready', '1');
})();
