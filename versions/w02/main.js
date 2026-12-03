/* Noche Buena, w02: the clock. Gears turn with scroll, the pendulum swings, the clock strikes on tap. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var NS = 'http://www.w3.org/2000/svg';
  var EASE = 'cubic-bezier(.23,1,.32,1)';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { if (window.console && console.warn) { console.warn('[nb]', e); } } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ptc(cx, cy, r, deg) {
    var a = deg * Math.PI / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  }
  function f1(n) { return n.toFixed(1); }

  /* ---------- shared gradients (one hidden svg) ---------- */
  var DEFS =
    '<svg id="nbdefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".22" stop-color="#f0c25a"/><stop offset=".5" stop-color="#b8802a"/><stop offset=".72" stop-color="#ecbf55"/><stop offset="1" stop-color="#8a5a18"/></linearGradient>' +
    '<linearGradient id="gGoldH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeaa0"/><stop offset=".35" stop-color="#d9a441"/><stop offset=".65" stop-color="#8c5a16"/><stop offset="1" stop-color="#f3cf70"/></linearGradient>' +
    '<radialGradient id="gRed" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#d0192f"/><stop offset=".55" stop-color="#9a0f22"/><stop offset="1" stop-color="#4a0510"/></radialGradient>' +
    '<radialGradient id="gFace" cx=".5" cy=".45" r=".65"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f6e7c4"/><stop offset="1" stop-color="#dcc28a"/></radialGradient>' +
    '<linearGradient id="gWindow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#52091a"/><stop offset="1" stop-color="#160204"/></linearGradient>' +
    '<radialGradient id="gBob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3b8"/><stop offset=".45" stop-color="#e8b84a"/><stop offset="1" stop-color="#7a4a12"/></radialGradient>' +
    '<clipPath id="clipFace"><circle cx="200" cy="200" r="132"/></clipPath>' +
    '</defs></svg>';

  function ensureDefs() {
    if ($('#nbdefs')) { return; }
    var d = document.createElement('div');
    d.innerHTML = DEFS;
    document.body.insertBefore(d.firstChild, document.body.firstChild);
  }

  /* ---------- gear drawing (centred on 0,0) ---------- */
  function gearPath(teeth, ro, ri, hole) {
    var step = Math.PI * 2 / teeth, d = '', i, k, seq, r, th, t;
    for (i = 0; i < teeth; i++) {
      t = i * step;
      seq = [[ri, t - 0.31 * step], [ro, t - 0.13 * step], [ro, t + 0.13 * step], [ri, t + 0.31 * step]];
      for (k = 0; k < 4; k++) {
        r = seq[k][0];
        th = seq[k][1] - Math.PI / 2;
        d += (i === 0 && k === 0 ? 'M' : 'L') + (r * Math.cos(th)).toFixed(2) + ' ' + (r * Math.sin(th)).toFixed(2);
      }
    }
    d += 'Z';
    if (hole) {
      d += 'M' + hole + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + (-hole) + ' 0A' + hole + ' ' + hole + ' 0 1 0 ' + hole + ' 0Z';
    }
    return d;
  }

  function gearMarkup(teeth, ro, ri, fill, spokes, solid) {
    var s, i, hole, w;
    if (solid) {
      return '<path fill="' + fill + '" d="' + gearPath(teeth, ro, ri, 0) + '"/>';
    }
    hole = ri * 0.74;
    w = ri * 0.14;
    s = '<path fill-rule="evenodd" fill="' + fill + '" d="' + gearPath(teeth, ro, ri, hole) + '"/>';
    for (i = 0; i < spokes; i++) {
      s += '<rect fill="' + fill + '" x="' + (-w / 2) + '" y="' + (-(hole + 1)) + '" width="' + w + '" height="' + (hole + 1 - ri * 0.2) + '" transform="rotate(' + (i * 360 / spokes) + ')"/>';
    }
    s += '<circle r="' + (ri * 0.26) + '" fill="' + fill + '"/><circle r="' + (ri * 0.09) + '" fill="#2a050b"/>';
    return s;
  }

  /* ---------- the dial ---------- */
  var ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  function dialSVG() {
    var s = '<svg class="dial-svg" viewBox="0 0 400 400" aria-hidden="true" focusable="false">', i, a, p, q;
    s += '<circle cx="200" cy="200" r="199" fill="url(#gGold)"/>';
    s += '<circle cx="200" cy="200" r="195.5" fill="none" stroke="#fff3c2" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 12.7"/>';
    s += '<circle cx="200" cy="200" r="191" fill="#4a0510"/>';
    s += '<circle cx="200" cy="200" r="190" fill="url(#gRed)"/>';
    s += '<circle cx="200" cy="200" r="186" fill="none" stroke="#f0c25a" stroke-opacity=".6" stroke-width="1"/>';
    s += '<circle cx="200" cy="200" r="138" fill="url(#gGoldH)"/>';
    s += '<circle cx="200" cy="200" r="134" fill="#6b3d0c"/>';
    s += '<circle cx="200" cy="200" r="133" fill="url(#gFace)"/>';
    /* faint gears behind the numerals */
    s += '<g transform="translate(200 200)" opacity=".14"><g data-gear data-teeth="28" data-ro="86" data-ri="77" data-dir="-1" data-speed=".18" data-fill="#8e0f20" data-spokes="6"></g></g>';
    s += '<g transform="translate(200 200)" opacity=".16"><g data-gear data-teeth="18" data-ro="50" data-ri="43" data-dir="1" data-speed=".3" data-fill="#8e0f20" data-spokes="5" data-phase="10"></g></g>';
    /* minute ticks */
    for (i = 0; i < 60; i++) {
      a = i * 6;
      p = ptc(200, 200, i % 5 ? 123 : 115, a);
      q = ptc(200, 200, 129, a);
      s += '<line x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '" stroke="#6d0a16" stroke-width="' + (i % 5 ? 1 : 2.6) + '" stroke-linecap="round"/>';
    }
    /* numerals */
    for (i = 0; i < 12; i++) {
      p = ptc(200, 200, 97, i * 30);
      s += '<text x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" dy=".35em" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="' + (i === 0 ? 20 : 22) + '" fill="#7a0a18">' + ROMAN[i] + '</text>';
    }
    s += '<text x="200" y="152" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="10" letter-spacing="2.4" fill="#7a0a18">NOCHE BUENA</text>';
    s += '<text x="200" y="262" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="500" font-size="8" letter-spacing="3" fill="#7a0a18">MEDIANOCHE</text>';
    /* the three track places the flags leave free: bell (12), winding crown (3), ruby (6) */
    s += '<g transform="translate(200 40)">' +
      '<ellipse cx="-11" cy="-13" rx="8.5" ry="3.6" transform="rotate(-28 -11 -13)" fill="#2f7a46"/>' +
      '<ellipse cx="11" cy="-13" rx="8.5" ry="3.6" transform="rotate(28 11 -13)" fill="#2f7a46"/>' +
      '<path d="M-12 12 C-12 -2 -8 -11 0 -13 C8 -11 12 -2 12 12 L16 15 L-16 15 Z" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/>' +
      '<circle cx="0" cy="18" r="3.5" fill="url(#gGold)" stroke="#6b3d0c" stroke-width=".8"/>' +
      '<circle cx="-3" cy="-13" r="3" fill="#d0192f"/><circle cx="3" cy="-14" r="3" fill="#b3122a"/></g>';
    s += '<g transform="translate(362 200)"><circle r="17" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/><circle r="10" fill="url(#gRed)" stroke="#6b3d0c" stroke-width=".8"/><circle cx="-3" cy="-3" r="2.4" fill="#fff" opacity=".5"/></g>';
    s += '<g transform="translate(200 362)"><circle r="15" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/><circle r="9.5" fill="#c9182d" stroke="#4a0510" stroke-width="1"/><circle cx="-3" cy="-3" r="2.6" fill="#fff" opacity=".55"/></g>';
    /* hands */
    s += '<g class="hand" data-hand="hour"><path d="M200 214 L194.5 196 L197 162 C185 152 192 137 200 118 C208 137 215 152 203 162 L205.5 196 Z" fill="#7a0a18" stroke="#3a0410" stroke-width=".8"/></g>';
    s += '<g class="hand" data-hand="min"><path d="M200 220 L195 198 L197.5 132 C191 124 196 110 200 76 C204 110 209 124 202.5 132 L205 198 Z" fill="#7a0a18" stroke="#3a0410" stroke-width=".8"/></g>';
    s += '<g class="hand hand-sec" data-hand="sec"><line x1="200" y1="236" x2="200" y2="72" stroke="#c9182d" stroke-width="2.2" stroke-linecap="round"/><circle cx="200" cy="232" r="6" fill="#c9182d"/></g>';
    s += '<circle cx="200" cy="200" r="10" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/><circle cx="200" cy="200" r="4" fill="#7a0a18"/>';
    s += '<g class="rings"></g>';
    s += '<g clip-path="url(#clipFace)" pointer-events="none"><ellipse cx="140" cy="112" rx="96" ry="40" transform="rotate(-28 140 112)" fill="#fff" opacity=".13"/></g>';
    s += '</svg>';
    return s;
  }

  function caseSVG() {
    var s = '<svg class="case-svg" viewBox="0 0 400 150" aria-hidden="true" focusable="false">';
    s += '<rect x="66" y="6" width="268" height="138" rx="20" fill="url(#gGold)"/>';
    s += '<rect x="74" y="14" width="252" height="122" rx="14" fill="url(#gWindow)"/>';
    s += '<g transform="translate(122 96)"><g data-gear data-teeth="16" data-ro="34" data-ri="28" data-dir="1" data-speed=".3" data-fill="url(#gGold)" data-spokes="5"></g></g>';
    s += '<g transform="translate(278 96)"><g data-gear data-teeth="16" data-ro="34" data-ri="28" data-dir="-1" data-speed=".3" data-fill="url(#gGold)" data-spokes="5" data-phase="11"></g></g>';
    s += '<g transform="translate(100 38)"><g data-gear data-teeth="10" data-ro="18" data-ri="14" data-dir="-1" data-speed=".5" data-fill="url(#gGold)" data-spokes="4"></g></g>';
    s += '<g transform="translate(300 38)"><g data-gear data-teeth="10" data-ro="18" data-ri="14" data-dir="1" data-speed=".5" data-fill="url(#gGold)" data-spokes="4" data-phase="18"></g></g>';
    s += '<g class="pend"><rect x="198.5" y="18" width="3" height="80" fill="url(#gGoldH)"/>' +
      '<circle cx="200" cy="106" r="22" fill="url(#gBob)" stroke="#6b3d0c" stroke-width="1.2"/>' +
      '<circle cx="200" cy="106" r="13" fill="url(#gRed)" stroke="#f0c25a" stroke-width="1.6"/>' +
      '<circle cx="193" cy="99" r="4.5" fill="#fff" opacity=".45"/></g>';
    s += '<circle cx="200" cy="18" r="5.5" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/>';
    s += '</svg>';
    return s;
  }

  function watchSVG(h, m) {
    var s = '<svg viewBox="0 0 300 340" aria-hidden="true" focusable="false">', i, p, ha = (h + m / 60) * 30, ma = m * 6;
    s += '<line x1="150" y1="0" x2="150" y2="28" stroke="#e8b84a" stroke-width="5" stroke-dasharray="7 3"/>';
    s += '<circle cx="150" cy="46" r="19" fill="none" stroke="url(#gGoldH)" stroke-width="8"/>';
    s += '<rect x="135" y="64" width="30" height="26" rx="5" fill="url(#gGold)" stroke="#6b3d0c" stroke-width="1"/>';
    for (i = 0; i < 5; i++) { s += '<line x1="' + (140 + i * 5) + '" y1="67" x2="' + (140 + i * 5) + '" y2="87" stroke="#6b3d0c" stroke-opacity=".55" stroke-width="1.2"/>'; }
    s += '<circle cx="150" cy="205" r="122" fill="url(#gGold)"/>';
    s += '<circle cx="150" cy="205" r="115" fill="#4a0510"/>';
    s += '<circle cx="150" cy="205" r="113" fill="url(#gRed)"/>';
    s += '<circle cx="150" cy="205" r="104" fill="url(#gGoldH)"/>';
    s += '<circle cx="150" cy="205" r="101" fill="url(#gFace)"/>';
    for (i = 0; i < 12; i++) {
      p = ptc(150, 205, 87, i * 30);
      s += '<text x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" dy=".35em" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="12" fill="#7a0a18">' + ROMAN[i] + '</text>';
    }
    s += '<g opacity=".4" transform="rotate(' + f1(ha) + ' 150 205)"><line x1="150" y1="205" x2="150" y2="158" stroke="#5a0a14" stroke-width="5" stroke-linecap="round"/></g>';
    s += '<g opacity=".4" transform="rotate(' + f1(ma) + ' 150 205)"><line x1="150" y1="205" x2="150" y2="136" stroke="#5a0a14" stroke-width="3" stroke-linecap="round"/></g>';
    s += '<circle cx="150" cy="205" r="5" fill="url(#gGold)" stroke="#6b3d0c" stroke-width=".8"/>';
    s += '<g class="rings"></g>';
    s += '</svg>';
    return s;
  }

  function miniClock(hourText) {
    var m = /^\s*(\d+)/.exec(hourText || ''), h = m ? (+m[1]) % 12 : 5, ha = h * 30;
    return '<svg class="mc" viewBox="0 0 44 44" aria-hidden="true" focusable="false">' +
      '<circle cx="22" cy="22" r="21" fill="url(#gGold)"/><circle cx="22" cy="22" r="17" fill="url(#gFace)" stroke="#6b3d0c" stroke-width=".8"/>' +
      '<line x1="22" y1="22" x2="22" y2="8" stroke="#7a0a18" stroke-width="1.6" stroke-linecap="round"/>' +
      '<line x1="22" y1="22" x2="22" y2="12" stroke="#7a0a18" stroke-width="2.4" stroke-linecap="round" transform="rotate(' + ha + ' 22 22)"/>' +
      '<circle cx="22" cy="22" r="2" fill="#c9182d"/></svg>';
  }

  /* ---------- builders ---------- */
  var dials = [];

  function buildDials() {
    $$('[data-dial]').forEach(function (host) {
      host.insertAdjacentHTML('afterbegin', dialSVG());
      var st = {
        host: host,
        hour: $('[data-hand="hour"]', host),
        min: $('[data-hand="min"]', host),
        sec: $('[data-hand="sec"]', host),
        busy: false, lastS: -1, turns: 0
      };
      host._st = st;
      if (st.hour) { st.hour.style.transform = 'rotate(358deg)'; }
      if (st.min) { st.min.style.transform = 'rotate(336deg)'; }
      dials.push(st);
      host.addEventListener('click', function () { strike(host); });
      host.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strike(host); }
      });
    });
  }

  function tickHands() {
    var now = new Date(), s = now.getSeconds();
    dials.forEach(function (st) {
      if (!st.sec || s === st.lastS) { return; }
      if (s < st.lastS) { st.turns += 1; }
      if (st.lastS < 0) { st.sec.style.transition = 'none'; }
      st.lastS = s;
      st.sec.style.transform = 'rotate(' + (st.turns * 360 + s * 6) + 'deg)';
      if (st.sec.style.transition === 'none') {
        /* re-enable the tick spring after the first placement */
        window.setTimeout(function () { st.sec.style.transition = ''; }, 50);
      }
    });
  }

  function buildCases() {
    $$('[data-case]').forEach(function (host) { host.innerHTML = caseSVG(); });
  }

  function buildTrains() {
    $$('[data-train]').forEach(function (host) {
      var s = '', i;
      for (i = 0; i < 5; i++) {
        s += '<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><g data-gear data-teeth="12" data-ro="48" data-ri="39" data-dir="' + (i % 2 ? -1 : 1) + '" data-speed=".4" data-phase="' + (i % 2 ? 15 : 0) + '" data-fill="url(#gGold)" data-spokes="4"></g></svg>';
      }
      host.innerHTML = s;
    });
  }

  function buildCogs() {
    $$('[data-cog]').forEach(function (host, i) {
      host.innerHTML = '<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">' +
        '<g data-gear data-teeth="10" data-ro="48" data-ri="40" data-solid="1" data-dir="' + (i % 2 ? -1 : 1) + '" data-speed=".6" data-fill="url(#gGold)"></g>' +
        '<circle r="30" fill="#4a0510"/>' +
        '<text x="0" y="0" dy=".35em" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="22" fill="#f6d77e">' + host.getAttribute('data-cog') + '</text></svg>';
    });
  }

  function buildWatches() {
    $$('[data-watch]').forEach(function (w) {
      var t = (w.getAttribute('data-time') || '5:00').split(':');
      w.insertAdjacentHTML('afterbegin', watchSVG((+t[0]) % 12, +t[1] || 0));
      w.addEventListener('click', function () {
        var g = $('.rings', w);
        if (g) { ring(g, 150, 205, 122, 0); ring(g, 150, 205, 122, 140); }
        bell(0.22, 660);
      });
    });
  }

  /* ---------- gear motion: scroll turns them, a slow drift keeps them alive ---------- */
  var gears = [], raf = 0, t0 = 0;

  function registerGears(root) {
    var svgs = [];
    $$('g[data-gear]', root).forEach(function (g) {
      if (!g.firstChild) {
        g.innerHTML = gearMarkup(
          +g.getAttribute('data-teeth') || 12,
          +g.getAttribute('data-ro') || 46,
          +g.getAttribute('data-ri') || 38,
          g.getAttribute('data-fill') || 'url(#gGold)',
          +g.getAttribute('data-spokes') || 5,
          g.getAttribute('data-solid') === '1'
        );
      }
      var o = {
        el: g, svg: g.ownerSVGElement,
        dir: +g.getAttribute('data-dir') || 1,
        sp: +g.getAttribute('data-speed') || 0.25,
        ph: +g.getAttribute('data-phase') || 0,
        last: null
      };
      gears.push(o);
      if (o.svg && svgs.indexOf(o.svg) < 0) { svgs.push(o.svg); }
      g.setAttribute('transform', 'rotate(' + o.ph + ')');
    });
    if ('IntersectionObserver' in window && svgs.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target._vis = en.isIntersecting; });
      }, { rootMargin: '80px' });
      svgs.forEach(function (sv) { io.observe(sv); });
    }
  }

  function frame(now) {
    raf = window.requestAnimationFrame(frame);
    var y = window.pageYOffset || 0, t = (now - t0) / 1000, i, o, a;
    for (i = 0; i < gears.length; i++) {
      o = gears[i];
      if (o.svg && o.svg._vis === false) { continue; }
      a = o.dir * (y * o.sp + t * 14 * o.sp) + o.ph;
      a = Math.round(a * 20) / 20;
      if (a === o.last) { continue; }
      o.last = a;
      o.el.setAttribute('transform', 'rotate(' + a.toFixed(2) + ')');
    }
  }

  function startLoop() {
    if (reduce || raf) { return; }
    t0 = performance.now();
    raf = window.requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
  }

  /* ---------- rings and the bell ---------- */
  function ring(g, cx, cy, r, delay) {
    if (!g) { return; }
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('class', 'ring');
    c.setAttribute('cx', cx);
    c.setAttribute('cy', cy);
    c.setAttribute('r', r);
    c.style.animationDelay = delay + 'ms';
    g.appendChild(c);
    window.setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 2200 + delay);
  }

  var actx = null;
  function bell(vol, f) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return; }
      if (!actx) { actx = new AC(); }
      if (actx.state === 'suspended') { actx.resume(); }
      var t = actx.currentTime, out = actx.createGain();
      out.gain.value = vol;
      out.connect(actx.destination);
      [[1, 0.55, 3.4], [2.01, 0.35, 2.6], [2.76, 0.28, 2.0], [4.07, 0.14, 1.2], [5.43, 0.08, 0.8]].forEach(function (p) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(p[1], t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + p[2] + 0.05);
      });
    } catch (e) { /* audio is a bonus only */ }
  }

  function strike(host) {
    var st = host && host._st, wrap, g;
    if (!st || st.busy) { return; }
    st.busy = true;
    wrap = host.parentElement;
    if (wrap) { wrap.classList.add('striking'); }
    g = $('.rings', host);
    [0, 1000, 2000].forEach(function (ms, i) {
      window.setTimeout(function () {
        ring(g, 200, 200, 190, 0);
        ring(g, 200, 200, 190, 150);
        bell(i === 2 ? 0.5 : 0.36, 196);
      }, ms);
    });
    if (st.hour) { st.hour.style.transition = reduce ? 'none' : 'transform 1.1s ' + EASE; st.hour.style.transform = 'rotate(360deg)'; }
    if (st.min) { st.min.style.transition = reduce ? 'none' : 'transform 1.3s ' + EASE; st.min.style.transform = 'rotate(360deg)'; }
    window.setTimeout(function () {
      if (st.hour) { st.hour.style.transition = reduce ? 'none' : 'transform 2.4s ' + EASE; st.hour.style.transform = 'rotate(358deg)'; }
      if (st.min) { st.min.style.transition = reduce ? 'none' : 'transform 2.4s ' + EASE; st.min.style.transform = 'rotate(336deg)'; }
      if (wrap) { wrap.classList.remove('striking'); }
    }, 3600);
    window.setTimeout(function () { st.busy = false; }, 6000);
  }

  function wireChimeButtons() {
    $$('[data-chime]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (dials[0]) { strike(dials[0].host); }
      });
    });
  }

  /* ---------- countdown ---------- */
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }

  var cdRoots = [];
  function setDigit(el, text) {
    if (!el || el.textContent === text) { return; }
    el.textContent = text;
  }
  function cdUpdate() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    cdRoots.forEach(function (root) {
      var box = $('[data-cd-box]', root), msg = $('[data-cd-msg]', root), date = $('[data-cd-date]', root), label = $('[data-cd-label]', root), diff, d, h, m, s;
      if (isNaN(o) || now < o) {
        if (box) { box.hidden = isNaN(o); }
        if (msg) { msg.hidden = !isNaN(o); if (isNaN(o)) { msg.textContent = 'Opening night coming soon'; } }
        if (!isNaN(o)) {
          diff = Math.max(0, Math.floor((o - now) / 1000));
          d = Math.floor(diff / 86400); h = Math.floor(diff % 86400 / 3600); m = Math.floor(diff % 3600 / 60); s = diff % 60;
          setDigit($('[data-cd="d"]', root), pad(d));
          setDigit($('[data-cd="h"]', root), pad(h));
          setDigit($('[data-cd="m"]', root), pad(m));
          setDigit($('[data-cd="s"]', root), pad(s));
          if (date) { date.hidden = false; date.textContent = fmtOpen(new Date(o)); }
        }
        if (label) { label.hidden = false; }
      } else if (isNaN(c) || now < c) {
        if (box) { box.hidden = true; }
        if (date) { date.hidden = true; }
        if (label) { label.hidden = true; }
        if (msg) { msg.hidden = false; msg.textContent = 'Now Open'; }
      } else {
        if (box) { box.hidden = true; }
        if (date) { date.hidden = true; }
        if (label) { label.hidden = true; }
        if (msg) { msg.hidden = false; msg.textContent = 'See you next Navidad'; }
      }
    });
  }

  /* ---------- hours, location, reserve wiring ---------- */
  function nyDay() {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { return ''; }
  }
  function nyTime() {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { return ''; }
  }

  function renderHours() {
    var ul = $('[data-hours]');
    if (ul && NB.hours && NB.hours.length) {
      var today = nyDay();
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'), box = document.createElement('span'), dt = document.createElement('span'), d = document.createElement('span'), t = document.createElement('span');
        box.innerHTML = miniClock(h.time);
        d.className = 'd'; d.textContent = h.day;
        t.className = 't'; t.textContent = h.time;
        dt.appendChild(d); dt.appendChild(t);
        li.appendChild(box.firstChild);
        li.appendChild(dt);
        if (h.day === today) {
          li.className = 'today';
          var tag = document.createElement('span');
          tag.className = 'tag'; tag.textContent = 'Today';
          li.appendChild(tag);
        }
        ul.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  }

  function renderLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]'), maps = $('[data-maps]');
    if (v && NB.venue) { v.textContent = NB.venue; }
    if (a && NB.address) { a.textContent = NB.address; }
    if (ar && NB.area) { ar.textContent = NB.area; }
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      maps.innerHTML = '';
      [['Apple Maps', 'https://maps.apple.com/?q=' + q], ['Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + q]].forEach(function (p) {
        var l = document.createElement('a');
        l.className = 'btn btn-ghost'; l.href = p[1]; l.target = '_blank'; l.rel = 'noopener'; l.textContent = p[0];
        maps.appendChild(l);
      });
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
    var pk = $('[data-package-list]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (x) {
        var li = document.createElement('li');
        li.textContent = x;
        pk.appendChild(li);
      });
    }
  }

  function updateNyTime() {
    $$('[data-nytime]').forEach(function (el) { var t = nyTime(); if (t) { el.textContent = t; } });
  }

  function showSoon(a) {
    var box = a.parentElement && a.parentElement.querySelector('.soon');
    if (!box) { return; }
    box.textContent = a.getAttribute('data-soon-text') || 'Coming soon.';
    box.hidden = false;
  }

  function wireReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.hasAttribute('data-soon-text')) {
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
  }

  /* ---------- menu ---------- */
  function wireMenu() {
    var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
    if (!btn || !menu) { return; }
    function set(open) {
      menu.classList.toggle('open', open);
      btn.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !btn.contains(e.target)) { set(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) { set(false); } });
  }

  /* ---------- reveal ---------- */
  function wireReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- go ---------- */
  safe(ensureDefs);
  safe(buildDials);
  safe(buildCases);
  safe(buildTrains);
  safe(buildCogs);
  safe(buildWatches);
  safe(function () { registerGears(document); });
  safe(renderHours);
  safe(renderLocation);
  safe(wireReserve);
  safe(wireMenu);
  safe(wireChimeButtons);
  safe(wireReveal);
  safe(function () {
    cdRoots = $$('[data-countdown]');
    cdUpdate();
    window.setInterval(cdUpdate, 1000);
  });
  safe(function () {
    tickHands();
    window.setInterval(tickHands, 250);
  });
  safe(function () {
    updateNyTime();
    window.setInterval(updateNyTime, 20000);
  });
  safe(function () {
    startLoop();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopLoop(); } else { startLoop(); }
    });
  });
  if (window.__nbT) { window.clearTimeout(window.__nbT); }
})();
