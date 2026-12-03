/* Noche Buena | La Corona (w06). Builds the wreaths, garlands, countdown, nav and reserve wiring. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var NS = 'http://www.w3.org/2000/svg';
  var TAU = Math.PI * 2;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    if (attrs) { for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]); } }
    if (parent) parent.appendChild(e);
    return e;
  }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function pol(r, deg) { var a = (deg - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- shared gradients ---------- */
  function buildDefs() {
    if ($('#nbDefs')) return;
    var s = el('svg', { id: 'nbDefs', 'aria-hidden': 'true', focusable: 'false', width: '0', height: '0' });
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    var d = el('defs', null, s);
    function lg(id, stops, x1, y1, x2, y2) {
      var g = el('linearGradient', { id: id, x1: x1, y1: y1, x2: x2, y2: y2 }, d);
      stops.forEach(function (t) { el('stop', { offset: t[0], 'stop-color': t[1] }, g); });
    }
    function rg(id, stops, cx, cy, r) {
      var g = el('radialGradient', { id: id, cx: cx, cy: cy, r: r }, d);
      stops.forEach(function (t) { el('stop', { offset: t[0], 'stop-color': t[1] }, g); });
    }
    lg('gLeaf', [[0, '#FBE3A1'], [0.5, '#E8B14A'], [1, '#B97B27']], 0, 0, 1, 1);
    lg('gLeafD', [[0, '#E8B14A'], [0.55, '#B97B27'], [1, '#7A4A12']], 0, 0, 1, 1);
    rg('gBerry', [[0, '#FF7C8A'], [0.3, '#D81F3C'], [0.75, '#92091F'], [1, '#5A0614']], 0.35, 0.3, 0.75);
    rg('gBau', [[0, '#FFF3C4'], [0.3, '#F2C45E'], [0.7, '#C98A32'], [1, '#7A4A12']], 0.35, 0.3, 0.8);
    rg('gBauR', [[0, '#FF8A93'], [0.35, '#D3213D'], [0.75, '#8E0C20'], [1, '#4A0412']], 0.35, 0.3, 0.8);
    lg('gRibbon', [[0, '#E8384F'], [0.5, '#B3122B'], [1, '#7A0C1E']], 0, 0, 1, 1);
    lg('gGold', [[0, '#F7D98A'], [0.35, '#E8B14A'], [0.7, '#A86F1E'], [1, '#E8B14A']], 0, 0, 1, 1);
    rg('gHole', [[0, '#46091A'], [1, '#1A0208']], 0.5, 0.5, 0.5);
    document.body.insertBefore(s, document.body.firstChild);
  }

  /* ---------- bow ---------- */
  function bow(parent, x, y, s, fill, edge) {
    var outer = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, parent);
    var inner = el('g', { 'class': 'bw' }, outer);
    [[1, 1], [-0.9, 0.88]].forEach(function (m) {
      var g = el('g', { transform: 'scale(' + m[0] + ' ' + m[1] + ')' }, inner);
      el('path', { 'class': 'tail', d: 'M-2 3C-10 16-18 30-21 50L-12 45L-9 56C-4 38 0 22 3 5Z', fill: fill, stroke: edge, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
    });
    [1, -1].forEach(function (m) {
      var g = el('g', { transform: 'scale(' + m + ' 1)' }, inner);
      el('path', { d: 'M0 0C-12-24-42-30-48-12C-52 4-22 14 0 0Z', fill: fill, stroke: edge, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
      el('path', { d: 'M-5-1C-16-14-32-17-42-11', fill: 'none', stroke: '#4A0412', 'stroke-width': 1.2, opacity: 0.45 }, g);
      el('path', { d: 'M-8-4C-18-12-28-14-36-12', fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: 0.25 }, g);
    });
    el('rect', { x: -7, y: -6.5, width: 14, height: 13, rx: 4, fill: fill, stroke: edge, 'stroke-width': 1.2 }, inner);
    el('path', { d: 'M-3-3Q0-5 3-3', fill: 'none', stroke: '#fff', opacity: 0.35, 'stroke-width': 1 }, inner);
  }

  /* ---------- the wreath ---------- */
  var VARIANTS = {
    hero:   { leaves: 76, clusters: 40, baubles: 9, bauR: 10, bowScale: 0.6, ribAmp: 16, ribW: 5, leafScale: 0.9, sprigs: 8, hole: true, mix: true },
    berry:  { leaves: 46, clusters: 28, baubles: 5, bauR: 10, bowScale: 0.7, ribAmp: 14, ribW: 5, leafScale: 0.95, sprigs: 5, hole: true, mix: true },
    gold:   { leaves: 56, clusters: 18, baubles: 8, bauR: 12, bowScale: 0.7, ribAmp: 12, ribW: 4.5, leafScale: 1.1, sprigs: 4, hole: true, mix: false },
    ribbon: { leaves: 46, clusters: 24, baubles: 4, bauR: 10, bowScale: 0.75, ribAmp: 20, ribW: 7, leafScale: 0.95, sprigs: 5, hole: true, mix: true }
  };

  function buildWreath(svg) {
    if (svg.getAttribute('data-built')) return;
    svg.setAttribute('data-built', '1');
    var name = svg.getAttribute('data-wreath') === 'hero' ? 'hero' : (svg.getAttribute('data-variant') || 'berry');
    var o = {};
    var base = VARIANTS[name] || VARIANTS.berry;
    for (var k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) o[k] = base[k]; }
    var big = svg.getAttribute('data-bow');
    if (big) o.bowScale = parseFloat(big) || o.bowScale;
    if (svg.getAttribute('data-hole') === '0') o.hole = false;
    var seed = parseInt(svg.getAttribute('data-seed') || '11', 10);
    var R = rng(seed * 7919 + 13);
    var RM = 116, i, j, p, deg;

    if (o.hole) el('circle', { cx: 200, cy: 200, r: 100, fill: 'url(#gHole)', opacity: 0.88 }, svg);
    var root = el('g', { 'class': 'wr-spin' }, svg);

    /* backing so gaps read red, not empty */
    el('circle', { cx: 200, cy: 200, r: RM, fill: 'none', stroke: '#140105', 'stroke-width': 56, opacity: 0.85 }, root);
    el('circle', { cx: 200, cy: 200, r: RM, fill: 'none', stroke: '#7A0E22', 'stroke-width': 40 }, root);

    /* gold leaves, two staggered layers */
    var gL = el('g', null, root);
    for (i = 0; i < o.leaves; i++) {
      deg = i / o.leaves * 360 + (R() - 0.5) * 3;
      var side = i % 2 ? 1 : -1;
      p = pol(RM + side * (10 + R() * 6), deg);
      var dir = deg + (side > 0 ? -28 : 28) + (R() - 0.5) * 20;
      var sc = o.leafScale * (0.85 + R() * 0.35);
      var g = el('g', { transform: 'translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + f(dir) + ') scale(' + sc.toFixed(2) + ')' }, gL);
      var lf = el('g', { 'class': 'lf', style: 'animation-delay:' + (0.1 + i / o.leaves * 1.1).toFixed(2) + 's' }, g);
      el('path', { d: 'M0 0C7-9 20-9 30 0C20 9 7 9 0 0Z', fill: i % 3 ? 'url(#gLeaf)' : 'url(#gLeafD)', stroke: '#7A4A12', 'stroke-width': 0.6 }, lf);
      el('path', { d: 'M3 0H26', stroke: '#7A4A12', 'stroke-width': 0.8, opacity: 0.55, fill: 'none' }, lf);
    }

    /* the green hint: tiny sprigs */
    var gS = el('g', null, root);
    for (i = 0; i < o.sprigs; i++) {
      deg = (i + 0.5) / o.sprigs * 360 + R() * 10;
      p = pol(RM + (i % 2 ? 15 : -15), deg);
      var sg = el('g', { transform: 'translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + f(deg + (i % 2 ? 40 : -40)) + ')' }, gS);
      [-26, 0, 26].forEach(function (a) {
        el('path', { d: 'M0 0C3-4 8-4 12 0C8 4 3 4 0 0Z', fill: '#2F6B3C', transform: 'rotate(' + a + ')' }, sg);
      });
    }

    /* red ribbon winding through (draws itself) */
    var pts = [], N = 220, th, rr, a;
    for (i = 0; i <= N; i++) {
      th = i / N * TAU;
      rr = RM + o.ribAmp * Math.sin(th * 6 + 0.6);
      a = th - Math.PI / 2;
      pts.push(f(200 + rr * Math.cos(a)) + ' ' + f(200 + rr * Math.sin(a)));
    }
    var rd = 'M' + pts.join('L');
    el('path', { 'class': 'rib', d: rd, pathLength: 1, fill: 'none', stroke: '#E8B14A', 'stroke-width': o.ribW + 2.4, 'stroke-linejoin': 'round' }, root);
    el('path', { 'class': 'rib', d: rd, pathLength: 1, fill: 'none', stroke: '#C4162F', 'stroke-width': o.ribW, 'stroke-linejoin': 'round' }, root);

    /* red berry clusters, a shine travels round them */
    var gB = el('g', null, root);
    for (i = 0; i < o.clusters; i++) {
      deg = i / o.clusters * 360 + (R() - 0.5) * 5;
      p = pol(RM + (R() - 0.5) * 26, deg);
      var cl = el('g', { 'class': 'cl', style: 'animation-delay:' + (0.45 + deg / 360 * 0.9).toFixed(2) + 's' }, gB);
      var nb = 4 + Math.floor(R() * 3);
      for (j = 0; j < nb; j++) {
        var ang = R() * TAU, dd = R() * 9;
        var bx = p[0] + Math.cos(ang) * dd, by = p[1] + Math.sin(ang) * dd, br = 4.4 + R() * 2;
        el('circle', { cx: f(bx), cy: f(by), r: f(br), fill: 'url(#gBerry)', stroke: '#4A0412', 'stroke-width': 0.5 }, cl);
        if (j === 0) {
          el('circle', { 'class': 'gl', cx: f(bx - br * 0.35), cy: f(by - br * 0.4), r: f(br * 0.3), fill: '#fff',
            style: 'animation-delay:' + (deg / 360 * 4.8).toFixed(2) + 's' }, cl);
        }
      }
    }

    /* gold baubles (and a few red) */
    var gZ = el('g', null, root);
    for (i = 0; i < o.baubles; i++) {
      deg = (i + 1) / (o.baubles + 1) * 360 + (R() - 0.5) * 8;
      p = pol(RM + (i % 2 ? 9 : -9), deg);
      var isRed = o.mix && i % 3 === 2;
      var rad = o.bauR * (0.85 + R() * 0.25);
      var outer = el('g', { transform: 'translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + f(deg) + ')' }, gZ);
      var bz = el('g', { 'class': 'bz', style: 'animation-delay:' + (1 + deg / 360 * 0.6).toFixed(2) + 's' }, outer);
      el('rect', { x: -3, y: f(-rad - 3.5), width: 6, height: 4.5, rx: 1, fill: '#A86F1E' }, bz);
      el('circle', { cx: 0, cy: f(-rad - 5.5), r: 2, fill: 'none', stroke: '#E8B14A', 'stroke-width': 1 }, bz);
      el('circle', { cx: 0, cy: 0, r: f(rad), fill: isRed ? 'url(#gBauR)' : 'url(#gBau)', stroke: isRed ? '#4A0412' : '#7A4A12', 'stroke-width': 0.6 }, bz);
      el('path', { d: 'M' + f(-rad * 0.82) + ' ' + f(rad * 0.15) + 'Q0 ' + f(rad * 0.62) + ' ' + f(rad * 0.82) + ' ' + f(rad * 0.15),
        fill: 'none', stroke: isRed ? '#F7D98A' : '#B3122B', 'stroke-width': 1.6, opacity: 0.75 }, bz);
      el('ellipse', { 'class': 'gl', cx: f(-rad * 0.35), cy: f(-rad * 0.38), rx: f(rad * 0.26), ry: f(rad * 0.16), fill: '#fff', style: 'animation-delay:' + (deg / 360 * 4.8 + 0.6).toFixed(2) + 's' }, bz);
    }

    /* red bow with swaying tails, at the top */
    bow(root, 200, 200 - RM + 2, o.bowScale, 'url(#gRibbon)', '#E8B14A');
    svg.classList.add('go');
  }

  /* gold ribbon ring tying the flags round the wreath */
  function buildRibRing(svg) {
    if (svg.getAttribute('data-built')) return;
    svg.setAttribute('data-built', '1');
    el('circle', { cx: 200, cy: 202, r: 166, fill: 'none', stroke: '#1A0208', 'stroke-width': 7, opacity: 0.4 }, svg);
    el('circle', { cx: 200, cy: 200, r: 166, fill: 'none', stroke: 'url(#gGold)', 'stroke-width': 5.5 }, svg);
    el('circle', { cx: 200, cy: 200, r: 166, fill: 'none', stroke: '#FFF3C4', 'stroke-width': 1, opacity: 0.55, 'stroke-dasharray': '2 9' }, svg);
    bow(svg, 200, 34, 0.38, 'url(#gGold)', '#7A4A12');
    bow(svg, 200, 366, 0.38, 'url(#gGold)', '#7A4A12');
  }

  /* ---------- garlands ---------- */
  function buildGarland(box) {
    var W = Math.max(280, Math.round(box.clientWidth || (box.parentNode && box.parentNode.clientWidth) || 390)), H = 72;
    while (box.firstChild) box.removeChild(box.firstChild);
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' }, box);
    var n = Math.max(2, Math.round(W / (W < 600 ? 140 : 190))), L = W / n;
    var R = rng(W + 5), i, x;
    function yAt(px) { var u = (px % L) / L; return 12 + 34 * Math.sin(Math.PI * u); }
    var d = 'M0 12';
    for (x = 4; x < W; x += 4) d += 'L' + x + ' ' + f(yAt(x));
    d += 'L' + W + ' 12';
    el('path', { d: d, fill: 'none', stroke: '#140105', 'stroke-width': 9, opacity: 0.8 }, svg);
    el('path', { d: d, fill: 'none', stroke: '#7A0E22', 'stroke-width': 6 }, svg);
    var gl = el('g', null, svg), k = 0;
    for (x = 3; x < W; x += 9) {
      var y = yAt(x), dy = yAt(x + 1) - yAt(x - 1), ang = Math.atan2(dy, 2) * 180 / Math.PI;
      var side = k % 2 ? 1 : -1;
      var gg = el('g', { transform: 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(ang + side * 38 + (R() - 0.5) * 14) + ') scale(.62)' }, gl);
      el('path', { d: 'M0 0C7-9 20-9 30 0C20 9 7 9 0 0Z', fill: k % 3 ? 'url(#gLeaf)' : 'url(#gLeafD)', stroke: '#7A4A12', 'stroke-width': 0.7 }, gg);
      k++;
    }
    for (x = 18; x < W; x += 34) {
      var by = yAt(x), cl = el('g', null, svg);
      for (var j = 0; j < 3; j++) {
        el('circle', { cx: f(x + (R() - 0.5) * 12), cy: f(by + (R() - 0.5) * 8), r: f(3.6 + R() * 1.6), fill: 'url(#gBerry)', stroke: '#4A0412', 'stroke-width': 0.4 }, cl);
      }
    }
    for (i = 0; i <= n; i++) {
      var bx = i * L, red = i % 2 === 1;
      var bg = el('g', { transform: 'translate(' + f(bx) + ' 14)' }, svg);
      var sw = el('g', { 'class': 'gs' }, bg);
      el('rect', { x: -3, y: 2, width: 6, height: 4, rx: 1, fill: '#A86F1E' }, sw);
      el('circle', { cx: 0, cy: 16, r: 10, fill: red ? 'url(#gBauR)' : 'url(#gBau)', stroke: red ? '#4A0412' : '#7A4A12', 'stroke-width': 0.6 }, sw);
      el('ellipse', { cx: -3.4, cy: 12, rx: 2.8, ry: 1.7, fill: '#fff', opacity: 0.8, transform: 'rotate(-35 -3.4 12)' }, sw);
    }
    box.classList.add('go');
  }

  /* ---------- spin ---------- */
  function spin(box) {
    var st = box._nb || (box._nb = { a: 0, raf: 0, from: 0, to: 0, t0: 0, dur: 1900, zt: 0 });
    box.classList.add('zing');
    clearTimeout(st.zt);
    st.zt = setTimeout(function () { box.classList.remove('zing'); }, 2000);
    if (reduce) return;
    st.from = st.a;
    st.to = Math.ceil((st.a + 20) / 360) * 360 + 360;
    st.t0 = performance.now();
    if (st.raf) return;
    function step(now) {
      var pr = Math.min(1, (now - st.t0) / st.dur);
      var e = 1 - Math.pow(1 - pr, 3);
      st.a = st.from + (st.to - st.from) * e;
      box.style.setProperty('--spin', st.a.toFixed(2) + 'deg');
      if (pr < 1) { st.raf = requestAnimationFrame(step); }
      else { st.raf = 0; st.a = 0; box.style.setProperty('--spin', '0deg'); }
    }
    st.raf = requestAnimationFrame(step);
  }

  /* ---------- flags ---------- */
  function buildFlags() {
    $$('[data-flags]').forEach(function (ul) {
      var base = ul.getAttribute('data-flagbase') || '';
      var list = NB.flags;
      if (!list || !list.length) return;
      while (ul.firstChild) ul.removeChild(ul.firstChild);
      list.forEach(function (fl, i) {
        var li = document.createElement('li');
        li.style.setProperty('--a', (20 + i * (360 / list.length)) + 'deg');
        li.style.setProperty('--i', String(i));
        var s = document.createElement('span');
        s.className = 'fl';
        var im = document.createElement('img');
        im.src = base + fl.code + '.' + fl.ext;
        im.alt = fl.name;
        im.width = 60; im.height = 40;
        s.appendChild(im);
        li.appendChild(s);
        ul.appendChild(li);
      });
    });
  }

  /* ---------- countdown ---------- */
  function countdown() {
    var openT = Date.parse(NB.openingDate), closeT = Date.parse(NB.closingDate);
    if (isNaN(openT)) return;
    var dateStr = '';
    try {
      var d = new Date(openT);
      var a = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var b = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      dateStr = a + ' at ' + b + ' ET';
    } catch (e) { dateStr = ''; }
    function tick() {
      var now = Date.now(), state = 'before';
      if (now >= openT) state = (!isNaN(closeT) && now >= closeT) ? 'after' : 'open';
      document.documentElement.setAttribute('data-state', state);
      var msg = state === 'open' ? 'Now Open' : (state === 'after' ? 'See you next Navidad' : '');
      $$('[data-cd-msg]').forEach(function (m) { m.textContent = msg; m.hidden = state === 'before'; });
      $$('[data-open-line]').forEach(function (m) { m.textContent = state === 'before' && dateStr ? 'Opening night: ' + dateStr : ''; m.hidden = state !== 'before'; });
      if (state !== 'before') return;
      var s = Math.max(0, Math.floor((openT - now) / 1000));
      var dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      $$('[data-cd-num]').forEach(function (n) {
        var t = n.getAttribute('data-cd-num');
        n.textContent = two(t === 'd' ? dd : t === 'h' ? hh : t === 'm' ? mm : ss);
      });
      $$('[data-cd-compact]').forEach(function (n) { n.textContent = dd + 'd ' + two(hh) + 'h ' + two(mm) + 'm'; });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- hours, location, links ---------- */
  function fillFacts() {
    var ul = $('[data-hours]');
    if (ul && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()).toLowerCase(); } catch (e) { today = ''; }
      while (ul.firstChild) ul.removeChild(ul.firstChild);
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        if (today && String(h.day).toLowerCase() === today) li.className = 'today';
        var a = document.createElement('span'); a.className = 'day'; a.textContent = h.day;
        var b = document.createElement('span'); b.className = 'lead'; b.setAttribute('aria-hidden', 'true');
        var c = document.createElement('span'); c.className = 'time'; c.textContent = h.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        ul.appendChild(li);
      });
    }
    var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var am = $('[data-maps="apple"]'), gm = $('[data-maps="google"]');
      if (am) { am.href = 'https://maps.apple.com/?q=' + q; am.hidden = false; }
      if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gm.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var ia = $('a', ig);
      if (ia) { ia.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ia.textContent = '@' + NB.instagram; ig.hidden = false; }
    }
  }

  function soon(a, text) {
    var holder = a.parentNode && a.parentNode.querySelector('[data-soon]');
    if (!holder) return;
    holder.textContent = text;
    holder.hidden = false;
  }

  function wireButtons() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
    $$('[data-book]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); return; }
      a.addEventListener('click', function (e) { e.preventDefault(); soon(a, 'Reservations open soon. Check back shortly.'); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        soon(a, 'Inquiries open soon. Reserve online or check back shortly.');
        var r = document.getElementById('reserve');
        if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ---------- nav ---------- */
  function nav() {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function setMenu(open) {
      panel.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- observers ---------- */
  function observers() {
    var hasIO = 'IntersectionObserver' in window;
    var rv = $$('.rv');
    if (!hasIO) { rv.forEach(function (n) { n.classList.add('in'); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
      rv.forEach(function (n) { io.observe(n); });
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle('go', e.isIntersecting); });
      }, { rootMargin: '80px' });
      $$('.wr, .garland').forEach(function (n) { io2.observe(n); });
    }
    document.addEventListener('visibilitychange', function () {
      document.documentElement.classList.toggle('pause', document.hidden);
    });
  }

  /* ---------- go ---------- */
  function init() {
    buildDefs();
    $$('svg.wr[data-wreath]').forEach(buildWreath);
    $$('svg.ribring').forEach(buildRibRing);
    $$('.garland').forEach(buildGarland);
    buildFlags();
    countdown();
    fillFacts();
    wireButtons();
    nav();
    observers();
    $$('[data-spinbtn]').forEach(function (b) {
      b.addEventListener('click', function () {
        var box = b.closest('[data-wbox]');
        if (box) spin(box);
      });
    });
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { $$('.garland').forEach(buildGarland); }, 220);
    });
    window.__nbOK = true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
