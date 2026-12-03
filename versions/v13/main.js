/* Noche Buena v13: La Pizarra. Everything on the board draws itself in chalk. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the board alive */ } }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---------- chalk art, drawn as stroked paths ---------- */
  function P(d, c, i, w) {
    return '<path class="draw' + (c ? ' c-' + c : '') + '" pathLength="1" style="--i:' + (i || 0) + (w ? ';stroke-width:' + w : '') + '" d="' + d + '"/>';
  }
  function C(cx, cy, r, c, i, w) {
    return P('M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0', c, i, w);
  }
  function S(vb, inner, cls) {
    return '<svg class="art-svg ' + (cls || '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  var ART = {
    martini: function () {
      return S('0 0 160 200',
        P('M14 30 Q80 24 146 30', 0, 0) + P('M16 31 L78 104', 0, 1) + P('M144 31 L82 104', 0, 2) +
        P('M80 104 L80 168', 0, 3) + P('M44 178 Q80 160 116 178 Q80 190 44 178', 0, 4) +
        P('M32 50 Q80 44 128 50', 'green', 5) + P('M42 56 L70 90 M62 54 L80 76 M86 54 L108 80', 'green', 6, 2) +
        P('M122 6 L72 76', 'red', 7) + C(93, 46, 9, 0, 8) + C(93, 46, 3, 'red', 9, 2.5) +
        P('M138 90V110M128 100H148', 'red', 10, 2.4) + P('M22 86V100M15 93H29', 0, 11, 2.4));
    },
    coquito: function () {
      return S('0 0 160 200',
        P('M30 74 Q80 88 130 74 Q80 60 30 74', 0, 0) + P('M30 74 L42 166 Q44 180 58 180 H102 Q116 180 118 166 L130 74', 0, 1) +
        P('M35 100 Q80 114 125 100', 'green', 3) + P('M50 130 Q80 140 110 130', 0, 4, 2.2) + P('M54 154 Q80 162 106 154', 0, 5, 2.2) +
        P('M98 10 L84 90', 'red', 6) + P('M108 12 L94 92', 'red', 7) + P('M98 10 L108 12', 'red', 8) +
        P('M92 44 L101 46 M89 62 L98 64', 'red', 9, 2) +
        C(60, 98, 1.8, 0, 10, 2) + C(100, 102, 1.8, 0, 10, 2) + C(76, 106, 1.8, 0, 10, 2) +
        P('M26 14V36M16 25H36M19 18L33 32M33 18L19 32', 'green', 11, 2.4));
    },
    ponche: function () {
      return S('0 0 160 200',
        '<g class="steam">' + P('M48 56 Q40 44 50 34 Q60 24 50 12', 0, 9, 2.4) + P('M72 58 Q64 44 74 34 Q84 22 74 8', 0, 10, 2.4) + P('M96 56 Q88 44 98 34 Q108 24 98 12', 0, 11, 2.4) + '</g>' +
        P('M28 80 Q72 94 116 80 Q72 66 28 80', 0, 0) + P('M28 80 L33 164 Q34 178 48 178 H98 Q112 178 113 164 L116 80', 0, 1) +
        P('M116 96 Q152 94 150 126 Q148 156 112 152', 0, 2) + P('M115 110 Q136 110 134 126 Q132 140 113 138', 0, 3, 2.2) +
        C(56, 124, 12, 'red', 4) + P('M56 112V136M44 124H68M48 116L64 132M64 116L48 132', 'red', 5, 2) +
        P('M90 112L93 121L102 121L95 127L98 136L90 131L82 136L85 127L78 121L87 121Z', 'green', 6, 2.4) +
        P('M40 148L43 166', 0, 7, 2.4));
    },
    skyline: function () {
      return S('0 0 300 150',
        P('M6 140H294', 0, 0) +
        P('M16 140V84H48V140M24 94H30M36 94H42M24 108H30M36 108H42M24 122H30M36 122H42', 0, 1, 2.4) +
        P('M56 140V54H98V140M66 66H74M82 66H90M66 82H74M82 82H90M66 98H74M82 98H90M66 114H74M82 114H90', 0, 2, 2.4) +
        P('M106 140V38H138V140M122 38V14M114 52H120M126 52H132M114 70H120M126 70H132M114 88H120M126 88H132', 0, 3, 2.4) +
        P('M170 140V76L195 56L220 76V140', 'red', 4) + P('M187 140V108H203V140', 'red', 5, 2.4) + P('M180 90H190M200 90H210', 'red', 5, 2.4) +
        P('M195 18L198 28L208 31L198 34L195 44L192 34L182 31L192 28Z', 'green', 6, 2.4) +
        P('M262 140V132M250 132L262 108L274 132ZM254 118L262 96L270 118Z', 'green', 7, 2.4) +
        P('M150 24V36M144 30H156M236 40V50M231 45H241M286 66V74M282 70H290', 0, 8, 2));
    },
    divider: function () {
      return S('0 0 300 24',
        P('M6 12Q22 3 38 12T70 12T102 12T134 12', 0, 0, 2.2) + P('M166 12Q182 3 198 12T230 12T262 12T294 12', 0, 1, 2.2) +
        P('M150 3V21M141 12H159M144 6L156 18M156 6L144 18', 'red', 2, 2.4)).replace('art-svg', 'art-svg div-svg');
    },
    notes: function () {
      return S('0 0 90 80',
        P('M22 58V14L70 6V50', 0, 0) + C(16, 60, 8, 'red', 1) + C(64, 52, 8, 'red', 2) + P('M22 28L70 20', 0, 3, 2.4));
    },
    eraser: function () {
      return '<svg viewBox="0 0 120 64" aria-hidden="true" focusable="false">' +
        '<rect x="6" y="6" width="108" height="26" rx="5" fill="#b9854f"/><rect x="6" y="6" width="108" height="8" rx="4" fill="#d3a06a"/>' +
        '<rect x="6" y="30" width="108" height="26" rx="5" fill="#2b2b2b"/>' +
        '<ellipse cx="38" cy="46" rx="26" ry="6" fill="#fff" opacity=".22"/><ellipse cx="84" cy="42" rx="20" ry="5" fill="#ff6a63" opacity=".22"/>' +
        '<path d="M10 52H110" stroke="#444" stroke-width="2"/></svg>';
    },
    sticks: function () {
      return '<svg class="sticks" viewBox="0 0 150 50" aria-hidden="true" focusable="false">' +
        '<g transform="rotate(-8 30 25)"><rect x="6" y="18" width="62" height="13" rx="4" fill="#f3f0e6"/><rect x="6" y="18" width="62" height="5" rx="3" fill="#fff"/><rect x="60" y="18" width="8" height="13" rx="3" fill="#d9d6ca"/></g>' +
        '<g transform="rotate(4 90 28)"><rect x="52" y="26" width="62" height="13" rx="4" fill="#ff6a63"/><rect x="52" y="26" width="62" height="5" rx="3" fill="#ff918b"/><rect x="106" y="26" width="8" height="13" rx="3" fill="#d9423b"/></g>' +
        '<g transform="rotate(-3 120 22)"><rect x="92" y="10" width="52" height="12" rx="4" fill="#a6e0b6"/><rect x="92" y="10" width="52" height="5" rx="3" fill="#cdf3d6"/><rect x="136" y="10" width="8" height="12" rx="3" fill="#6fbf8a"/></g>' +
        '<ellipse cx="60" cy="46" rx="26" ry="2.5" fill="#fff" opacity=".18"/></svg>';
    }
  };

  function injectFilter() {
    var d = doc.createElement('div');
    d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="rough" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
    doc.body.insertBefore(d.firstChild, doc.body.firstChild);
  }

  function injectArt() {
    $$('[data-art]').forEach(function (el) {
      var f = ART[el.getAttribute('data-art')];
      if (f) { el.innerHTML = f(); }
    });
  }

  function buildHeads() {
    $$('h2.hd').forEach(function (h) {
      var t = h.textContent.trim(), n = t.length, tl = Math.round(n * 24), w = tl + 20;
      h.style.setProperty('--w', w);
      h.innerHTML = '<span class="sr">' + esc(t) + '</span><svg viewBox="0 0 ' + w + ' 80" aria-hidden="true" focusable="false" data-puff>' +
        '<text class="dtext" x="10" y="56" font-size="58" textLength="' + tl + '" lengthAdjust="spacingAndGlyphs">' + esc(t) + '</text>' +
        P('M8 71Q' + Math.round(w * .3) + ' 64 ' + Math.round(w * .55) + ' 70T' + (w - 8) + ' 66', 'red', 3, 3.4) + '</svg>';
    });
  }

  /* ---------- hand-drawn frames around boxes and buttons ---------- */
  function rnd(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function boxPath(w, h, seed) {
    var r = rnd(seed), j = function (m) { return (r() - 0.5) * m; }, c = 8;
    var a = [3 + j(3), 3 + j(3)], b = [w - 3 + j(3), 3 + j(3)], d = [w - 3 + j(3), h - 3 + j(3)], e = [3 + j(3), h - 3 + j(3)];
    function f(n) { return Math.round(n * 10) / 10; }
    return 'M' + f(a[0] + c) + ' ' + f(a[1]) + 'L' + f(b[0] - c) + ' ' + f(b[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(b[0]) + ' ' + f(b[1] + c) +
      'L' + f(d[0]) + ' ' + f(d[1] - c) + 'Q' + f(d[0]) + ' ' + f(d[1]) + ' ' + f(d[0] - c) + ' ' + f(d[1]) +
      'L' + f(e[0] + c) + ' ' + f(e[1]) + 'Q' + f(e[0]) + ' ' + f(e[1]) + ' ' + f(e[0]) + ' ' + f(e[1] - c) +
      'L' + f(a[0]) + ' ' + f(a[1] + c) + 'Q' + f(a[0]) + ' ' + f(a[1]) + ' ' + f(a[0] + c) + ' ' + f(a[1]);
  }
  var frameHosts = [];
  function buildFrame(el, idx) {
    var w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) { return; }
    if (el._fw === w && Math.abs(el._fh - h) < 2) { return; }
    el._fw = w; el._fh = h;
    var svg = el._fsvg;
    if (!svg) {
      svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'frame');
      svg.setAttribute('aria-hidden', 'true');
      el.insertBefore(svg, el.firstChild);
      el._fsvg = svg;
    }
    var col = el.getAttribute('data-frame') || '';
    var cls = 'draw' + (col ? ' c-' + col : '');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.innerHTML = '<path class="' + cls + '" pathLength="1" d="' + boxPath(w, h, idx + 3) + '"/>' +
      '<path class="' + cls + '" pathLength="1" style="--i:1" d="' + boxPath(w, h, idx + 41) + '"/>';
    if (el._fdone || el.closest('.in')) {
      $$('path', svg).forEach(function (p) { p.style.transition = 'none'; p.style.strokeDashoffset = '0'; });
    }
  }
  function initFrames() {
    frameHosts = $$('[data-frame]');
    frameHosts.forEach(function (el, i) { el._fi = i; buildFrame(el, i); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function (es) {
        es.forEach(function (e) { buildFrame(e.target, e.target._fi || 0); });
      });
      frameHosts.forEach(function (el) { ro.observe(el); });
    } else {
      window.addEventListener('resize', function () { frameHosts.forEach(function (el) { buildFrame(el, el._fi || 0); }); });
    }
    root.addEventListener('transitionend', function () {}, false);
    // frames drawn once stay drawn after resize
    setTimeout(function () { frameHosts.forEach(function (el) { if (el.closest('.in')) { el._fdone = true; } }); }, 2500);
  }

  /* ---------- flags ---------- */
  function buildFlags() {
    var ul = $('[data-flags]');
    if (!ul) { return; }
    var assets = doc.body.getAttribute('data-assets') || '../../../assets';
    var list = NB.flags || [];
    var tilts = [-2.5, 1.8, -1.2, 2.6, -2, 1.4, -2.8, 2, -1.5];
    ul.innerHTML = '';
    list.forEach(function (f, i) {
      var li = doc.createElement('li');
      li.className = 'flag';
      li.style.setProperty('--r', tilts[i % tilts.length] + 'deg');
      li.style.setProperty('--i', i);
      li.innerHTML = '<img src="' + assets + '/flags/' + f.code + '.' + f.ext + '" alt="' + esc(f.name) + '" width="60" height="40" decoding="async">' +
        '<svg viewBox="0 0 66 46" aria-hidden="true" focusable="false">' + P('M3 4Q33 1 63 3Q65 23 64 43Q33 46 3 44Q1 24 3 4Z', i % 3 === 1 ? 'red' : 0, i % 5) + '</svg>';
      ul.appendChild(li);
    });
  }

  /* ---------- hours, location, status ---------- */
  function buildHours() {
    var ul = $('[data-hours]');
    if (ul) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
      ul.innerHTML = '';
      (NB.hours || []).forEach(function (h) {
        var li = doc.createElement('li');
        if (h.day === today) { li.className = 'today'; }
        li.innerHTML = '<span class="day">' + esc(h.day) + '</span>' + (h.day === today ? '<span class="tag">hoy</span>' : '') +
          '<span class="lead-dots"></span><span class="time">' + esc(h.time) + '</span>';
        ul.appendChild(li);
      });
    }
    var cl = $('[data-closed]'); if (cl) { cl.textContent = NB.closedLine || ''; }
  }
  function buildLocation() {
    var v = $('[data-venue]'); if (v) { v.textContent = NB.venue || ''; }
    var a = $('[data-address]'); if (a) { a.textContent = (NB.address || '') + (NB.area ? ' • ' + NB.area : ''); }
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var maps = $$('[data-maps]');
    maps.forEach(function (m) {
      if (!q) { m.hidden = true; return; }
      m.hidden = false;
      m.href = m.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
    });
    var ig = $('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; } else { ig.hidden = true; } }
  }

  var cdTimer = null;
  function fmt(d) {
    try {
      var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
        .formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      return o.weekday + ', ' + o.month + ' ' + o.day + ' at ' + o.hour + ':' + o.minute + ' ' + (o.dayPeriod || '').toUpperCase() + ' ET';
    } catch (e) { return ''; }
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = now < o ? 'before' : (now < c ? 'open' : 'closed');
    $$('[data-status]').forEach(function (s) {
      s.textContent = state === 'before' ? 'Opening night: ' + fmt(new Date(o)) : (state === 'open' ? 'Now Open' : 'See you next Navidad');
    });
    $$('[data-cd-wrap]').forEach(function (w) { w.hidden = state !== 'before'; });
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      var map = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(map).forEach(function (k) { var el = $('[data-cd-' + k + ']'); if (el) { el.textContent = two(map[k]); } });
    }
  }
  function startClock() {
    tick();
    if (!cdTimer) { cdTimer = setInterval(tick, 1000); }
  }
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { root.classList.add('tab-hidden'); if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
    else { root.classList.remove('tab-hidden'); startClock(); }
  });

  /* ---------- nav ---------- */
  function initNav() {
    var bar = $('[data-bar]'), btn = $('[data-burger]'), panel = $('[data-panel]');
    if (!bar || !btn || !panel) { return; }
    function set(open) { bar.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    doc.addEventListener('click', function (e) { if (!bar.contains(e.target)) { set(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { set(false); } });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(card) {
    var s = card && $('.soon', card);
    if (!s) { return; }
    s.hidden = false; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
  }
  function initReserve() {
    $$('[data-reserve]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var kind = b.getAttribute('data-reserve');
        var card = b.closest('.special');
        if (kind === 'table' || kind === 'package') {
          if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); } else { showSoon(card); }
        } else {
          if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
          if (!card) {
            var target = $('#reserve');
            if (target && target.scrollIntoView) { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
            card = $('[data-reserve="large"]') && $('[data-reserve="large"]').closest('.special');
          }
          showSoon(card);
        }
      });
    });
  }

  /* ---------- chalk dust ---------- */
  function dust(x, y, n) {
    if (reduce || !doc.body.animate) { return; }
    for (var i = 0; i < n; i++) { grain(x, y); }
  }
  function grain(x, y) {
    var d = doc.createElement('i'), s = 5 + Math.random() * 9;
    d.className = 'dust';
    d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;margin:' + (-s / 2) + 'px 0 0 ' + (-s / 2) + 'px';
    doc.body.appendChild(d);
    var a = Math.random() * Math.PI * 2, dist = 14 + Math.random() * 34;
    var an = d.animate([
      { transform: 'translate(0,0) scale(.6)', opacity: 0.8 },
      { transform: 'translate(' + (Math.cos(a) * dist).toFixed(1) + 'px,' + (Math.sin(a) * dist - 14).toFixed(1) + 'px) scale(1.7)', opacity: 0 }
    ], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    an.onfinish = function () { if (d.parentNode) { d.parentNode.removeChild(d); } };
  }
  function puffAt(node) {
    var r = node.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { return; }
    var isWm = node.classList.contains('wordmark');
    dust(r.left + r.width * (isWm ? 0.93 : 0.94), r.top + r.height * (isWm ? 0.9 : 0.82), 7);
  }

  /* ---------- scroll reveal + eraser wipe ---------- */
  var io = null, revealEls = [], wiping = false;
  function show(el) {
    el.classList.add('in');
    setTimeout(function () { $$('[data-puff]', el).forEach(puffAt); }, 950);
  }
  function initReveal() {
    revealEls = $$('.reveal');
    if (!('IntersectionObserver' in window)) { revealEls.forEach(function (el) { el.classList.add('in'); }); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }
  function wipe() {
    if (wiping || reduce || !io) { return; }
    wiping = true;
    root.classList.add('wiping');
    var sw = doc.createElement('div');
    sw.className = 'sweep';
    doc.body.appendChild(sw);
    if (sw.animate) {
      sw.animate([{ transform: 'translateX(-70vw)' }, { transform: 'translateX(100vw)' }],
        { duration: 760, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
    }
    var h = window.innerHeight, w = window.innerWidth;
    for (var k = 0; k < 6; k++) {
      (function (k) { setTimeout(function () { dust(w * (k + 0.5) / 6, h * (0.2 + Math.random() * 0.6), 5); }, 90 + k * 110); })(k);
    }
    setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.remove('in'); });
      frameHosts.forEach(function (el) {
        el._fdone = false;
        if (el._fsvg) { $$('path', el._fsvg).forEach(function (p) { p.style.removeProperty('transition'); p.style.removeProperty('stroke-dashoffset'); }); }
      });
    }, 160);
    setTimeout(function () {
      root.classList.remove('wiping');
      if (sw.parentNode) { sw.parentNode.removeChild(sw); }
      revealEls.forEach(function (el) { io.observe(el); });
      wiping = false;
    }, 950);
  }
  function initWipe() {
    $$('[data-wipe]').forEach(function (b) { b.addEventListener('click', wipe); });
  }

  /* ---------- boot ---------- */
  safe(injectFilter);
  safe(buildHeads);
  safe(injectArt);
  safe(buildFlags);
  safe(buildHours);
  safe(buildLocation);
  safe(initFrames);
  safe(initNav);
  safe(initReserve);
  safe(initWipe);
  safe(startClock);
  safe(initReveal);
  root.setAttribute('data-ok', '1');
})();
