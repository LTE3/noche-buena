/* Noche Buena v06 "La Ventana" */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------- the lit room (inline svg) ---------------- */
  var uid = 0;
  function fig(cls, x, sc, body) {
    return '<g transform="translate(' + x + ' 335) scale(' + sc + ')"><g class="sil ' + cls + '">' + body + '</g></g>';
  }
  function sceneSVG() {
    uid++;
    var id = uid, s = '';
    s += '<svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">';
    s += '<defs>' +
      '<radialGradient id="wl' + id + '" cx="50%" cy="62%" r="78%"><stop offset="0" stop-color="#fff2da"/><stop offset=".45" stop-color="#f6a37a"/><stop offset="1" stop-color="#8a1c26"/></radialGradient>' +
      '<linearGradient id="fl' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2a22"/><stop offset="1" stop-color="#2c0d10"/></linearGradient>' +
      '<radialGradient id="gl' + id + '"><stop offset="0" stop-color="#fff6e2" stop-opacity=".95"/><stop offset="1" stop-color="#fff6e2" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tr' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a3324"/><stop offset=".6" stop-color="#14573a"/><stop offset="1" stop-color="#0a3324"/></linearGradient>' +
      '</defs>';
    s += '<rect width="300" height="360" fill="url(#wl' + id + ')"/>';
    /* wallpaper stripes */
    s += '<g opacity=".1" stroke="#5a0f1a" stroke-width="6">';
    for (var x = 15; x < 300; x += 30) { s += '<path d="M' + x + ' 0V262"/>'; }
    s += '</g>';
    /* dado rail + wainscot + floor */
    s += '<rect y="262" width="300" height="5" fill="#3d0d14" opacity=".55"/>';
    s += '<rect y="267" width="300" height="29" fill="#5a1520" opacity=".6"/>';
    s += '<rect y="296" width="300" height="64" fill="url(#fl' + id + ')"/>';
    s += '<path d="M0 312H300M0 330H300M0 348H300" stroke="#000" stroke-opacity=".18"/>';
    s += '<ellipse cx="150" cy="338" rx="124" ry="13" fill="#8e1b25" opacity=".6"/>';
    s += '<ellipse cx="150" cy="338" rx="108" ry="9" fill="none" stroke="#f6ead2" stroke-opacity=".28"/>';
    /* warm glow behind the dancers */
    s += '<ellipse cx="140" cy="300" rx="120" ry="90" fill="url(#gl' + id + ')" opacity=".42"/>';
    /* string lights */
    s += '<path d="M0 100Q150 150 300 100" fill="none" stroke="#2a0a10" stroke-width="1.6"/>';
    var cols = ['#e23a3a', '#fff1d6', '#3fae74', '#fff1d6'];
    for (var i = 0; i < 10; i++) {
      var t = 0.05 + i * 0.1, bx = Math.round(t * 300), by = (100 + 100 * t * (1 - t)).toFixed(1);
      s += '<g class="bulb" style="animation-delay:' + (-(i * 0.37)).toFixed(2) + 's">' +
        '<circle cx="' + bx + '" cy="' + (+by + 4) + '" r="9" fill="' + cols[i % 4] + '" opacity=".3"/>' +
        '<ellipse cx="' + bx + '" cy="' + (+by + 4) + '" rx="3.2" ry="4.4" fill="' + cols[i % 4] + '"/>' +
        '<rect x="' + (bx - 1.6) + '" y="' + (+by - 1) + '" width="3.2" height="3" fill="#2a0a10"/></g>';
    }
    /* tree */
    s += '<circle cx="262" cy="270" r="62" fill="url(#gl' + id + ')" opacity=".28" class="glow-pulse"/>';
    s += '<rect x="258" y="318" width="8" height="18" fill="#2a0a10"/>';
    s += '<path d="M262 206L246 244H278Z" fill="url(#tr' + id + ')"/>';
    s += '<path d="M262 230L238 281H286Z" fill="url(#tr' + id + ')"/>';
    s += '<path d="M262 262L228 322H296Z" fill="url(#tr' + id + ')"/>';
    s += '<path d="M262 206L246 244M262 230L238 281M262 262L228 322" stroke="#3fae74" stroke-opacity=".5" stroke-width="1" fill="none"/>';
    s += '<polygon points="262,195 264,200.2 269.6,200.5 265.2,204.1 266.7,209.5 262,206.4 257.3,209.5 258.8,204.1 254.4,200.5 260,200.2" fill="#fff1d6"/>';
    var orn = [[262, 222, '#e23a3a'], [254, 236, '#fff1d6'], [271, 240, '#e23a3a'], [246, 262, '#fff1d6'], [262, 255, '#e23a3a'],
      [278, 266, '#fff1d6'], [238, 290, '#e23a3a'], [254, 296, '#fff1d6'], [272, 292, '#e23a3a'], [286, 306, '#fff1d6'], [246, 311, '#e23a3a']];
    for (var k = 0; k < orn.length; k++) {
      s += '<g class="bulb" style="animation-delay:' + (-(k * 0.29)).toFixed(2) + 's"><circle cx="' + orn[k][0] + '" cy="' + orn[k][1] + '" r="7" fill="' + orn[k][2] + '" opacity=".28"/><circle cx="' + orn[k][0] + '" cy="' + orn[k][1] + '" r="2.8" fill="' + orn[k][2] + '"/></g>';
    }
    /* presents */
    s += '<rect x="234" y="322" width="18" height="13" fill="#b8222f"/><rect x="241" y="322" width="4" height="13" fill="#fff1d6"/>';
    s += '<rect x="272" y="324" width="16" height="11" fill="#1b5a3f"/><rect x="278" y="324" width="4" height="11" fill="#fff1d6"/>';
    /* dancers */
    var T = '<circle cx="0" cy="-108" r="9"/><path d="M-9 -96L9 -96L8 -50L-8 -50Z"/><path d="M-8 -50L8 -50L16 0L6 0L0 -30L-6 0L-16 0Z"/>' +
      '<path class="arm wave" d="M8 -92Q26 -108 20 -132"/><path class="arm waveL" d="M-8 -92Q-26 -108 -20 -132"/>';
    var W = '<path d="M-10 -76Q-24 -36 -34 0L34 0Q24 -36 10 -76Z"/><path d="M-9 -97Q0 -102 9 -97L10 -76L-10 -76Z"/>' +
      '<circle cx="0" cy="-110" r="10"/><circle cx="8" cy="-118" r="5"/>' +
      '<path class="arm wave" d="M8 -94Q28 -108 30 -134"/><path class="arm" d="M-8 -94Q-24 -80 -20 -62"/>';
    var M = '<circle cx="0" cy="-112" r="10"/><path d="M-13 -98L13 -98L15 -50L-15 -50Z"/>' +
      '<path d="M-15 -52L15 -52L16 0L3 0L1 -34L-1 -34L-3 0L-16 0Z"/>' +
      '<path class="arm" d="M-13 -92Q-28 -110 -34 -128"/><path class="arm" d="M13 -92Q26 -72 20 -54"/>';
    var C = '<circle cx="0" cy="-62" r="7"/><path d="M-7 -54L7 -54L6 -26L-6 -26Z"/><path d="M-6 -28L6 -28L8 0L2 0L0 -16L-2 0L-8 0Z"/>' +
      '<path class="arm" d="M-6 -50Q-16 -58 -14 -72"/><path class="arm" d="M6 -50Q16 -58 14 -72"/>';
    s += fig('s1', 45, 0.85, T) + fig('s2', 112, 0.85, W) + fig('s3', 162, 0.85, M) + fig('s4', 207, 0.85, C);
    s += '</svg>';
    return s;
  }
  qa('[data-scene]').forEach(function (el) { el.innerHTML = sceneSVG(); });

  /* ---------------- flag garland inside the glass ---------------- */
  qa('[data-garland]').forEach(function (el) {
    var flags = NB.flags || [];
    if (!flags.length) return;
    var base = el.getAttribute('data-flagbase') || '../../../assets/flags/';
    var r0 = Math.ceil(flags.length / 2);
    var rows = [{ n: r0, y0: 7, d: 4, from: 0 }, { n: flags.length - r0, y0: 36, d: 5, from: r0 }];
    var svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    rows.forEach(function (r) { svg += '<path d="M0 ' + r.y0 + ' Q50 ' + (r.y0 + 2 * r.d) + ' 100 ' + r.y0 + '"/>'; });
    svg += '</svg>';
    var names = flags.map(function (f) { return f.name; }).join(', ');
    var ul = '<ul class="flags" aria-label="Flags: ' + names + '">';
    rows.forEach(function (r) {
      for (var k = 0; k < r.n; k++) {
        var f = flags[r.from + k]; if (!f) continue;
        var x = (k + 0.5) / r.n * 100, u = x / 100;
        var y = r.y0 + 4 * r.d * u * (1 - u);
        var rot = Math.atan(4 * r.d * (1 - 2 * u) / 100 * 1.2) * 180 / Math.PI * 0.5;
        ul += '<li class="flag" style="--x:' + x.toFixed(2) + ';--y:' + y.toFixed(2) + ';--r:' + rot.toFixed(2) + ';--i:' + (r.from + k) + '">' +
          '<img src="' + base + f.code + '.' + f.ext + '" alt="' + f.name + '" width="60" height="40" decoding="async"></li>';
      }
    });
    ul += '</ul>';
    el.innerHTML = svg + ul;
  });

  /* ---------------- wreath on the door ---------------- */
  qa('[data-wreath]').forEach(function (el) {
    var s = '<svg class="wreath" viewBox="-60 -60 120 120" aria-hidden="true" focusable="false"><circle r="38" fill="none" stroke="#0b3323" stroke-width="18"/>';
    var n = 28, i, a, x, y, deg, c;
    for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2; x = Math.cos(a) * 38; y = Math.sin(a) * 38;
      deg = a * 180 / Math.PI + (i % 2 ? 38 : -38);
      c = i % 3 === 0 ? '#4fb37b' : (i % 3 === 1 ? '#2b7e55' : '#1d6444');
      s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="12" ry="4.6" transform="rotate(' + deg.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + c + '"/>';
    }
    for (i = 0; i < 11; i++) {
      a = (i / 11) * Math.PI * 2 + 0.3; x = Math.cos(a) * 38; y = Math.sin(a) * 38;
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" fill="#e23a3a"/><circle cx="' + (x - 0.9).toFixed(1) + '" cy="' + (y - 0.9).toFixed(1) + '" r=".9" fill="#fff1d6"/>';
    }
    s += '<path d="M0 36C-22 22-34 52-8 46Z" fill="#b8222f"/><path d="M0 36C22 22 34 52 8 46Z" fill="#cc2d3b"/>' +
      '<path d="M-3 46L-16 64L-7 60L-1 66Z" fill="#8e1621"/><path d="M3 46L16 64L7 60L1 66Z" fill="#a31d2e"/>' +
      '<circle cx="0" cy="41" r="5.5" fill="#8e1621"/><path d="M-18 40C-22 38-24 44-14 44" stroke="#fff1d6" stroke-opacity=".5" fill="none"/></svg>';
    s += '<svg class="knocker" viewBox="0 0 44 52" aria-hidden="true" focusable="false"><defs><linearGradient id="kn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f6"/><stop offset=".5" stop-color="#aeb6b9"/><stop offset="1" stop-color="#5a666a"/></linearGradient></defs>' +
      '<circle cx="22" cy="8" r="6" fill="url(#kn)"/><path d="M22 14C6 18 6 46 22 46C38 46 38 18 22 14Z" fill="none" stroke="url(#kn)" stroke-width="5"/><rect x="16" y="44" width="12" height="7" rx="2" fill="url(#kn)"/></svg>';
    el.innerHTML = s;
  });

  /* ---------------- frost you can wipe ---------------- */
  var frosts = [];
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function Frost(glass) {
    var cv = q('canvas.frost', glass);
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var src = document.createElement('canvas'), sx = src.getContext('2d');
    var mask = document.createElement('canvas'), mx = mask.getContext('2d');
    if (!sx || !mx) return null;
    var W = 0, H = 0, dpr = 1, brush = 26;
    var cleared = false, creeping = false, touched = false, down = false, moved = 0, last = null, start = null;
    var active = false, activeUntil = 0, raf = 0, token = 0;

    function size() {
      var r = glass.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [cv, src, mask].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      [ctx, sx, mx].forEach(function (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); });
      brush = Math.max(22, Math.min(W, H) * 0.08);
    }

    function paintSrc() {
      var rnd = mulberry(1225), diag = Math.hypot(W, H), sc = W / 330;
      sx.globalCompositeOperation = 'source-over';
      sx.clearRect(0, 0, W, H);
      sx.fillStyle = 'rgba(222,238,232,.2)'; sx.fillRect(0, 0, W, H);
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
        var g = sx.createRadialGradient(c[0], c[1], 0, c[0], c[1], diag * 0.4);
        g.addColorStop(0, 'rgba(242,250,247,.92)'); g.addColorStop(0.4, 'rgba(234,246,242,.55)'); g.addColorStop(1, 'rgba(226,240,235,0)');
        sx.fillStyle = g; sx.fillRect(0, 0, W, H);
      });
      var bw = Math.min(W, H) * 0.16;
      function band(x0, y0, x1, y1, rx, ry, rw, rh) {
        var g = sx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(236,247,243,.5)'); g.addColorStop(1, 'rgba(236,247,243,0)');
        sx.fillStyle = g; sx.fillRect(rx, ry, rw, rh);
      }
      band(0, 0, 0, bw, 0, 0, W, bw); band(0, H, 0, H - bw, 0, H - bw, W, bw);
      band(0, 0, bw, 0, 0, 0, bw, H); band(W, 0, W - bw, 0, W - bw, 0, bw, H);
      /* crystals */
      sx.lineCap = 'round';
      function branch(x, y, a, len, depth, alpha) {
        if (len < 3 || depth > 3) return;
        var x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        sx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(2) + ')';
        sx.lineWidth = Math.max(0.6, 1.7 - depth * 0.4);
        sx.beginPath(); sx.moveTo(x, y); sx.lineTo(x2, y2); sx.stroke();
        branch(x2, y2, a + 0.5 + rnd() * 0.3, len * 0.6, depth + 1, alpha * 0.85);
        branch(x2, y2, a - 0.5 - rnd() * 0.3, len * 0.6, depth + 1, alpha * 0.85);
        branch(x2, y2, a + (rnd() - 0.5) * 0.3, len * 0.72, depth + 1, alpha * 0.85);
      }
      var i, a0;
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
        a0 = Math.atan2(H / 2 - c[1], W / 2 - c[0]);
        for (i = 0; i < 12; i++) branch(c[0], c[1], a0 + (rnd() - 0.5) * 2.2, (36 + rnd() * 54) * sc, 0, 0.7);
      });
      for (i = 0; i < 18; i++) {
        branch(rnd() * W, 0, Math.PI / 2 + (rnd() - 0.5) * 1.2, (20 + rnd() * 30) * sc, 1, 0.55);
        branch(rnd() * W, H, -Math.PI / 2 + (rnd() - 0.5) * 1.2, (20 + rnd() * 30) * sc, 1, 0.55);
        branch(0, rnd() * H, (rnd() - 0.5) * 1.2, (20 + rnd() * 30) * sc, 1, 0.55);
        branch(W, rnd() * H, Math.PI + (rnd() - 0.5) * 1.2, (20 + rnd() * 30) * sc, 1, 0.55);
      }
      /* speckles, thicker near the edges */
      var tries = 900, d, e;
      for (i = 0; i < tries; i++) {
        var px = rnd() * W, py = rnd() * H;
        d = Math.min(px, py, W - px, H - py) / (Math.min(W, H) / 2);
        if (rnd() > 1 - d * 0.8) continue;
        e = 0.4 + rnd() * 1.1;
        sx.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd() * 0.3).toFixed(2) + ')';
        sx.beginPath(); sx.arc(px, py, e, 0, 6.2832); sx.fill();
      }
      /* warm spots around the flags, as if the bulbs melt the frost there */
      var gr = glass.getBoundingClientRect();
      sx.globalCompositeOperation = 'destination-out';
      qa('.flag', glass).forEach(function (f) {
        var r = f.getBoundingClientRect();
        var cx = r.left - gr.left + r.width / 2, cy = r.top - gr.top + r.height / 2, rad = r.width * 0.95;
        var g = sx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        sx.fillStyle = g; sx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      });
      sx.globalCompositeOperation = 'source-over';
    }

    function render() {
      raf = 0;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(src, 0, 0, W, H);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(render); }

    function stamp(x, y, r) {
      var g = mx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      mx.globalCompositeOperation = 'destination-out';
      mx.fillStyle = g; mx.beginPath(); mx.arc(x, y, r, 0, 6.2832); mx.fill();
      mx.globalCompositeOperation = 'source-over';
      active = true; activeUntil = Date.now() + 45000;
      schedule();
    }
    function stroke(a, b, r) {
      var dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), step = Math.max(2, r * 0.35), n = Math.max(1, Math.ceil(dist / step));
      for (var i = 1; i <= n; i++) stamp(a.x + dx * i / n, a.y + dy * i / n, r);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

    function fillMask() { mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#fff'; mx.fillRect(0, 0, W, H); }
    function creep(done) {
      creeping = true;
      var t0 = null, diag = Math.hypot(W, H), my = ++token;
      mx.clearRect(0, 0, W, H);
      function frame(ts) {
        if (my !== token) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - p, 3), R = e * diag * 0.8;
        mx.globalCompositeOperation = 'source-over';
        [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
          var g = mx.createRadialGradient(c[0], c[1], 0, c[0], c[1], Math.max(1, R));
          g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.8, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          mx.fillStyle = g; mx.fillRect(0, 0, W, H);
        });
        render();
        if (p < 1) { requestAnimationFrame(frame); }
        else { fillMask(); render(); creeping = false; if (done) done(); }
      }
      requestAnimationFrame(frame);
    }

    function demo() {
      if (reduce || touched || cleared) return;
      var pts = [[0.12, 0.8], [0.28, 0.88], [0.45, 0.74], [0.62, 0.88], [0.8, 0.74], [0.9, 0.84], [0.74, 0.66], [0.5, 0.64], [0.28, 0.68], [0.14, 0.62]];
      var t0 = null, total = 1500, lastP = null;
      function pt(p) {
        var f = p * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), w = f - i;
        return { x: (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * w) * W, y: (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * w) * H };
      }
      function frame(ts) {
        if (touched || cleared) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / total), cur = pt(1 - Math.pow(1 - p, 2));
        if (lastP) stroke(lastP, cur, brush * 1.05); else stamp(cur.x, cur.y, brush * 1.05);
        lastP = cur;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    function setup(first) {
      size(); paintSrc();
      if (cleared) { mx.clearRect(0, 0, W, H); render(); return; }
      if (reduce || !first) { fillMask(); render(); }
      else { creep(function () { setTimeout(demo, 700); }); }
    }

    cv.addEventListener('pointerdown', function (e) {
      if (cleared || creeping) return;
      touched = true; down = true; moved = 0;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      start = last = pos(e);
      stamp(last.x, last.y, brush * 0.85);
    });
    cv.addEventListener('pointermove', function (e) {
      if (cleared || creeping) return;
      var isMouse = e.pointerType === 'mouse';
      if (!down && !isMouse) return;
      var p = pos(e);
      if (!last) last = p;
      if (down) moved += Math.hypot(p.x - last.x, p.y - last.y);
      touched = touched || down;
      stroke(last, p, brush * (isMouse ? 0.95 : 1.1));
      last = p;
    });
    function up(e) {
      if (!down) return;
      down = false;
      if (e.type === 'pointerup' && moved < 8 && start) stamp(start.x, start.y, brush * 2.4);
      last = null;
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') last = null; });

    var api = {
      toggle: function () {
        if (!cleared) {
          cleared = true; touched = true; token++; creeping = false;
          cv.classList.add('is-clear');
        } else {
          cleared = false;
          cv.classList.remove('is-clear');
          if (reduce) { fillMask(); render(); } else { creep(); }
        }
        return cleared;
      },
      resize: function () { token++; creeping = false; setup(false); },
      tick: function () {
        if (!active || cleared || creeping || document.hidden || reduce) return;
        if (Date.now() > activeUntil) { active = false; return; }
        mx.globalCompositeOperation = 'source-over';
        mx.fillStyle = 'rgba(255,255,255,.012)';
        mx.fillRect(0, 0, W, H);
        schedule();
      },
      width: function () { return W; }
    };
    requestAnimationFrame(function () { setup(true); });
    return api;
  }

  qa('[data-win] .glass').forEach(function (g) { var f = Frost(g); if (f) frosts.push(f); });
  if (frosts.length) {
    setInterval(function () { frosts.forEach(function (f) { f.tick(); }); }, 200);
    var lastW = window.innerWidth, rt = 0;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(rt);
      rt = setTimeout(function () { frosts.forEach(function (f) { f.resize(); }); }, 200);
    });
  }
  qa('[data-clear]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!frosts.length) return;
      var c = false;
      frosts.forEach(function (f) { c = f.toggle(); });
      b.setAttribute('aria-pressed', c ? 'true' : 'false');
      var lab = q('[data-clear-label]', b);
      if (lab) lab.textContent = c ? 'Fog it up again' : 'Clear the glass';
    });
  });

  /* ---------------- music: sway to a son clave ---------------- */
  var party = { on: false, ac: null, master: null, step: 0, next: 0, timer: 0 };
  var SP = 60 / 104 / 4;
  var CLAVE = [0, 3, 6, 10, 12], CL = [2, 6, 10, 14], CH = [4, 12, 15], BASS = { 0: 98, 6: 73.4, 10: 98, 14: 110 };
  function tone(t, f, f2, dur, type, vol) {
    var ac = party.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(party.master);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function hit(s, t) {
    if (CLAVE.indexOf(s) > -1) tone(t, 2300, 2100, 0.07, 'sine', 0.3);
    if (CL.indexOf(s) > -1) tone(t, 210, 125, 0.2, 'sine', 0.55);
    if (CH.indexOf(s) > -1) tone(t, 340, 260, 0.11, 'sine', 0.38);
    if (BASS[s]) tone(t, BASS[s], BASS[s] * 0.96, 0.3, 'triangle', 0.5);
    if (s % 2 === 0) tone(t, 820, 800, 0.05, 'square', 0.035);
  }
  function sched() {
    var ac = party.ac; if (!ac) return;
    while (party.next < ac.currentTime + 0.15) { hit(party.step % 16, party.next); party.next += SP; party.step++; }
  }
  function partyStart() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      if (!party.ac) { party.ac = new AC(); party.master = party.ac.createGain(); party.master.gain.value = 0.42; party.master.connect(party.ac.destination); }
      if (party.ac.resume) party.ac.resume();
      party.step = 0; party.next = party.ac.currentTime + 0.08;
      clearInterval(party.timer); party.timer = setInterval(sched, 25);
    } catch (err) { return false; }
    return true;
  }
  function partyStop() { clearInterval(party.timer); party.timer = 0; if (party.ac && party.ac.suspend) party.ac.suspend(); }
  qa('[data-party]').forEach(function (b) {
    if (!(window.AudioContext || window.webkitAudioContext)) { b.hidden = true; return; }
    b.addEventListener('click', function () {
      if (!party.on) { if (!partyStart()) return; party.on = true; root.classList.add('party'); }
      else { party.on = false; partyStop(); root.classList.remove('party'); }
      b.setAttribute('aria-pressed', party.on ? 'true' : 'false');
      var lab = q('[data-party-label]', b);
      if (lab) lab.textContent = party.on ? 'Quiet the party' : 'Play the party';
    });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { root.classList.add('paused'); if (party.on) partyStop(); }
    else { root.classList.remove('paused'); if (party.on) partyStart(); }
  });

  /* ---------------- countdown + status ---------------- */
  var openT = Date.parse(NB.openingDate), closeT = Date.parse(NB.closingDate);
  function fmtOpen() {
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      var p = {};
      f.formatToParts(new Date(openT)).forEach(function (x) { p[x.type] = x.value; });
      return p.weekday + ', ' + p.month + ' ' + p.day + ' at ' + p.hour + ':' + p.minute + ' ' + (p.dayPeriod || '') + ' ET';
    } catch (e) { return ''; }
  }
  var openTxt = isNaN(openT) ? '' : fmtOpen();
  qa('[data-open-date]').forEach(function (el) { el.textContent = openTxt || 'Opening night soon'; });
  var lastSec = -1;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setNum(sel, v, tick) {
    var el = q(sel); if (!el) return;
    var t = String(v);
    if (el.textContent !== t) {
      el.textContent = t;
      if (tick && !reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    }
  }
  function cd() {
    var now = Date.now();
    var state = (isNaN(openT) || now < openT) ? 'before' : ((isNaN(closeT) || now < closeT) ? 'open' : 'after');
    qa('[data-cd-wrap]').forEach(function (w) { w.hidden = state !== 'before'; });
    qa('[data-cd-msg]').forEach(function (m) { m.hidden = state === 'before'; m.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; });
    qa('[data-status]').forEach(function (s) {
      s.textContent = state === 'before' ? ('Opening night: ' + (openTxt || 'soon')) : (state === 'open' ? 'Now open' : 'See you next Navidad');
    });
    if (state === 'before') {
      var d = Math.max(0, openT - now), sec = Math.floor(d / 1000);
      var dd = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60;
      setNum('[data-cd-d]', dd, false); setNum('[data-cd-h]', pad(hh), false); setNum('[data-cd-m]', pad(mm), false); setNum('[data-cd-s]', pad(ss), true);
      lastSec = sec;
    }
  }
  cd();
  setInterval(function () { if (!document.hidden) cd(); }, 1000);

  /* ---------------- nav ---------------- */
  var burger = q('.burger'), menu = q('#menu');
  function closeMenu() { if (!menu || !burger) return; menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    qa('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) closeMenu(); });
  }

  /* ---------------- reveals ---------------- */
  var rv = qa('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { root.classList.add('ready'); }

  /* ---------------- facts from config ---------------- */
  var hoursEl = q('[data-hours]');
  if (hoursEl && NB.hours) {
    var todayName = '';
    try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { /* ignore */ }
    hoursEl.innerHTML = NB.hours.map(function (h) {
      return '<div class="hrow' + (h.day === todayName ? ' is-today' : '') + '"><dt>' + h.day + '</dt><span class="lead" aria-hidden="true"></span><dd>' + h.time + '</dd></div>';
    }).join('');
  }
  qa('[data-closed]').forEach(function (el) { el.textContent = NB.closedLine || ''; });
  qa('[data-venue]').forEach(function (el) { el.textContent = NB.venue || 'Venue coming soon'; });
  qa('[data-address]').forEach(function (el) { el.textContent = NB.address || 'Address coming soon'; });
  qa('[data-area]').forEach(function (el) { el.textContent = NB.area || 'New York City'; });
  var maps = q('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var qs = encodeURIComponent(NB.mapsQuery);
      var am = q('[data-apple]', maps), gm = q('[data-google]', maps);
      if (am) am.href = 'https://maps.apple.com/?q=' + qs;
      if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + qs;
      maps.hidden = false;
      qa('[data-nomap]').forEach(function (el) { el.hidden = true; });
    } else { maps.hidden = true; }
  }
  qa('[data-ig]').forEach(function (a) {
    if (NB.instagram) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; } else { a.hidden = true; }
  });
  qa('[data-reserve-go]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  qa('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act'), url = '';
    if (act === 'large') { if (NB.email) url = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party inquiry'); }
    else if (NB.reserveUrl) url = NB.reserveUrl;
    if (url) { a.href = url; if (act !== 'large') { a.target = '_blank'; a.rel = 'noopener'; } return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var panel = q('.panel[data-reserve="' + act + '"]');
      var msg = panel ? q('.soon', panel) : null;
      if (!msg) { var r = q('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
      var inside = panel.contains(a);
      msg.hidden = inside ? !msg.hidden : false;
      if (inside) a.setAttribute('aria-expanded', msg.hidden ? 'false' : 'true');
      if (!inside) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });
})();
