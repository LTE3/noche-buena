/* Noche Buena v19 "Diorama": cut-paper layers, parallax, pop-up flaps. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  var SV = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ';

  /* ================= ART (all drawn here as inline SVG) ================= */
  var DEFS = SV + 'width="0" height="0" style="position:absolute"><defs>' +
    '<radialGradient id="glow"><stop offset="0" stop-color="#FFE3A1" stop-opacity=".6"/><stop offset="1" stop-color="#FFE3A1" stop-opacity="0"/></radialGradient>' +
    '<path id="frond" d="M0 0C14 -22 44 -24 66 6C44 -8 20 -6 0 5Z"/>' +
    '<symbol id="pine" viewBox="0 0 60 120">' +
      '<rect x="26" y="98" width="8" height="22" fill="#3b2418"/>' +
      '<path d="M30 2L48 40H12Z" fill="#124A29"/><path d="M30 22L54 70H6Z" fill="#17603A"/><path d="M30 48L60 104H0Z" fill="#1B6E43"/>' +
      '<path d="M30 2L38 18Q30 22 22 18Z" fill="#F4F8F6"/><path d="M30 22L40 43Q30 48 20 43Z" fill="#F4F8F6"/><path d="M30 48L43 74Q30 80 17 74Z" fill="#F4F8F6"/>' +
      '<circle cx="22" cy="62" r="2.6" fill="#C21B2B"/><circle cx="38" cy="86" r="2.6" fill="#C21B2B"/><circle cx="16" cy="92" r="2.6" fill="#F5E0C3"/><circle cx="40" cy="58" r="2.4" fill="#F5E0C3"/>' +
    '</symbol>' +
    '<symbol id="palm" viewBox="0 0 140 150">' +
      '<path d="M66 150C68 118 74 86 70 40L77 40C80 86 76 120 78 150Z" fill="#6B4A34"/>' +
      '<path d="M67 128h10M68 108h9M70 88h8M71 68h6M71 52h6" stroke="#4A3022" stroke-width="2"/>' +
      '<g transform="translate(73 38)">' +
        '<use href="#frond" fill="#14532D" transform="rotate(14)"/><use href="#frond" fill="#1E6B45" transform="rotate(-18)"/><use href="#frond" fill="#14532D" transform="rotate(-48)"/><use href="#frond" fill="#1E6B45" transform="rotate(-78)"/>' +
        '<use href="#frond" fill="#14532D" transform="scale(-1 1) rotate(14)"/><use href="#frond" fill="#1E6B45" transform="scale(-1 1) rotate(-18)"/><use href="#frond" fill="#14532D" transform="scale(-1 1) rotate(-48)"/><use href="#frond" fill="#1E6B45" transform="scale(-1 1) rotate(-78)"/>' +
        '<circle cx="-3" cy="4" r="4" fill="#4A3022"/><circle cx="4" cy="5" r="4" fill="#3b2418"/>' +
      '</g>' +
    '</symbol>' +
    '</defs></svg>';

  var ART = {};

  ART.stars = function () {
    var r = rng(9), s = '';
    for (var i = 0; i < 44; i++) {
      var z = 1.5 + r() * 2;
      s += '<i class="st" style="left:' + f(r() * 100) + '%;top:' + f(r() * 70) + '%;width:' + f(z) + 'px;height:' + f(z) + 'px;animation-delay:-' + f(r() * 4) + 's"></i>';
    }
    return s;
  };

  ART.moon = function () {
    return SV + 'viewBox="0 0 200 200"><defs><radialGradient id="mshade" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFFCF2"/><stop offset="1" stop-color="#E4D3AA"/></radialGradient></defs>' +
      '<circle cx="100" cy="100" r="98" fill="url(#glow)"/>' +
      '<circle cx="100" cy="105" r="72" fill="#B8A87E"/><circle cx="100" cy="100" r="72" fill="url(#mshade)"/>' +
      '<g fill="#D6C497" opacity=".6"><circle cx="78" cy="80" r="12"/><circle cx="120" cy="68" r="7"/><circle cx="114" cy="118" r="15"/><circle cx="76" cy="122" r="8"/><circle cx="136" cy="94" r="5"/></g></svg>';
  };

  ART.skyline = function () {
    var r = rng(11), s = SV + 'viewBox="0 0 960 170">', x = -10, w, h, gx, gy, i;
    s += '<g fill="#12392C">';
    while (x < 970) { w = 22 + ((r() * 30) | 0); h = 40 + ((r() * 70) | 0); s += '<rect x="' + x + '" y="' + (170 - h) + '" width="' + w + '" height="' + h + '"/>'; x += w + ((r() * 4) | 0); }
    s += '</g><g fill="#0A2A20" stroke="rgba(160,230,200,.12)" stroke-width="1">';
    var lights = '';
    x = -10;
    while (x < 970) {
      w = 20 + ((r() * 26) | 0); h = 30 + ((r() * 80) | 0);
      s += '<rect x="' + x + '" y="' + (170 - h) + '" width="' + w + '" height="' + h + '"/>';
      for (gx = x + 4; gx < x + w - 5; gx += 7) for (gy = 170 - h + 6; gy < 162; gy += 9) if (r() > 0.78) lights += '<rect x="' + gx + '" y="' + gy + '" width="2.6" height="3.6"/>';
      x += w + ((r() * 3) | 0);
    }
    s += '<path d="M452 170V112H462V88H470V66H476V44H479V8H481V44H484V66H490V88H498V112H508V170Z"/>' +
      '<path d="M366 170V76Q381 10 396 76V170Z"/><rect x="380" y="0" width="2" height="22"/>' +
      '<path d="M588 170L598 54L604 4L610 54L620 170Z"/></g>' +
      '<g fill="#FFE7B0" opacity=".85">' + lights + '<rect x="474" y="60" width="2.6" height="3.6"/><rect x="484" y="72" width="2.6" height="3.6"/><rect x="470" y="100" width="2.6" height="3.6"/><rect x="490" y="132" width="2.6" height="3.6"/><rect x="376" y="96" width="2.6" height="3.6"/><rect x="384" y="120" width="2.6" height="3.6"/><rect x="600" y="90" width="2.6" height="3.6"/><rect x="608" y="130" width="2.6" height="3.6"/></g>' +
      '<circle class="beacon" cx="480" cy="8" r="2.6" fill="#FF4D5E"/><circle class="beacon" cx="604" cy="4" r="2.2" fill="#FF4D5E" style="animation-delay:-1.2s"/></svg>';
    i = 0;
    return s;
  };

  ART.trees = function () {
    var s = SV + 'viewBox="0 0 960 170"><rect y="158" width="960" height="12" fill="#0B3A2A"/>', i, x, h;
    for (i = 0; i < 14; i++) {
      x = i * 72 - 10;
      if (i % 2 === 0) { h = 108 + (i % 3) * 8; s += '<use href="#pine" x="' + x + '" y="' + (170 - h) + '" width="' + f(h * 0.5) + '" height="' + h + '"/>'; }
      else { s += '<use href="#palm" x="' + (x - 22) + '" y="' + (170 - 129 + 3) + '" width="120" height="129"/>'; }
    }
    return s + '</svg>';
  };

  ART.drift = function () {
    return SV + 'viewBox="0 0 960 130"><path d="M0 60C120 30 240 80 380 52S640 30 780 58S900 52 960 44V130H0Z" fill="#C6D8D0"/>' +
      '<path d="M0 88C100 66 220 100 340 80S580 64 700 88S880 80 960 72V130H0Z" fill="#8FAAA0"/>' +
      '<path d="M0 94C100 72 220 106 340 86S580 70 700 94S880 86 960 78V130H0Z" fill="#F4F8F6"/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="140" cy="104" rx="14" ry="2"/><ellipse cx="470" cy="100" rx="18" ry="2"/><ellipse cx="760" cy="108" rx="12" ry="2"/></g></svg>';
  };

  /* --- casitas with balconies, ropes and the nine flags --- */
  function qp(p0, c, p1, t) { var m = 1 - t; return { x: m * m * p0.x + 2 * t * m * c.x + t * t * p1.x, y: m * m * p0.y + 2 * t * m * c.y + t * t * p1.y }; }
  function win(x, y, w, h, c, cls) {
    return '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (w + 6) + '" height="' + (h + 6) + '" rx="5" fill="#FFE3A1" opacity=".2"/>' +
      '<rect class="lit ' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#FFE3A1"/>' +
      '<path d="M' + (x + w / 2) + ' ' + y + 'V' + (y + h) + 'M' + x + ' ' + (y + h / 2) + 'H' + (x + w) + '" stroke="' + c.d + '" stroke-width="1.6"/>' +
      '<rect x="' + (x - 1) + '" y="' + (y - 1) + '" width="' + (w + 2) + '" height="' + (h + 2) + '" rx="3.5" fill="none" stroke="' + c.d + '" stroke-width="1.8"/>' +
      '<rect x="' + (x - 3) + '" y="' + (y + h + 1) + '" width="' + (w + 6) + '" height="3" fill="' + c.d + '"/>';
  }
  function balcony(p, left, sy, c) {
    var x0 = left ? p - 4 : p - 44, dx = left ? p + 10 : p - 30, s = '', i;
    s += '<rect x="' + dx + '" y="' + (sy - 30) + '" width="20" height="30" rx="8" fill="#FFE3A1" class="lit l2"/>';
    s += '<path d="M' + (dx + 10) + ' ' + (sy - 30) + 'V' + sy + '" stroke="' + c.d + '" stroke-width="1.4"/>';
    s += '<rect x="' + x0 + '" y="' + sy + '" width="48" height="5" fill="#2B0A0C"/><rect x="' + x0 + '" y="' + (sy - 12) + '" width="48" height="2" fill="#2B0A0C"/>';
    for (i = 0; i < 9; i++) s += '<rect x="' + (x0 + 2 + i * 5.6) + '" y="' + (sy - 12) + '" width="1.3" height="12" fill="#2B0A0C"/>';
    s += '<rect x="' + (p - 1.5) + '" y="' + (sy - 20) + '" width="3" height="20" fill="#2B0A0C"/><circle cx="' + p + '" cy="' + (sy - 21) + '" r="3" fill="#2B0A0C"/>';
    return s;
  }
  ART.casitas = function () {
    var P = [{ w: '#C21B2B', d: '#8E1220', r: '#6B0E18' }, { w: '#F0DFC2', d: '#CDB48C', r: '#A63A2B' }, { w: '#1E6B45', d: '#14492F', r: '#7A1B20' }, { w: '#D9486A', d: '#A8304F', r: '#4F1226' }, { w: '#7DB88A', d: '#4F8A5F', r: '#8E1220' }];
    var s = SV + 'viewBox="0 0 480 300">', i, x, c, cl = ['l1', 'l2', 'l3'];
    for (i = 0; i < 5; i++) {
      x = i * 96; c = P[i];
      s += '<rect x="' + x + '" y="76" width="96" height="224" fill="' + c.w + '"/><rect x="' + (x + 89) + '" y="76" width="7" height="224" fill="' + c.d + '"/><rect x="' + x + '" y="76" width="96" height="5" fill="' + c.d + '" opacity=".55"/>';
      if (i % 2 === 0) {
        s += '<path d="M' + (x - 4) + ' 78L' + (x + 48) + ' 44L' + (x + 100) + ' 78Z" fill="' + c.r + '"/><path d="M' + (x + 48) + ' 44L' + (x + 74) + ' 63Q' + (x + 48) + ' 71 ' + (x + 22) + ' 63Z" fill="#F4F8F6"/>';
      } else {
        s += '<rect x="' + (x - 3) + '" y="68" width="102" height="10" rx="2" fill="' + c.r + '"/><rect x="' + (x - 3) + '" y="61" width="102" height="9" rx="4.5" fill="#F4F8F6"/>';
        [16, 44, 72].forEach(function (o) { s += '<rect x="' + (x + o) + '" y="52" width="7" height="9" fill="#D9B27C"/><circle cx="' + (x + o + 3.5) + '" cy="55" r="9" fill="url(#glow)"/>'; });
      }
    }
    /* upper windows */
    [[8, 0], [104, 1], [150, 1], [206, 2], [250, 2], [302, 3], [346, 3], [392, 4]].forEach(function (w, k) {
      var ci = w[1]; s += win(w[0], 90, 20, 20, P[ci], cl[k % 3]);
    });
    /* balconies */
    s += balcony(50, true, 128, P[0]) + balcony(430, true, 128, P[4]) + balcony(120, true, 186, P[1]) + balcony(360, false, 186, P[3]);
    /* ground floor */
    [[14, 0], [58, 0], [110, 1], [154, 1], [306, 3], [350, 3], [398, 4], [442, 4]].forEach(function (w, k) { s += win(w[0], 238, 22, 26, P[w[1]], cl[(k + 1) % 3]); });
    s += win(202, 238, 20, 24, P[2], 'l3') + win(266, 238, 20, 24, P[2], 'l1');
    s += '<path d="M232 300V256Q232 244 244 244Q256 244 256 256V300Z" fill="#3b2418"/><rect x="238" y="254" width="12" height="9" rx="2" fill="#FFE3A1" class="lit"/>';
    /* ropes */
    var A0 = { x: 50, y: 110 }, A1 = { x: 430, y: 110 }, AC = { x: 240, y: 150 };
    var B0 = { x: 120, y: 168 }, B1 = { x: 360, y: 168 }, BC = { x: 240, y: 204 };
    s += '<path d="M50 110Q240 150 430 110" fill="none" stroke="#2B0A0C" stroke-width="1.6"/><path d="M120 168Q240 204 360 168" fill="none" stroke="#2B0A0C" stroke-width="1.6"/>';
    s += '</svg>';
    /* flags */
    var flags = NB.flags || [], fh = '<div class="flags">', pts = [], t;
    [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (t) { pts.push(qp(A0, AC, A1, t)); });
    [0.125, 0.375, 0.625, 0.875].forEach(function (t) { pts.push(qp(B0, BC, B1, t)); });
    flags.forEach(function (fl, k) {
      var p = pts[k]; if (!p) return;
      fh += '<div class="flag" style="left:' + f(p.x / 480 * 100) + '%;top:' + f(p.y / 300 * 100) + '%;--d:-' + f((k * 0.37) % 3.4) + 's" data-name="' + fl.name + '"><img src="../../../assets/flags/' + fl.code + '.' + fl.ext + '" alt="' + fl.name + ' flag" width="60" height="40" loading="eager" decoding="async"></div>';
    });
    t = 0;
    return s + fh + '</div>';
  };

  /* --- dancers --- */
  var SK = ['#E8B58D', '#B87A52', '#8A5436', '#F2C9A5'];
  function woman(c) {
    return '<g class="skirt"><path d="M-6 -54L6 -54L30 -4Q0 8 -30 -4Z" fill="' + c.dr + '"/><path d="M-6 -54L6 -54L9 -44Q0 -40 -9 -44Z" fill="' + c.d2 + '"/><path d="M-4 -30Q0 -26 4 -30M-14 -14Q0 -8 14 -14" stroke="rgba(255,255,255,.28)" stroke-width="1.4" fill="none"/></g>' +
      '<ellipse cx="-6" cy="1" rx="4.5" ry="2" fill="#2B0A0C"/><ellipse cx="7" cy="1" rx="4.5" ry="2" fill="#2B0A0C"/>' +
      '<rect x="-2" y="-57" width="4" height="5" fill="' + c.sk + '"/>' +
      '<path d="M-5 -50Q-20 -56 -17 -74" stroke="' + c.sk + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M5 -50Q14 -46 20 -52" stroke="' + c.sk + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="0" cy="-63" r="7" fill="' + c.sk + '"/><path d="M-8 -61Q-9 -74 0 -74Q9 -74 8 -61Q9 -50 3 -48Q5 -58 -1 -64Q-5 -62 -8 -61Z" fill="' + c.hr + '"/>' +
      '<circle cx="7" cy="-72" r="3" fill="#C21B2B"/>';
  }
  function man(c) {
    return '<path d="M-8 -46h16l3 46h-7.5l-3.5 -30l-3.5 30h-7.5z" fill="' + c.pn + '"/>' +
      '<ellipse cx="-7" cy="1" rx="5" ry="2" fill="#120505"/><ellipse cx="7" cy="1" rx="5" ry="2" fill="#120505"/>' +
      '<path d="M-9 -68h18l2 24h-22z" fill="' + c.sh + '"/><path d="M0 -68V-44" stroke="rgba(0,0,0,.2)" stroke-width="1.2"/>' +
      '<path d="M-8 -64Q-18 -58 -20 -52" stroke="' + c.sh + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M8 -64Q20 -70 18 -86" stroke="' + c.sh + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-20" cy="-52" r="2.4" fill="' + c.sk + '"/><circle cx="18" cy="-86" r="2.4" fill="' + c.sk + '"/>' +
      '<rect x="-2" y="-72" width="4" height="5" fill="' + c.sk + '"/><circle cx="0" cy="-77" r="7" fill="' + c.sk + '"/>' +
      '<path d="M-7 -81Q0 -98 12 -83L7 -79Z" fill="#C21B2B"/><rect x="-8" y="-82" width="16" height="4" rx="2" fill="#F4F8F6"/><circle cx="12" cy="-83" r="3" fill="#F4F8F6"/>';
  }
  function couple(wc, mc, d) {
    return '<g class="dn" style="animation-delay:-' + d + 's"><g transform="translate(-11 0)">' + woman(wc) + '</g><g transform="translate(11 0)">' + man(mc) + '</g><path d="M-1 -52L1 -52" stroke="' + wc.sk + '" stroke-width="3.4" stroke-linecap="round"/></g>';
  }
  var WC = [
    { dr: '#C21B2B', d2: '#8E1220', sk: SK[0], hr: '#2B0A0C' }, { dr: '#1E6B45', d2: '#14492F', sk: SK[1], hr: '#1a0a06' },
    { dr: '#F0DFC2', d2: '#CDB48C', sk: SK[2], hr: '#120505' }, { dr: '#D9486A', d2: '#A8304F', sk: SK[3], hr: '#7A3B1E' }];
  var MC = [
    { sh: '#F0DFC2', pn: '#0B2A20', sk: SK[2] }, { sh: '#C21B2B', pn: '#2B0A0C', sk: SK[0] },
    { sh: '#14532D', pn: '#1a0f0c', sk: SK[3] }, { sh: '#F4F8F6', pn: '#5A0209', sk: SK[1] }];
  ART.dancers = function () {
    var s = SV + 'viewBox="0 0 480 130">';
    s += '<g transform="translate(78 126)">' + couple(WC[0], MC[0], 0.2) + '</g>';
    s += '<g transform="translate(168 126)"><g class="dn" style="animation-delay:-.6s">' + woman(WC[1]) + '</g></g>';
    s += '<g transform="translate(246 126)">' + couple(WC[2], MC[1], 0.5) + '</g>';
    s += '<g transform="translate(332 126)"><g class="dn" style="animation-delay:-.9s"><g transform="scale(-1 1)">' + man(MC[2]) + '</g></g></g>';
    s += '<g transform="translate(404 126)">' + couple(WC[3], MC[3], 0.8) + '</g>';
    return s + '</svg>';
  };
  ART.dancemini = function () {
    return SV + 'viewBox="0 0 120 110"><g transform="translate(60 104) scale(1.05)">' + couple(WC[0], MC[2], 0.3) + '</g></svg>';
  };

  /* --- the bar interior --- */
  function star(cx, cy, R) {
    var p = [], k, a, rr;
    for (k = 0; k < 10; k++) { a = -Math.PI / 2 + k * Math.PI / 5; rr = k % 2 ? R * 0.45 : R; p.push(f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr)); }
    return '<polygon points="' + p.join(' ') + '"/>';
  }
  ART.garland = function () {
    var r = rng(5), s = SV + 'viewBox="0 0 960 170">', cols = ['#C21B2B', '#1E6B45', '#F0DFC2', '#D9486A'], i, x, y, d, c, pts = '';
    function Y1(xx) { return 8 + 24 * Math.sin(Math.PI * ((xx + 40) % 320) / 320); }
    function Y2(xx) { return 40 + 18 * Math.sin(Math.PI * ((xx + 200) % 240) / 240); }
    for (x = -10; x <= 970; x += 16) pts += (x === -10 ? 'M' : 'L') + x + ' ' + f(Y1(x));
    s += '<path d="' + pts + '" fill="none" stroke="#1a0508" stroke-width="2"/>';
    pts = '';
    for (x = -10; x <= 970; x += 16) pts += (x === -10 ? 'M' : 'L') + x + ' ' + f(Y2(x));
    s += '<path d="' + pts + '" fill="none" stroke="#1a0508" stroke-width="1.4"/><g fill="#F5E0C3">';
    for (x = 20; x < 960; x += 52) s += star(x, Y2(x) + 10, 7);
    s += '</g>';
    for (i = 0; i < 14; i++) {
      x = 30 + i * 68; y = Y1(x); d = 14 + ((r() * 42) | 0); c = cols[i % 4];
      s += '<g transform="translate(' + x + ' ' + f(y) + ')"><g class="swing" style="animation-delay:-' + f(r() * 4) + 's"><path d="M0 0V' + d + '" stroke="#1a0508" stroke-width="1.4"/>' +
        '<g transform="translate(0 ' + (d + 18) + ')"><circle r="38" fill="url(#glow)"/><rect x="-6" y="-23" width="12" height="5" rx="1" fill="#2B0A0C"/><ellipse rx="13" ry="17" fill="' + c + '"/>' +
        '<path d="M0 -17Q-8 0 0 17M0 -17Q8 0 0 17" stroke="rgba(0,0,0,.28)" stroke-width="1.2" fill="none"/><ellipse cx="-5" cy="-4" rx="2.6" ry="7" fill="#fff" opacity=".24"/>' +
        '<rect x="-5" y="16" width="10" height="4" fill="#2B0A0C"/><path d="M0 20V27" stroke="#2B0A0C" stroke-width="1.4"/></g></g></g>';
    }
    return s + '</svg>';
  };
  ART.shelf = function () {
    var r = rng(21), s = SV + 'viewBox="0 0 960 120">', cols = ['#1E6B45', '#C21B2B', '#F0DFC2', '#0F3D2E', '#8E1220', '#7DB88A', '#D9486A'];
    [[46, 0], [106, 1]].forEach(function (row) {
      var base = row[0], x, c, h, w, cx;
      s += '<rect x="-10" y="' + base + '" width="980" height="8" fill="#3A1A12"/><rect x="-10" y="' + base + '" width="980" height="2" fill="#6B3A2A"/>';
      for (x = 8 + row[1] * 14; x < 960; x += 26 + ((r() * 10) | 0)) {
        c = cols[(r() * cols.length) | 0]; h = 26 + ((r() * 20) | 0); w = 12 + ((r() * 6) | 0); cx = x + w / 2;
        if (r() < 0.6) {
          s += '<rect x="' + x + '" y="' + f(base - h * 0.62) + '" width="' + w + '" height="' + f(h * 0.62) + '" rx="3" fill="' + c + '"/><rect x="' + f(cx - 2.5) + '" y="' + f(base - h) + '" width="5" height="' + f(h * 0.4) + '" fill="' + c + '"/><rect x="' + f(cx - 3) + '" y="' + f(base - h - 3) + '" width="6" height="4" rx="1" fill="#2B0A0C"/>';
        } else {
          s += '<circle cx="' + cx + '" cy="' + f(base - w * 0.62) + '" r="' + f(w * 0.62) + '" fill="' + c + '"/><rect x="' + f(cx - 2.5) + '" y="' + f(base - w * 1.2 - 12) + '" width="5" height="14" fill="' + c + '"/><rect x="' + f(cx - 3) + '" y="' + f(base - w * 1.2 - 15) + '" width="6" height="4" rx="1" fill="#2B0A0C"/>';
        }
        s += '<rect x="' + (x + 2) + '" y="' + f(base - h * 0.34) + '" width="' + (w - 4) + '" height="7" fill="#F5E0C3" opacity=".85"/><rect x="' + f(x + 2.5) + '" y="' + f(base - h * 0.58) + '" width="2" height="' + f(h * 0.34) + '" fill="#fff" opacity=".2"/>';
      }
    });
    return s + '</svg>';
  };
  function coupe(x, y, col) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-13 -34H13Q12 -18 0 -16Q-12 -18 -13 -34Z" fill="#F4F8F6" opacity=".9"/><path d="M-11 -29H11Q10 -19 0 -17Q-10 -19 -11 -29Z" fill="' + col + '"/>' +
      '<rect x="-1.2" y="-16" width="2.4" height="14" fill="#F4F8F6" opacity=".9"/><ellipse cx="0" cy="-2" rx="8" ry="2.2" fill="#F4F8F6" opacity=".9"/><circle cx="9" cy="-35" r="3.4" fill="#C21B2B"/><path d="M9 -38Q12 -42 15 -41" stroke="#1E6B45" stroke-width="1.6" fill="none"/></g>';
  }
  function poinsettia(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0Q-18 -2 -22 -14Q-6 -12 0 0Z M0 0Q18 -2 22 -14Q6 -12 0 0Z" fill="#14532D"/><g transform="translate(0 -20)">', k;
    for (k = 0; k < 6; k++) s += '<ellipse cx="0" cy="-10" rx="5.5" ry="11" fill="#C21B2B" transform="rotate(' + (k * 60) + ')"/><ellipse cx="0" cy="-9" rx="2.6" ry="7" fill="#E0364A" transform="rotate(' + (k * 60) + ')"/>';
    return s + '<circle r="3.6" fill="#F5E0C3"/></g></g>';
  }
  ART.bar = function () {
    var s = SV + 'viewBox="0 0 960 160"><rect x="-10" y="92" width="980" height="80" fill="#3A0104"/>', x, i;
    for (x = -6, i = 0; x < 970; x += 60, i++) s += '<rect x="' + x + '" y="102" width="52" height="56" rx="3" fill="' + (i % 2 ? '#14532D' : '#7A1B20') + '"/><rect x="' + (x + 5) + '" y="107" width="42" height="46" rx="2" fill="none" stroke="#F5E0C3" stroke-opacity=".3" stroke-width="1.4"/>';
    s += '<rect x="-10" y="76" width="980" height="16" fill="#F0DFC2"/><rect x="-10" y="88" width="980" height="4" fill="#CDB48C"/><rect x="-10" y="76" width="980" height="2" fill="#fff" opacity=".6"/>';
    var items = [[60, 'p'], [130, '#C21B2B'], [200, 't'], [260, '#7DB88A'], [330, '#E0566A'], [380, 'p'], [450, 't'], [520, '#C21B2B'], [590, '#7DB88A'], [650, 'p'], [720, '#E0566A'], [790, 't'], [860, '#C21B2B'], [920, 'p']];
    items.forEach(function (it) {
      if (it[1] === 'p') s += poinsettia(it[0], 76);
      else if (it[1] === 't') s += '<use href="#pine" x="' + (it[0] - 22) + '" y="8" width="44" height="88"/>'.replace('y="8"', 'y="-12"');
      else s += coupe(it[0], 76, it[1]);
    });
    return s + '</svg>';
  };

  /* --- the street corner --- */
  ART.brownstones = function () {
    var r = rng(33), cols = ['#5A0209', '#0F3D2E', '#4A0A12', '#14532D', '#3A0104', '#1B4D3A'], s = SV + 'viewBox="0 0 960 230">', i, x, h, y, c, row, col;
    for (i = 0; i < 13; i++) {
      x = i * 76 - 6; h = 150 + ((r() * 60) | 0); y = 230 - h; c = cols[i % cols.length];
      s += '<rect x="' + x + '" y="' + y + '" width="76" height="' + h + '" fill="' + c + '" stroke="rgba(255,255,255,.1)"/>' +
        '<rect x="' + (x - 3) + '" y="' + y + '" width="82" height="10" fill="#000" opacity=".28"/><rect x="' + (x - 3) + '" y="' + (y - 6) + '" width="82" height="9" rx="4.5" fill="#F4F8F6"/>';
      for (row = 0; row < 3; row++) for (col = 0; col < 2; col++) {
        var wy = y + 24 + row * 42; if (wy > 230 - 80) continue;
        var lit = r() > 0.35, wx = x + 12 + col * 34;
        s += '<rect x="' + wx + '" y="' + wy + '" width="18" height="26" rx="2" fill="' + (lit ? '#FFE3A1' : '#07120E') + '" ' + (lit ? 'class="lit l' + (1 + ((r() * 3) | 0)) + '"' : '') + '/>' +
          '<path d="M' + (wx + 9) + ' ' + wy + 'V' + (wy + 26) + 'M' + wx + ' ' + (wy + 13) + 'H' + (wx + 18) + '" stroke="' + c + '" stroke-width="1.4"/>';
      }
      s += '<rect x="' + (x + 22) + '" y="222" width="32" height="8" fill="#E6E9E4"/><rect x="' + (x + 30) + '" y="186" width="16" height="38" rx="7" fill="#1a0508"/><rect x="' + (x + 34) + '" y="194" width="8" height="10" rx="3" fill="#FFE3A1" class="lit"/>';
    }
    return s + '</svg>';
  };
  ART.lamps = function () {
    var s = SV + 'viewBox="0 0 960 300">';
    [320, 880].forEach(function (x) {
      s += '<circle class="lampglow" cx="' + (x + 26) + '" cy="46" r="92" fill="url(#glow)"/><rect x="' + (x - 3) + '" y="60" width="6" height="240" fill="#0B1F18"/><rect x="' + (x - 9) + '" y="268" width="18" height="32" rx="3" fill="#0B1F18"/><rect x="' + (x - 6) + '" y="86" width="12" height="5" fill="#0B1F18"/>' +
        '<path d="M' + x + ' 64Q' + x + ' 34 ' + (x + 26) + ' 34" stroke="#0B1F18" stroke-width="4" fill="none"/>' +
        '<path d="M' + (x + 14) + ' 36H' + (x + 38) + 'L' + (x + 34) + ' 64H' + (x + 18) + 'Z" fill="#FFE9B8"/><path d="M' + (x + 10) + ' 36L' + (x + 26) + ' 20L' + (x + 42) + ' 36Z" fill="#0B1F18"/><path d="M' + (x + 26) + ' 20L' + (x + 34) + ' 30Q' + (x + 26) + ' 34 ' + (x + 18) + ' 30Z" fill="#F4F8F6"/>';
    });
    return s + '</svg>';
  };
  ART.bulbs = function () {
    var r = rng(3), s = SV + 'viewBox="0 0 960 110">', cols = ['#C21B2B', '#1E6B45', '#F5E0C3'], k, x, pts, y, n;
    [4, 44].forEach(function (y0, kk) {
      function Y(xx) { return y0 + 24 * Math.sin(Math.PI * ((xx + kk * 90) % 320) / 320); }
      pts = '';
      for (x = -10; x <= 970; x += 16) pts += (x === -10 ? 'M' : 'L') + x + ' ' + f(Y(x));
      s += '<path d="' + pts + '" fill="none" stroke="#0B1F18" stroke-width="1.6"/>';
      for (x = 8, n = 0; x < 960; x += 34, n++) { y = Y(x); k = cols[n % 3]; s += '<circle class="tw' + (1 + n % 3) + '" cx="' + x + '" cy="' + f(y + 6) + '" r="11" fill="' + k + '" opacity=".28"/><circle cx="' + x + '" cy="' + f(y + 5) + '" r="3.6" fill="' + k + '"/>'; }
    });
    return s + '</svg>';
  };

  /* ================= mounting ================= */
  var body = doc.body;
  var defsWrap = doc.createElement('div'); defsWrap.innerHTML = DEFS; body.insertBefore(defsWrap.firstChild, body.firstChild);

  $$('.scene').forEach(function (sc) {
    $$('[data-art]', sc).forEach(function (el, idx) {
      var fn = ART[el.getAttribute('data-art')]; if (!fn) return;
      el.style.setProperty('--k', idx);
      el.innerHTML = '<div class="pop">' + fn() + '</div>';
    });
  });
  $$('[data-art]').forEach(function (el) {
    if (el.firstChild) return;
    var fn = ART[el.getAttribute('data-art')]; if (!fn) return;
    el.innerHTML = '<div class="pop">' + fn() + '</div>';
  });

  /* ================= parallax engine ================= */
  var scenes = $$('.flapwrap').map(function (w) {
    var sc = $('.scene', w); if (!sc) return null;
    var layers = $$('.layer', sc).map(function (l) { return { el: l, z: parseFloat(l.getAttribute('data-z')), v: '' }; }).filter(function (l) { return !isNaN(l.z); });
    return { wrap: w, scene: sc, layers: layers, vis: false };
  }).filter(Boolean);
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function frame() {
    raf = 0;
    if (doc.hidden) return;
    cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
    var vh = window.innerHeight, any = false;
    scenes.forEach(function (s) {
      if (!s.vis) return;
      any = true;
      var b = s.wrap.getBoundingClientRect(), off = b.top + b.height / 2 - vh / 2;
      s.layers.forEach(function (L) {
        var dy = -off * 0.32 * (0.5 - L.z), dx;
        if (dy > 80) dy = 80; if (dy < -80) dy = -80;
        dx = cx * (L.z + 0.2) * 16; dy += cy * (L.z + 0.2) * 8;
        var v = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
        if (v !== L.v) { L.el.style.transform = v; L.v = v; }
      });
    });
    if (any) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !RM) raf = requestAnimationFrame(frame); }
  if (!RM && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { scenes.forEach(function (s) { if (s.wrap === e.target) s.vis = e.isIntersecting; }); });
      kick();
    }, { rootMargin: '120px 0px' });
    scenes.forEach(function (s) { vio.observe(s.wrap); });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    if (window.matchMedia && window.matchMedia('(hover:hover)').matches) {
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; kick();
      }, { passive: true });
    }
    /* device tilt */
    var base = null;
    var onTilt = function (e) {
      if (e.gamma == null || e.beta == null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      tx = Math.max(-1, Math.min(1, (e.gamma - base.g) / 18));
      ty = Math.max(-1, Math.min(1, (e.beta - base.b) / 18));
      kick();
    };
    var tiltBtn = $('#tilt');
    if (window.DeviceOrientationEvent && window.matchMedia('(pointer:coarse)').matches) {
      if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
        if (tiltBtn) {
          tiltBtn.hidden = false;
          tiltBtn.addEventListener('click', function () {
            window.DeviceOrientationEvent.requestPermission().then(function (r) {
              if (r === 'granted') { window.addEventListener('deviceorientation', onTilt); tiltBtn.hidden = true; }
            }).catch(function () { tiltBtn.hidden = true; });
          });
        }
      } else { window.addEventListener('deviceorientation', onTilt); }
    }
  }
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
    if (!doc.hidden) kick();
  });

  /* ================= reveals + flaps ================= */
  var rio;
  function show(el) { el.classList.add('in'); }
  if ('IntersectionObserver' in window) {
    rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); rio.unobserve(e.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal,.fold,.flapwrap').forEach(function (el) { rio.observe(el); });
    $$('.flapwrap.hero-flap').forEach(function (el) { setTimeout(function () { show(el); }, 60); });
  } else { $$('.reveal,.fold,.flapwrap').forEach(show); }
  window.clearTimeout(window.__nbFS);

  /* ================= nav ================= */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) { if (!menu.contains(e.target) && !burger.contains(e.target)) setMenu(false); });
  }

  /* ================= countdown / status ================= */
  var NY = 'America/New_York';
  var openAt = new Date(NB.openingDate || 0), closeAt = new Date(NB.closingDate || 0);
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(openAt);
    } catch (e) { return ''; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var cdBox = $('[data-cd]'), cdState = $('[data-cd-state]'), openLine = $('[data-open-line]');
  var last = {};
  function tickCD() {
    var now = new Date(), diff = openAt - now;
    var phase = diff > 0 ? 'before' : (now < closeAt ? 'open' : 'after');
    if (cdBox) cdBox.hidden = phase !== 'before';
    if (phase === 'before') {
      var t = Math.floor(diff / 1000), v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      if (cdBox) Object.keys(v).forEach(function (k) {
        var el = $('[data-u="' + k + '"]', cdBox); if (!el) return;
        var txt = pad(v[k]);
        if (last[k] !== txt) { el.textContent = txt; last[k] = txt; if (!RM) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } }
      });
      if (cdState) { cdState.classList.remove('big'); cdState.textContent = 'Opens ' + fmtOpen() + ' (New York time)'; }
      if (openLine) openLine.textContent = 'Opening night • ' + fmtOpen();
    } else if (phase === 'open') {
      if (cdState) { cdState.classList.add('big'); cdState.textContent = 'Now Open'; }
      if (openLine) openLine.textContent = 'Now Open';
    } else {
      if (cdState) { cdState.classList.add('big'); cdState.textContent = 'See you next Navidad'; }
      if (openLine) openLine.textContent = 'See you next Navidad';
    }
  }
  if (cdBox || openLine) { tickCD(); setInterval(function () { if (!doc.hidden) tickCD(); }, 1000); }

  /* ================= splash enter ================= */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (RM || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      var sc = $('.scene');
      if (!sc) return;
      e.preventDefault();
      sc.classList.add('closing');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 330);
    });
    window.addEventListener('pageshow', function () { var sc = $('.scene'); if (sc) sc.classList.remove('closing'); });
  }

  /* ================= flags ================= */
  var flagcap = $('#flagcap'), capT = 0;
  $$('.flag').forEach(function (fl) {
    fl.addEventListener('pointerdown', function () {
      fl.classList.remove('wave'); void fl.offsetWidth; fl.classList.add('wave');
      setTimeout(function () { fl.classList.remove('wave'); }, 1000);
      if (flagcap) {
        flagcap.textContent = fl.getAttribute('data-name') || '';
        flagcap.classList.add('show');
        clearTimeout(capT); capT = setTimeout(function () { flagcap.classList.remove('show'); }, 1800);
      }
    });
  });

  /* ================= reserve buttons ================= */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  });
  var MSG = {
    table: 'Reservations open soon. Check back to book your table.',
    pack: 'The Holiday Package opens soon. Check back to be first in line.',
    large: 'Large party inquiries open soon. Check back, we will have a way to reach us.',
    priv: 'Private party inquiries open soon. Check back, we will have a way to reach us.'
  };
  function soon(btn, key) {
    var card = btn.closest('.tix'), box = card ? $('.soon', card) : null;
    if (!box) return;
    box.textContent = MSG[key]; box.hidden = false;
  }
  $$('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if (act === 'table' || act === 'pack') {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        soon(btn, act);
      } else {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
        var target = $('#tix-large');
        if (act === 'priv' && target) {
          target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
          target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse');
          var lb = $('[data-act="large"]', target); if (lb) soon(lb, 'priv');
        } else soon(btn, 'large');
      }
    });
  });

  /* ================= hours ================= */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: NY }).format(new Date()); } catch (e) { }
    hl.innerHTML = NB.hours.map(function (h) {
      return '<div class="hrow' + (h.day === today ? ' today' : '') + '"><span class="day">' + h.day + '</span><span class="dots"></span><span class="time">' + h.time + '</span></div>';
    }).join('');
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ================= location ================= */
  var ven = $('[data-venue]'); if (ven) ven.textContent = NB.venue || 'our casita';
  var ar = $('[data-area]'); if (ar) ar.textContent = NB.area || 'New York City';
  var ad = $('[data-address]'); if (ad) ad.textContent = NB.address || 'Address coming soon';
  var mb = $('[data-mapbtns]');
  if (mb) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      mb.innerHTML = '<a class="btn cream" target="_blank" rel="noopener" href="https://maps.apple.com/?q=' + q + '">Apple Maps</a><a class="btn green" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">Google Maps</a>';
    } else mb.hidden = true;
  }
  var ig = $('[data-ig]'); if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } }
  var map = $('[data-map]');
  if (map) {
    var m = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#EFE2C6"/>' +
      '<path d="M-10 420C150 380 260 470 420 430S700 340 910 400V620H-10Z" fill="#BFD6CC"/>' +
      '<rect x="560" y="60" width="240" height="150" rx="10" fill="#A9CDB0"/>';
    var gx;
    for (gx = 40; gx < 900; gx += 90) m += '<rect x="' + gx + '" y="-10" width="16" height="620" fill="#FBF3E0"/>';
    for (gx = 50; gx < 600; gx += 80) m += '<rect x="-10" y="' + gx + '" width="920" height="12" fill="#FBF3E0"/>';
    m += '<path d="M-10 580L910 40" stroke="#E6D3AC" stroke-width="26" fill="none"/>' +
      '<path d="M130 560V290H520V190H520" stroke="#C21B2B" stroke-width="7" stroke-dasharray="14 10" fill="none" stroke-linecap="round"/>' +
      '<g fill="#14532D" opacity=".85"><circle cx="190" cy="120" r="12"/><circle cx="330" cy="236" r="12"/><circle cx="700" cy="330" r="12"/><circle cx="780" cy="520" r="12"/></g></svg>';
    var uri = "url('data:image/svg+xml;utf8," + encodeURIComponent(m).replace(/'/g, '%27') + "')";
    var ph = '';
    [0, 50, 100].forEach(function (p) { ph += '<div class="mp" style="background-image:' + uri + ';background-size:300% 100%;background-position:' + p + '% 0"></div>'; });
    map.insertAdjacentHTML('afterbegin', ph);
  }
})();
