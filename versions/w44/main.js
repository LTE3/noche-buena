/* Noche Buena w44: the jigsaw. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbReady = 1;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var wraps = $$('[data-cd-wrap]'), states = $$('[data-cd-state]'), dates = $$('[data-open-date]'), nums = $$('[data-cd]');
    if (!wraps.length && !states.length && !dates.length) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    var openText = '';
    try {
      openText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
    } catch (e) { openText = ''; }
    function tick() {
      var now = Date.now();
      var mode = isNaN(open) ? 'before' : (now < open ? 'before' : (now < close ? 'open' : 'after'));
      wraps.forEach(function (w) { w.hidden = mode !== 'before'; });
      states.forEach(function (s) { s.textContent = mode === 'before' ? 'Opening Night' : (mode === 'open' ? 'Now Open' : 'See you next Navidad'); });
      dates.forEach(function (d) { d.textContent = mode === 'before' ? openText : ''; d.hidden = mode !== 'before' || !openText; });
      if (mode === 'before' && !isNaN(open)) {
        var s = Math.max(0, Math.floor((open - now) / 1000));
        var p = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
        nums.forEach(function (el) {
          var k = el.getAttribute('data-cd');
          if (!(k in p)) return;
          el.textContent = k === 'd' ? String(p.d) : pad(p[k]);
        });
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- facts from config ---------- */
  function showSoon(a, msg) {
    var host = a.closest('.box-body') || a.parentNode;
    var el = $('.soon', host);
    if (!el) { el = document.createElement('p'); el.className = 'soon'; el.setAttribute('role', 'status'); host.appendChild(el); }
    el.textContent = msg;
  }
  function initFacts() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (!a.hasAttribute('data-scroll')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon'); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
      else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, a.getAttribute('data-soon') || 'Inquiries open soon'); });
      }
    });
    if (NB.hours && NB.hours.length) {
      $$('[data-hours]').forEach(function (ul) {
        ul.innerHTML = NB.hours.map(function (h) {
          return '<li><span class="d">' + esc(h.day) + '</span><span class="t">' + esc(h.time) + '</span></li>';
        }).join('');
      });
    }
    $$('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
    $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
    $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
    $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $$('[data-map]', maps).forEach(function (a) {
        a.setAttribute('href', a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
      });
      maps.hidden = false;
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('#navBtn'), panel = $('#navPanel');
    if (!btn || !panel) return;
    function set(o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      panel.hidden = !o;
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) set(false); });
  }

  /* ---------- jigsaw geometry ---------- */
  /* One edge from (ax,ay) to (bx,by). s = 0 flat, +1 or -1 a tab to either side. Symmetric, so neighbours mate. */
  function seg(ax, ay, bx, by, s) {
    if (!s) return 'L' + bx + ' ' + by;
    var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy);
    var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    function P(t, o) {
      return (Math.round((ax + ux * len * t + nx * o * len * s) * 10) / 10) + ' ' + (Math.round((ay + uy * len * t + ny * o * len * s) * 10) / 10);
    }
    return 'L' + P(0.37, 0) + 'C' + P(0.37, 0.06) + ',' + P(0.30, 0.09) + ',' + P(0.30, 0.17) +
      'C' + P(0.30, 0.27) + ',' + P(0.70, 0.27) + ',' + P(0.70, 0.17) +
      'C' + P(0.70, 0.09) + ',' + P(0.63, 0.06) + ',' + P(0.63, 0) + 'L' + bx + ' ' + by;
  }

  function setPos(p, x, y, r) {
    p.g.style.transform = (x || y || r) ? 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)' : '';
  }
  /* Fly a piece between two poses. to = {x,y,r}. A landing at 0,0 clicks. */
  function flyTo(p, delay, from, to, done) {
    var g = p.g;
    if (reduce) { g.style.opacity = '1'; setPos(p, to.x, to.y, to.r); if (done) done(); return; }
    g.style.transition = 'none';
    g.style.opacity = '0';
    setPos(p, from.x, from.y, from.r);
    g.getBoundingClientRect();
    setTimeout(function () {
      g.style.transition = '';
      g.style.opacity = '1';
      g.classList.add('fly');
      setPos(p, to.x, to.y, to.r);
      setTimeout(function () {
        g.classList.remove('fly');
        if (!to.x && !to.y) {
          g.classList.add('snap');
          setTimeout(function () { g.classList.remove('snap'); }, 340);
        }
        if (done) done();
      }, 780);
    }, delay);
  }

  /* Build a cols x rows jigsaw into an svg. o: cols, rows, cell, uid, seed, vb, defs, scene, under, loose[{i,x,y,r}] */
  function buildPuzzle(svg, o) {
    var cell = o.cell, cols = o.cols, rows = o.rows, u = o.uid, rnd = rng(o.seed);
    var hs = [], vs = [], r, c;
    function sg() { return rnd() < 0.5 ? 1 : -1; }
    for (r = 0; r <= rows; r++) { hs[r] = []; for (c = 0; c < cols; c++) hs[r][c] = (r === 0 || r === rows) ? 0 : sg(); }
    for (r = 0; r < rows; r++) { vs[r] = []; for (c = 0; c <= cols; c++) vs[r][c] = (c === 0 || c === cols) ? 0 : sg(); }
    var paths = [];
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        var x = c * cell, y = r * cell;
        paths.push('M' + x + ' ' + y + seg(x, y, x + cell, y, hs[r][c]) + seg(x + cell, y, x + cell, y + cell, vs[r][c + 1]) +
          seg(x + cell, y + cell, x, y + cell, -hs[r + 1][c]) + seg(x, y + cell, x, y, -vs[r][c]) + 'Z');
      }
    }
    var looseIdx = (o.loose || []).map(function (l) { return l.i; });
    var html = '<defs>' + o.defs(u) + '<g id="' + u + 's">' + o.scene(u) + '</g>';
    paths.forEach(function (d, i) { html += '<clipPath id="' + u + 'c' + i + '"><path d="' + d + '"/></clipPath>'; });
    html += '</defs>' + o.under;
    looseIdx.forEach(function (i) { html += '<path class="hole" d="' + paths[i] + '"/>'; });
    paths.forEach(function (d, i) {
      var isL = looseIdx.indexOf(i) >= 0;
      html += '<g class="pc' + (isL ? ' loose' : '') + '" data-i="' + i + '"' + (isL ? ' tabindex="0" role="button" aria-label="Loose puzzle piece. Drag it into the gap, or press Enter to place it."' : '') + '>' +
        '<use href="#' + u + 's" clip-path="url(#' + u + 'c' + i + ')"/><path class="cut" d="' + d + '"/></g>';
    });
    svg.setAttribute('viewBox', o.vb);
    svg.innerHTML = html;
    var gs = $$('.pc', svg);
    return gs.map(function (g, i) {
      return { g: g, i: i, r: Math.floor(i / cols), c: i % cols, loose: looseIdx.indexOf(i) >= 0, home: false, ox: 0, oy: 0 };
    });
  }

  /* ---------- scenes ---------- */
  function heroDefs(u) {
    return '<linearGradient id="' + u + 'bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a0a1c"/><stop offset="1" stop-color="#2B0610"/></linearGradient>' +
      '<linearGradient id="' + u + 'gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A6"/><stop offset=".5" stop-color="#E9B44C"/><stop offset="1" stop-color="#B07A22"/></linearGradient>' +
      '<pattern id="' + u + 'dia" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 4l16 16-16 16L4 20z" fill="none" stroke="#F8DE95" stroke-opacity=".14" stroke-width="1.5"/></pattern>';
  }
  function heroScene(u) {
    var s = '<rect width="400" height="300" fill="url(#' + u + 'bg)"/><rect width="400" height="300" fill="url(#' + u + 'dia)"/>';
    s += '<circle cx="200" cy="92" r="92" fill="#F8DE95" opacity=".13"/><circle cx="200" cy="92" r="58" fill="#F8DE95" opacity=".1"/>';
    s += '<path d="M200 18L214 56L254 70L214 84L200 122L186 84L146 70L186 56Z" fill="url(#' + u + 'gd)"/>';
    s += '<path d="M0 30Q70 80 140 40" fill="none" stroke="#E9B44C" stroke-width="2"/><path d="M400 30Q330 80 260 40" fill="none" stroke="#E9B44C" stroke-width="2"/>';
    var bulbs = [[35, 49], [70, 58], [105, 54], [140, 40], [365, 49], [330, 58], [295, 54], [260, 40]], cols = ['#F8DE95', '#F7E8CE', '#FF9E7A', '#E9B44C'];
    bulbs.forEach(function (b, i) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="5" fill="' + cols[i % 4] + '"/>'; });
    [[58, 118], [342, 128]].forEach(function (l) {
      s += '<path d="M' + l[0] + ' 0V' + (l[1] - 26) + '" stroke="#E9B44C" stroke-width="1.5"/><ellipse cx="' + l[0] + '" cy="' + l[1] + '" rx="19" ry="26" fill="#C41E3A" stroke="#E9B44C" stroke-width="2.5"/>' +
        '<path d="M' + l[0] + ' ' + (l[1] - 26) + 'Q' + (l[0] - 9) + ' ' + l[1] + ' ' + l[0] + ' ' + (l[1] + 26) + 'M' + l[0] + ' ' + (l[1] - 26) + 'Q' + (l[0] + 9) + ' ' + l[1] + ' ' + l[0] + ' ' + (l[1] + 26) + '" fill="none" stroke="#F8DE95" stroke-opacity=".6" stroke-width="1.4"/>' +
        '<rect x="' + (l[0] - 7) + '" y="' + (l[1] + 24) + '" width="14" height="6" rx="2" fill="#E9B44C"/>';
    });
    s += '<rect x="0" y="186" width="400" height="5" fill="#B07A22"/>';
    var bc = ['#E9B44C', '#F7E8CE', '#C41E3A', '#B07A22'];
    for (var i = 0; i < 8; i++) {
      var x = 24 + i * 46;
      s += '<rect x="' + x + '" y="152" width="18" height="34" rx="4" fill="' + bc[i % 4] + '" opacity=".92"/><rect x="' + (x + 6) + '" y="140" width="6" height="14" fill="' + bc[i % 4] + '" opacity=".92"/><rect x="' + (x + 5) + '" y="137" width="8" height="4" rx="1" fill="#F8DE95"/>';
    }
    s += '<rect x="0" y="224" width="400" height="76" fill="#3B0611"/><rect x="0" y="231" width="400" height="69" fill="url(#' + u + 'dia)"/><rect x="0" y="224" width="400" height="7" fill="url(#' + u + 'gd)"/>';
    [0, 180].forEach(function (dx) {
      s += '<g transform="translate(' + dx + ' 0)"><path d="M92 190h36c0 14-8 22-18 22s-18-8-18-22z" fill="#F7E8CE" opacity=".92"/><path d="M96 195h28c0 10-6 16-14 16s-14-6-14-16z" fill="#C41E3A"/><rect x="108.500" y="212" width="3" height="10" fill="#F7E8CE"/><rect x="98" y="222" width="24" height="3" rx="1.500" fill="#F7E8CE"/></g>';
    });
    s += '<circle cx="200" cy="196" r="24" fill="#F8DE95" opacity=".2"/><rect x="196" y="198" width="8" height="26" rx="1.500" fill="#F7E8CE"/><path d="M200 180c5 6 4 11 0 14-4-3-5-8 0-14z" fill="#E9B44C"/>';
    [[20, 14], [96, 100], [150, 14], [250, 104], [310, 16], [380, 90], [30, 170], [372, 175], [120, 260], [280, 262], [200, 280], [60, 250]].forEach(function (d, k) {
      s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + (k % 3 ? 2 : 3) + '" fill="#fff" opacity=".7"/>';
    });
    return s;
  }
  function gateDefs(u) {
    return '<linearGradient id="' + u + 'bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E0B20"/><stop offset="1" stop-color="#3B0611"/></linearGradient>' +
      '<linearGradient id="' + u + 'gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A6"/><stop offset=".5" stop-color="#E9B44C"/><stop offset="1" stop-color="#B07A22"/></linearGradient>' +
      '<pattern id="' + u + 'dia" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 4l16 16-16 16L4 20z" fill="none" stroke="#F8DE95" stroke-opacity=".16" stroke-width="1.5"/></pattern>';
  }
  function gateScene(u) {
    var s = '<rect width="300" height="200" fill="url(#' + u + 'bg)"/><rect width="300" height="200" fill="url(#' + u + 'dia)"/>';
    s += '<circle cx="150" cy="100" r="86" fill="#F8DE95" opacity=".14"/>';
    s += '<path d="M150 22L166 80L226 100L166 120L150 178L134 120L74 100L134 80Z" fill="url(#' + u + 'gd)"/>';
    s += '<path d="M0 22Q75 64 150 26T300 22" fill="none" stroke="#E9B44C" stroke-width="2"/>';
    [[25, 36], [75, 50], [125, 42], [175, 42], [225, 50], [275, 36]].forEach(function (b, i) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="5" fill="' + (i % 2 ? '#F7E8CE' : '#F8DE95') + '"/>'; });
    s += '<rect x="0" y="186" width="300" height="14" fill="#B07A22"/><rect x="0" y="186" width="300" height="4" fill="url(#' + u + 'gd)"/>';
    return s;
  }

  /* ---------- hero jigsaw with loose pieces ---------- */
  function initHero() {
    var host = $('#puz'), hint = $('#hint');
    if (!host) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'A jigsaw picture of the bar: a gold star, paper lanterns, bottles and a holiday counter');
    host.appendChild(svg);
    var loose = [{ i: 5, x: 110, y: 382, r: -6 }, { i: 10, x: 290, y: 382, r: 5 }];
    var pcs = buildPuzzle(svg, {
      cols: 4, rows: 3, cell: 100, uid: 'hz', seed: 44, vb: '-6 -6 412 468', defs: heroDefs, scene: heroScene,
      under: '<rect x="0" y="0" width="400" height="300" fill="#1A0508"/><rect x="0" y="312" width="400" height="138" rx="14" fill="rgba(26,5,8,.45)" stroke="#E9B44C" stroke-opacity=".6" stroke-width="2" stroke-dasharray="7 6"/>',
      loose: loose
    });
    var remaining = loose.length;
    function say(t) { if (hint) hint.textContent = t; }
    function placed() {
      remaining--;
      if (remaining <= 0) { host.classList.add('done'); say('Picture complete. Feliz Navidad.'); }
      else say(remaining === 1 ? 'One piece left. Drag it into the gap.' : remaining + ' pieces are loose. Drag them home.');
    }
    function goHome(p) {
      if (p.home) return;
      p.home = true; p.ox = 0; p.oy = 0;
      p.g.classList.remove('loose', 'drag');
      p.g.removeAttribute('tabindex'); p.g.removeAttribute('role'); p.g.removeAttribute('aria-label');
      setPos(p, 0, 0, 0);
      if (!reduce) {
        p.g.classList.add('snap');
        setTimeout(function () { p.g.classList.remove('snap'); }, 340);
      }
      placed();
    }
    function makeDraggable(p) {
      var g = p.g, drag = null, cx = p.c * 100 + 50, cy = p.r * 100 + 50;
      g.addEventListener('pointerdown', function (e) {
        if (p.home) return;
        e.preventDefault();
        try { g.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: p.ox, oy: p.oy };
        g.classList.add('drag');
      });
      g.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var w = svg.getBoundingClientRect().width || 1, k = 412 / w;
        var nx = drag.ox + (e.clientX - drag.sx) * k, ny = drag.oy + (e.clientY - drag.sy) * k;
        nx = Math.max(-cx, Math.min(400 - cx, nx));
        ny = Math.max(-cy, Math.min(450 - cy, ny));
        p.ox = nx; p.oy = ny;
        setPos(p, nx, ny, 0);
      });
      function end(e) {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        g.classList.remove('drag');
        if (Math.sqrt(p.ox * p.ox + p.oy * p.oy) <= 32) goHome(p);
      }
      g.addEventListener('pointerup', end);
      g.addEventListener('pointercancel', end);
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goHome(p); }
      });
    }
    /* hide and offset until the flight starts */
    var rnd = rng(7);
    pcs.forEach(function (p) {
      if (reduce) return;
      p.g.style.transition = 'none';
      p.g.style.opacity = '0';
    });
    var started = false;
    function start() {
      if (started) return;
      started = true;
      say(loose.length + ' pieces are loose. Drag them home.');
      pcs.forEach(function (p, n) {
        if (p.loose) {
          var l = loose.filter(function (q) { return q.i === p.i; })[0];
          var tx = l.x - (p.c * 100 + 50), ty = l.y - (p.r * 100 + 50);
          p.ox = tx; p.oy = ty;
          flyTo(p, 150 + n * 55, { x: tx, y: ty - 90, r: l.r - 14 }, { x: tx, y: ty, r: l.r }, function () { makeDraggable(p); });
        } else {
          var ang = rnd() * Math.PI * 2, dist = 60 + rnd() * 60;
          flyTo(p, 100 + n * 70, { x: Math.round(Math.cos(ang) * dist), y: Math.round(Math.sin(ang) * dist) - 40, r: Math.round((rnd() - 0.5) * 50) }, { x: 0, y: 0, r: 0 });
        }
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (list) {
        if (list.some(function (en) { return en.isIntersecting; })) { io.disconnect(); start(); }
      }, { threshold: 0.15 });
      io.observe(host);
      setTimeout(start, 2200);
    } else { start(); }
    if (reduce) start();
  }

  /* ---------- hours panel: faint jigsaw cut lines ---------- */
  function initStrips() {
    $$('[data-strip]').forEach(function (el) {
      var svg = $('.sbg', el);
      if (!svg) return;
      var seed = parseInt(el.getAttribute('data-seed'), 10) || 1;
      var wide = parseInt(el.getAttribute('data-cols-wide'), 10) || 4, narrow = parseInt(el.getAttribute('data-cols-narrow'), 10) || 2;
      var lastW = 0, lastH = 0;
      function draw() {
        var w = el.clientWidth, h = el.clientHeight;
        if (!w || !h || (w === lastW && h === lastH)) return;
        lastW = w; lastH = h;
        var cols = w >= 500 ? wide : narrow, cw = w / cols, rows = Math.max(1, Math.round(h / cw)), ch = h / rows;
        var rnd = rng(seed), d = '', r, c;
        for (r = 1; r < rows; r++) for (c = 0; c < cols; c++) d += 'M' + (c * cw) + ' ' + (r * ch) + seg(c * cw, r * ch, (c + 1) * cw, r * ch, rnd() < 0.5 ? 1 : -1);
        for (c = 1; c < cols; c++) for (r = 0; r < rows; r++) d += 'M' + (c * cw) + ' ' + (r * ch) + seg(c * cw, r * ch, c * cw, (r + 1) * ch, rnd() < 0.5 ? 1 : -1);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.innerHTML = '<path d="' + d + '"/>';
      }
      draw();
      if ('ResizeObserver' in window) { new ResizeObserver(draw).observe(el); }
      else window.addEventListener('resize', draw);
      window.addEventListener('load', draw);
    });
  }

  /* ---------- section key pieces ---------- */
  function initKeys() {
    var shape = 'M0 0' + seg(0, 0, 100, 0, -1) + seg(100, 0, 100, 100, 1) + seg(100, 100, 0, 100, -1) + seg(0, 100, 0, 0, 1) + 'Z';
    $$('.key').forEach(function (k) {
      var id = k.parentNode ? k.parentNode.getAttribute('data-key') : '';
      if (!id) return;
      k.innerHTML = '<svg viewBox="-30 -30 160 160" aria-hidden="true"><path d="' + shape + '" fill="url(#kgold)" stroke="#7a4f12" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<use href="#i-' + id + '" x="22" y="22" width="56" height="56" style="color:#4A0714"/></svg>';
    });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv, .key');
    if (!els.length) return;
    function reveal(el) {
      el.classList.add('in');
      if (el.classList.contains('key') && !reduce) {
        setTimeout(function () { el.classList.add('clk'); }, 650);
        setTimeout(function () { el.classList.remove('clk'); }, 1000);
      }
    }
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- entrance: the last piece goes home, then in ---------- */
  function initGate() {
    var svg = $('#epuz'), en = $('#enter');
    if (!svg || !en) return;
    var held = { i: 5, x: 150, y: 260, r: -7 };
    var pcs = buildPuzzle(svg, {
      cols: 3, rows: 2, cell: 100, uid: 'ez', seed: 12, vb: '-8 -8 316 320', defs: gateDefs, scene: gateScene,
      under: '<rect x="0" y="0" width="300" height="200" fill="#1A0508" opacity=".6"/>',
      loose: [held]
    });
    var rnd = rng(3), last = null;
    pcs.forEach(function (p, n) {
      if (p.loose) {
        last = p;
        p.g.removeAttribute('tabindex'); p.g.removeAttribute('role'); p.g.removeAttribute('aria-label');
        p.g.style.cursor = 'default';
        var ty = held.y - (p.r * 100 + 50);
        flyTo(p, 700, { x: 0, y: ty - 70, r: held.r - 12 }, { x: 0, y: ty, r: held.r });
      } else {
        var ang = rnd() * Math.PI * 2, dist = 50 + rnd() * 50;
        flyTo(p, 150 + n * 90, { x: Math.round(Math.cos(ang) * dist), y: Math.round(Math.sin(ang) * dist) - 30, r: Math.round((rnd() - 0.5) * 40) }, { x: 0, y: 0, r: 0 });
      }
    });
    if (reduce) return;
    var going = false;
    en.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || !last) return;
      e.preventDefault();
      if (going) return;
      going = true;
      var href = en.getAttribute('href');
      var ty = held.y - (last.r * 100 + 50);
      flyTo(last, 0, { x: 0, y: ty, r: held.r }, { x: 0, y: 0, r: 0 });
      last.g.style.opacity = '1';
      setTimeout(function () { location.href = href; }, 1000);
    });
  }

  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('NB init', e); } }
  function boot() {
    safe(initCountdown); safe(initFacts); safe(initNav); safe(initKeys); safe(initReveal);
    safe(initStrips); safe(initHero); safe(initGate);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
