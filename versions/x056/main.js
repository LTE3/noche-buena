(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var body = document.body;
  var isHome = body.classList.contains('home');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- the plaza (inline SVG) ---------- */
  function sceneSVG() {
    var i, s = '';
    s += '<svg class="scene-svg" viewBox="0 0 360 310" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12030a"/><stop offset=".6" stop-color="#4b0e1b"/><stop offset="1" stop-color="#8a1f31"/></linearGradient>' +
      '<linearGradient id="gStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b79a74"/><stop offset=".45" stop-color="#f6e8cb"/><stop offset="1" stop-color="#a88a64"/></linearGradient>' +
      '<radialGradient id="gWater" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#a42438"/><stop offset=".7" stop-color="#4c0a18"/><stop offset="1" stop-color="#2e0510"/></radialGradient>' +
      '<radialGradient id="gGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".32"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f0c17"/><stop offset="1" stop-color="#1c0408"/></linearGradient>' +
      '</defs><rect width="360" height="310" fill="url(#gSky)"/>';
    for (i = 0; i < 28; i++) {
      s += '<circle cx="' + ((i * 97) % 360) + '" cy="' + (((i * 53) % 120) + 6) + '" r="' + (i % 3 ? 0.7 : 1.3) + '" fill="#fff1d2" opacity=".55"/>';
    }
    s += '<g transform="translate(0,60)">';
    var B = [[0, 46, 128], [46, 38, 142], [84, 52, 122], [136, 30, 150], [214, 32, 148], [246, 50, 124], [296, 64, 134]], b, j, k;
    for (i = 0; i < B.length; i++) {
      b = B[i];
      s += '<rect x="' + b[0] + '" y="' + b[2] + '" width="' + b[1] + '" height="' + (172 - b[2]) + '" fill="#2d0a12"/>';
      for (j = 0; j < Math.floor(b[1] / 14); j++) {
        for (k = 0; k < 3; k++) {
          if ((i + j + k) % 4 !== 0) s += '<path d="M' + (b[0] + 4 + j * 14) + ' ' + (b[2] + 18 + k * 12 + 9) + 'v-6a3 3 0 0 1 6 0v6z" fill="#ffd070" opacity="' + (((i + j * 2 + k) % 3) ? .85 : .45) + '"/>';
        }
      }
    }
    s += '<rect x="318" y="86" width="24" height="52" fill="#3a0d17"/><path d="M314 86L330 56L346 86Z" fill="#5a1220"/><path d="M324 100v-8a6 6 0 0 1 12 0v8z" fill="#ffd070"/><circle cx="330" cy="52" r="3" fill="#f0c25e"/>';
    s += '<rect y="170" width="360" height="140" fill="url(#gFloor)"/>';
    for (i = 0; i < 5; i++) {
      s += '<ellipse cx="180" cy="214" rx="' + (74 + i * 44) + '" ry="' + (12 + i * 10) + '" fill="none" stroke="#f7ead0" stroke-opacity="' + (0.11 - i * 0.015).toFixed(3) + '" stroke-width="1.2"/>';
    }
    var T = [[14, 146], [348, 146]], t, lc;
    for (i = 0; i < 2; i++) {
      t = T[i];
      s += '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="30" fill="#26080f"/><circle cx="' + (t[0] + (i ? -16 : 16)) + '" cy="' + (t[1] + 14) + '" r="20" fill="#26080f"/>' +
        '<rect x="' + (t[0] - 2 + (i ? -4 : 4)) + '" y="160" width="5" height="26" fill="#26080f"/>';
      for (j = 0; j < 16; j++) {
        lc = j % 2 ? '#ff4a5e' : '#ffd070';
        s += '<circle cx="' + (t[0] + Math.cos(j * 2.4) * (8 + (j * 7) % 24)).toFixed(1) + '" cy="' + (t[1] + Math.sin(j * 2.4) * (8 + (j * 5) % 24)).toFixed(1) + '" r="1.8" fill="' + lc + '"/>';
      }
    }
    var L = [58, 302];
    for (i = 0; i < 2; i++) {
      s += '<circle cx="' + L[i] + '" cy="92" r="42" fill="url(#gGlow)"/><rect x="' + (L[i] - 1.5) + '" y="98" width="3" height="94" fill="#8f5d17"/>' +
        '<ellipse cx="' + L[i] + '" cy="192" rx="9" ry="3" fill="#8f5d17"/><circle cx="' + L[i] + '" cy="92" r="7" fill="#fff0c8"/><path d="M' + (L[i] - 8) + ' 86h16l-8-8z" fill="#8f5d17"/>';
    }
    s += '<ellipse cx="180" cy="208" rx="100" ry="18" fill="url(#gGlow)" opacity=".45"/>';
    s += '<path d="M68 206v12a112 24 0 0 0 224 0v-12z" fill="url(#gStone)"/><path d="M68 206v12a112 24 0 0 0 224 0v-12" fill="none" stroke="#6a4f2d" stroke-opacity=".5"/>';
    s += '<ellipse cx="180" cy="206" rx="112" ry="24" fill="url(#gStone)"/><ellipse cx="180" cy="207" rx="100" ry="19" fill="url(#gWater)"/>';
    s += '<ellipse cx="180" cy="208" rx="70" ry="11" fill="none" stroke="#f7ead0" stroke-opacity=".22"/><ellipse cx="180" cy="208" rx="42" ry="6" fill="none" stroke="#f7ead0" stroke-opacity=".22"/>';
    for (i = 0; i < 9; i++) {
      s += '<path d="M' + (136 + i * 11) + ' 178v' + (22 + (i % 3) * 3) + '" stroke="#f7ead0" stroke-opacity=".3" stroke-width="1.2"/>';
    }
    s += '<rect x="173" y="132" width="14" height="38" fill="url(#gStone)"/>';
    s += '<path d="M128 168v8a52 11 0 0 0 104 0v-8z" fill="url(#gStone)"/><ellipse cx="180" cy="168" rx="52" ry="11" fill="url(#gStone)"/><ellipse cx="180" cy="169" rx="45" ry="8" fill="url(#gWater)"/>';
    s += '<path d="M154 132v4a26 6 0 0 0 52 0v-4z" fill="url(#gStone)"/><ellipse cx="180" cy="132" rx="26" ry="6" fill="url(#gStone)"/><ellipse cx="180" cy="132.5" rx="21" ry="4" fill="url(#gWater)"/>';
    s += '<rect x="178" y="114" width="4" height="18" fill="#f0c25e"/><circle cx="180" cy="112" r="5" fill="#f6d98a"/>';
    s += '</g></svg>';
    return s;
  }

  var scene = $('[data-scene]');
  var jets = null;
  if (scene) scene.insertAdjacentHTML('afterbegin', sceneSVG());

  /* ---------- water jets (canvas) ---------- */
  function Jets(canvas, box) {
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return null;
    var W = 0, H = 0, parts = [], energy = 0.3, acc = 0, running = false, last = 0, inView = true;
    function size() {
      var r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      var k = W / 360, r = Math.random(), side = r < 0.34 ? -1 : (r < 0.68 ? 1 : 0), e = 0.55 + energy * 0.55;
      var p = { x: W * 0.5, y: H * 0.5935, r: (0.9 + Math.random() * 1.1) * k * 1.15 };
      if (side === 0) { p.vx = (Math.random() - 0.5) * 30 * k; p.vy = -(190 + Math.random() * 50) * k * e; }
      else { p.vx = side * (28 + Math.random() * 52) * k; p.vy = -(135 + Math.random() * 45) * k * e; }
      parts.push(p);
    }
    function step(dt) {
      var k = W / 360, g = 430 * k, i, p, floor;
      acc += (55 + 120 * energy) * dt;
      while (acc >= 1 && parts.length < 200) { spawn(); acc -= 1; }
      if (acc > 3) acc = 0;
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i];
        p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        floor = Math.abs(p.x - W / 2) < 50 * k ? H * 0.735 : H * 0.855;
        if (p.vy > 0 && p.y > floor) parts.splice(i, 1);
      }
      energy = Math.max(0.3, energy - dt * 0.3);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,240,205,.88)';
      ctx.beginPath();
      for (var i = 0; i < parts.length; i++) { ctx.moveTo(parts[i].x + parts[i].r, parts[i].y); ctx.arc(parts[i].x, parts[i].y, parts[i].r, 0, 6.2832); }
      ctx.fill();
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      step(dt); draw();
      requestAnimationFrame(frame);
    }
    function start() { if (reduce || running || document.hidden || !inView) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    function stop() { running = false; }
    size();
    if (reduce) { for (var n = 0; n < 40; n++) step(0.03); draw(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) start(); else stop(); }).observe(box);
    }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce) draw(); }, 150); });
    start();
    return { burst: function () { energy = Math.min(1.7, energy + 0.9); start(); } };
  }
  var canvas = $('[data-jets]');
  if (scene && canvas) jets = Jets(canvas, scene);

  /* ---------- coins and wishes ---------- */
  var fx = $('[data-fx]'), wishEl = $('[data-wish]'), wishes = 0, flying = 0;
  var MSG = ['Wish made. Salud!', 'The water is listening.', 'Two wishes. Greedy, and we love it.', 'Que lluevan buenas noches.', 'Feliz Navidad!'];
  function land(x, y) {
    wishes++;
    if (jets) jets.burst();
    if (fx && fx.animate) {
      [0, 170].forEach(function (delay) {
        var rip = document.createElement('div');
        rip.className = 'rip'; rip.style.left = x + 'px'; rip.style.top = y + 'px';
        fx.appendChild(rip);
        var a = rip.animate([{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 1100, delay: delay, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' });
        a.onfinish = function () { if (rip.parentNode) rip.parentNode.removeChild(rip); };
      });
    }
    if (wishEl) wishEl.textContent = wishes > 5 ? wishes + ' wishes in the fountain. Salud!' : MSG[(wishes - 1) % MSG.length];
  }
  function toss(clientX, clientY) {
    if (!scene || !fx || flying >= 6) return;
    var r = scene.getBoundingClientRect(), W = r.width, H = r.height;
    var tx = (clientX == null) ? W * (0.3 + Math.random() * 0.4) : clamp(clientX - r.left, W * 0.26, W * 0.74);
    var ty = H * 0.858 + (Math.random() - 0.5) * H * 0.04;
    var sx = W * 0.5 + (Math.random() - 0.5) * W * 0.3, sy = H + 12;
    var mx = (sx + tx) / 2, my = Math.min(sy, ty) - H * 0.4;
    if (!fx.animate || reduce) { land(tx, ty); return; }
    var coin = document.createElement('div');
    coin.className = 'coin'; fx.appendChild(coin); flying++;
    var a = coin.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1.2) rotate(0deg)' },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.5) rotate(360deg)', offset: 0.5 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.8) rotate(720deg)' }
    ], { duration: 780, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = function () {
      flying--; if (coin.parentNode) coin.parentNode.removeChild(coin);
      land(tx, ty);
    };
  }
  if (scene) {
    scene.addEventListener('click', function (e) { toss(e.clientX, e.clientY); });
  }
  var tossBtn = $('[data-toss]');
  if (tossBtn) tossBtn.addEventListener('click', function () { toss(null, null); });

  /* ---------- clock ---------- */
  var ticks = $('[data-ticks]');
  if (ticks) {
    var tk = '', a;
    for (a = 0; a < 12; a++) {
      var sn = Math.sin(a * Math.PI / 6), cs = Math.cos(a * Math.PI / 6);
      tk += '<line x1="' + (100 + sn * 28).toFixed(1) + '" y1="' + (112 - cs * 28).toFixed(1) + '" x2="' + (100 + sn * 32).toFixed(1) + '" y2="' + (112 - cs * 32).toFixed(1) + '"/>';
    }
    ticks.innerHTML = tk;
  }
  var hh = $('[data-hand="h"]'), hm = $('[data-hand="m"]'), hs = $('[data-hand="s"]');
  var clockFmt = null;
  try { clockFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }); } catch (e) { clockFmt = null; }
  function clock() {
    if (!hh || !hm || !hs) return;
    var d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    if (clockFmt) {
      clockFmt.formatToParts(d).forEach(function (p) {
        if (p.type === 'hour') h = parseInt(p.value, 10) % 24;
        if (p.type === 'minute') m = parseInt(p.value, 10);
        if (p.type === 'second') s = parseInt(p.value, 10);
      });
    }
    hh.setAttribute('transform', 'rotate(' + ((h % 12) * 30 + m * 0.5) + ' 100 112)');
    hm.setAttribute('transform', 'rotate(' + (m * 6 + s * 0.1) + ' 100 112)');
    hs.setAttribute('transform', 'rotate(' + (s * 6) + ' 100 112)');
  }

  /* ---------- bandstand ---------- */
  var bandEl = $('[data-band-art]');
  function bandSVG() {
    var i, s = '<svg viewBox="0 0 320 230" aria-hidden="true" focusable="false"><defs>' +
      '<radialGradient id="gInner" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#b3541f"/><stop offset="1" stop-color="#5a1220"/></radialGradient>' +
      '<linearGradient id="gPost" x1="0" x2="1"><stop offset="0" stop-color="#d9c29c"/><stop offset=".5" stop-color="#fbf0d8"/><stop offset="1" stop-color="#b89c72"/></linearGradient>' +
      '<radialGradient id="gLamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>';
    s += '<ellipse cx="160" cy="218" rx="146" ry="10" fill="#000" opacity=".35"/>';
    s += '<rect x="112" y="204" width="96" height="8" rx="2" fill="#c9b08a"/><rect x="122" y="196" width="76" height="8" rx="2" fill="#e3d0ac"/>';
    s += '<rect x="44" y="70" width="232" height="100" fill="url(#gInner)"/>';
    s += '<g class="mus m1"><circle cx="86" cy="112" r="9" fill="#1a0508"/><path d="M72 168V130q0-10 14-10t14 10V168z" fill="#1a0508"/><ellipse cx="104" cy="146" rx="11" ry="14" fill="#8e1220" stroke="#1a0508" stroke-width="2"/><path d="M108 134L132 104" stroke="#1a0508" stroke-width="3" stroke-linecap="round"/></g>';
    s += '<g class="mus m2"><circle cx="160" cy="106" r="9" fill="#1a0508"/><path d="M146 168V126q0-10 14-10t14 10V168z" fill="#1a0508"/><path d="M148 128L138 108M172 128L182 108" stroke="#1a0508" stroke-width="5" stroke-linecap="round"/><ellipse cx="136" cy="102" rx="5" ry="8" fill="#f0c25e"/><ellipse cx="184" cy="102" rx="5" ry="8" fill="#f0c25e"/></g>';
    s += '<g class="mus m3"><circle cx="234" cy="112" r="9" fill="#1a0508"/><path d="M220 168V130q0-10 14-10t14 10V168z" fill="#1a0508"/><path d="M242 126L266 114" stroke="#f0c25e" stroke-width="4" stroke-linecap="round"/><path d="M264 104L280 96V128L264 122Z" fill="#f0c25e"/></g>';
    s += '<rect x="44" y="150" width="232" height="4" fill="#e3d0ac"/>';
    for (i = 0; i < 20; i++) s += '<rect x="' + (50 + i * 11.5) + '" y="154" width="3" height="14" fill="#e3d0ac"/>';
    s += '<rect x="34" y="168" width="252" height="30" fill="#c9b08a"/><rect x="30" y="164" width="260" height="6" rx="2" fill="#f3e4c6"/>';
    [44, 128, 192, 276].forEach(function (x) { s += '<rect x="' + (x - 4) + '" y="70" width="8" height="98" fill="url(#gPost)"/>'; });
    var cols = ['#c41e3a', '#f7ead0'], bx;
    for (i = 0; i < 8; i++) {
      bx = 14 + 36.5 * i;
      s += '<path d="M160 22L' + bx + ' 70H' + (bx + 36.5) + 'Z" fill="' + cols[i % 2] + '"/><path d="M' + bx + ' 70a18.25 18.25 0 0 0 36.5 0z" fill="' + cols[i % 2] + '"/>';
    }
    s += '<path d="M160 22L14 70H306Z" fill="url(#gInner)" opacity=".0"/>';
    s += '<path d="M160 12V-2M160 0L178 5L160 10Z" stroke="#f0c25e" stroke-width="1.5" fill="#f0c25e"/><circle cx="160" cy="20" r="6" fill="#f6d98a"/>';
    [64, 112, 160, 208, 256].forEach(function (x) {
      s += '<g class="lan"><circle cx="' + x + '" cy="98" r="18" fill="url(#gLamp)"/><path d="M' + x + ' 88v4" stroke="#f0c25e" stroke-width="1.5"/><rect x="' + (x - 5) + '" y="92" width="10" height="13" rx="4" fill="#ffd070"/></g>';
    });
    return s + '</svg>';
  }
  var bandBtn = $('[data-band-btn]'), notesEl = $('[data-notes]'), noteTimer = null;
  if (bandEl) bandEl.insertAdjacentHTML('afterbegin', bandSVG());
  function note() {
    if (!notesEl || document.hidden || reduce) return;
    if (notesEl.childNodes.length > 10) return;
    var n = document.createElement('span');
    n.className = 'nt';
    n.style.left = (22 + Math.random() * 56) + '%';
    n.style.setProperty('--dx', ((Math.random() - 0.5) * 70).toFixed(0) + 'px');
    n.style.setProperty('--rot', ((Math.random() - 0.5) * 50).toFixed(0) + 'deg');
    n.innerHTML = Math.random() > 0.5
      ? '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 18V5l11-2v13" fill="none" stroke="#f8dc94" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.5" cy="18" rx="3.5" ry="2.8" fill="#f8dc94"/><ellipse cx="17.5" cy="16" rx="3.5" ry="2.8" fill="#f8dc94"/></svg>'
      : '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M10 19V4" stroke="#ff7d8c" stroke-width="2.6"/><path d="M10 4q8 2 7 8" fill="none" stroke="#ff7d8c" stroke-width="2.6"/><ellipse cx="7" cy="19" rx="4" ry="3" fill="#ff7d8c"/></svg>';
    notesEl.appendChild(n);
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 2800);
  }
  if (bandBtn && bandEl) {
    bandBtn.addEventListener('click', function () {
      var on = !bandEl.classList.contains('band-on');
      bandEl.classList.toggle('band-on', on);
      bandBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bandBtn.textContent = on ? 'Take five' : 'Strike up the band';
      clearInterval(noteTimer);
      if (on) { note(); noteTimer = setInterval(note, 420); }
    });
  }

  /* ---------- countdown / status ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var cdWrap = $('[data-cd-wrap]');
  var statusEls = $$('[data-status]');
  var dateEl = $('[data-open-date]');
  function setStatus(txt) { statusEls.forEach(function (e) { e.textContent = txt; }); }
  function tick() {
    clock();
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime(), now = Date.now();
    if (isNaN(open)) return;
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var vals = { d: pad(Math.floor(s / 86400)), h: pad(Math.floor(s % 86400 / 3600)), m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60) };
      $$('[data-cd]').forEach(function (e) { e.textContent = vals[e.getAttribute('data-cd')]; });
      if (cdWrap) cdWrap.hidden = false;
      setStatus(isHome ? 'Opening night is coming' : 'Soon');
      if (dateEl) {
        try {
          dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ', New York time';
        } catch (e) { dateEl.textContent = ''; }
      }
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (dateEl) dateEl.textContent = '';
      setStatus(now < close ? 'Now Open' : 'See you next Navidad');
    }
  }
  tick();
  var cdTimer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    clearInterval(cdTimer);
    if (!document.hidden) { tick(); cdTimer = setInterval(tick, 1000); }
  });

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (jets) jets.burst();
      toss(null, null);
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 480);
    });
  }

  /* ---------- facts from config ---------- */
  $$('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); } });
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (r) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = r.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = r.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var vn = $('[data-venue]'); if (vn && NB.venue) vn.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; ap.target = '_blank'; ap.rel = 'noopener'; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; gg.target = '_blank'; gg.rel = 'noopener'; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; ig.target = '_blank'; ig.rel = 'noopener'; }
  $$('[data-inquire]').forEach(function (el) {
    if (NB.email) { el.setAttribute('href', 'mailto:' + NB.email); return; }
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var note2 = el.parentNode.querySelector('[data-soon]');
      if (note2) note2.hidden = false;
    });
  });

  /* ---------- nav ---------- */
  var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    if (!btn || !menu) return;
    menu.classList.toggle('open', o);
    btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !btn.contains(e.target)) setMenu(false); });
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
})();
