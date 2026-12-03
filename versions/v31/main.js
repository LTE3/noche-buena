/* Noche Buena v31: sunset scene, palms with lights, countdown, flags, reserve states. */
(function () {
  'use strict';
  var body = document.body;
  var root = body.getAttribute('data-root') || '../../';
  var page = body.getAttribute('data-page') || 'home';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function f(n) { return Math.round(n * 10) / 10; }
  function xy(a) { return f(a[0]) + ' ' + f(a[1]); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- art ---------- */
  function sunSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><defs>' +
      '<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fff4ee"/><stop offset="1" stop-color="#ffd0e4"/></linearGradient>' +
      '<mask id="sm"><rect width="200" height="200" fill="#fff"/>' +
      '<rect y="104" width="200" height="3" fill="#000"/><rect y="121" width="200" height="5" fill="#000"/>' +
      '<rect y="140" width="200" height="7" fill="#000"/><rect y="158" width="200" height="9" fill="#000"/>' +
      '<rect y="175" width="200" height="11" fill="#000"/></mask></defs>' +
      '<circle cx="100" cy="100" r="100" fill="url(#sg)" mask="url(#sm)"/></svg>';
  }

  function starsSVG() {
    var r = mulberry(11), s = '', i, tw;
    for (i = 0; i < 80; i++) {
      tw = r() < 0.18 ? ' class="tw2" style="animation-delay:-' + f(r() * 4) + 's"' : '';
      s += '<circle cx="' + f(r() * 1000) + '" cy="' + f(r() * 420) + '" r="' + f(0.7 + r() * 1.1) + '" fill="#fff"' + tw + '/>';
    }
    return '<svg class="stars" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + s + '</svg>';
  }

  function skylineInner(r) {
    var out = '', wins = '', x = 0, w, h, y, cx, c, top;
    while (x < 1000) {
      if (x >= 556 && x < 644) { x = 644; continue; }
      w = 14 + r() * 30; h = 16 + r() * 62; top = 140 - h;
      out += '<rect x="' + f(x) + '" y="' + f(top) + '" width="' + f(w + 0.6) + '" height="' + f(h) + '"/>';
      if (r() < 0.22) { out += '<rect x="' + f(x + w / 2 - 1) + '" y="' + f(top - 10) + '" width="2" height="10"/>'; }
      if (w > 18) {
        for (y = top + 6; y < 134; y += 9) {
          for (cx = x + 4; cx + 3 < x + w - 2; cx += 8) {
            if (r() < 0.2) {
              c = r() < 0.6 ? '#ff9a3c' : '#ff5fa8';
              wins += '<rect' + (r() < 0.07 ? ' class="tw2"' : '') + ' x="' + f(cx) + '" y="' + f(y) + '" width="3" height="3.4" fill="' + c + '" opacity=".85"/>';
            }
          }
        }
      }
      x += w + 1 + r() * 3;
    }
    out += '<rect x="566" y="54" width="68" height="86"/><rect x="580" y="32" width="40" height="30"/><rect x="591" y="16" width="18" height="22"/><rect x="599" y="0" width="2" height="18"/>';
    wins += '<rect x="574" y="70" width="3" height="3.4" fill="#ff9a3c"/><rect x="590" y="82" width="3" height="3.4" fill="#ff5fa8"/><rect x="606" y="70" width="3" height="3.4" fill="#ff9a3c"/><rect x="620" y="96" width="3" height="3.4" fill="#ff9a3c"/><rect x="596" y="44" width="3" height="3.4" fill="#ff5fa8"/>';
    return '<g fill="#08021a">' + out + '</g><g>' + wins + '</g>';
  }

  function floorSVG() {
    var s = '', i, k, X, y, bars = [4, 14, 28, 46, 70, 100, 136, 178], hs = [3, 4, 5, 6, 8, 10, 13, 16], w;
    s += '<defs><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#ff4fa0" stop-opacity=".7"/></linearGradient></defs>';
    s += '<g stroke="#ff4fa0" stroke-opacity=".5" stroke-width="1.2" fill="none">';
    for (i = -16; i <= 16; i++) {
      X = 500 + i * 110;
      s += '<line x1="500" y1="0" x2="' + X + '" y2="200" vector-effect="non-scaling-stroke"/>';
    }
    for (k = 1; k <= 9; k++) {
      y = 200 * Math.pow(k / 9, 2.1);
      s += '<line x1="-200" y1="' + f(y) + '" x2="1200" y2="' + f(y) + '" vector-effect="non-scaling-stroke"/>';
    }
    s += '</g><g class="refl">';
    for (i = 0; i < bars.length; i++) {
      w = 110 + bars[i] * 2.6;
      s += '<rect class="bar" style="animation-delay:-' + f(i * 0.55) + 's" x="' + f(500 - w / 2) + '" y="' + bars[i] + '" width="' + f(w) + '" height="' + hs[i] + '" fill="url(#rf)"/>';
    }
    s += '</g>';
    return '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>';
  }

  function palmSVG(seed) {
    var r = mulberry(seed * 31 + 5);
    var P0 = [172, 600], P1 = [92, 390], P2 = [150, 172];
    function pt(t) { var u = 1 - t; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; }
    function nr(t) {
      var u = 1 - t, dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), l = Math.sqrt(dx * dx + dy * dy) || 1;
      return [-dy / l, dx / l];
    }
    function hw(t) { return 15 - 8 * t; }
    var i, t, p, n, w, Ls = [], Rs = [], d, ringD = '', o = '';
    for (i = 0; i <= 24; i++) {
      t = i / 24; p = pt(t); n = nr(t); w = hw(t);
      Ls.push([p[0] + n[0] * w, p[1] + n[1] * w]);
      Rs.push([p[0] - n[0] * w, p[1] - n[1] * w]);
    }
    d = 'M' + Ls.map(xy).join('L') + 'L' + Rs.slice().reverse().map(xy).join('L') + 'Z';
    for (i = 1; i < 23; i++) {
      t = i / 23; p = pt(t); n = nr(t); w = hw(t);
      ringD += 'M' + xy([p[0] + n[0] * w, p[1] + n[1] * w]) + 'L' + xy([p[0] - n[0] * w, p[1] - n[1] * w + 3]);
    }
    o += '<path d="' + d + '" fill="#05010c"/>';
    o += '<path d="' + ringD + '" stroke="#ff4fa0" stroke-opacity=".16" stroke-width="1.3" fill="none"/>';
    o += '<path d="M' + Ls.map(xy).join('L') + '" stroke="#ff4fa0" stroke-opacity=".32" stroke-width="1.4" fill="none"/>';

    var N = 32, cols = ['#ff4fa0', '#ff9a3c', '#ffffff', '#c58bff'], lights = '', str = [], x, y, c, off;
    for (i = 0; i < N; i++) {
      t = 0.06 + i * (0.86 / (N - 1)); p = pt(t); n = nr(t); w = hw(t) * 1.05;
      off = Math.sin(i * 1.15) * w;
      x = p[0] + n[0] * off; y = p[1] + n[1] * off;
      str.push(f(x) + ' ' + f(y));
      c = cols[i % 4];
      lights += '<g class="lt" style="animation-delay:' + f(i * 0.09) + 's"><circle cx="' + f(x) + '" cy="' + f(y) + '" r="8" fill="' + c + '" opacity=".25"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="3.2" fill="' + c + '"/></g>';
    }
    o += '<path d="M' + str.join('L') + '" stroke="#ff4fa0" stroke-opacity=".55" stroke-width=".9" fill="none"/>' + lights;

    var fr = [[-76, 0, 118], [-48, 0, 140], [-20, 0, 142], [10, 0, 128], [40, 0, 100], [-76, 1, 118], [-48, 1, 140], [-20, 1, 142], [10, 1, 128], [40, 1, 100], [-96, 0, 92]];
    var k, a, fl, L, d2, rach, j, s, bx, by, th, ll, side, ang, tx, ty, bx2, by2, bau, rad, sx, sy, g = '';
    for (k = 0; k < fr.length; k++) {
      a = fr[k][0]; fl = fr[k][1]; L = fr[k][2]; d2 = ''; rach = [];
      for (j = 0; j <= 12; j++) { s = j / 12; rach.push(f(L * s) + ' ' + f(L * (-0.30 * s + 0.55 * s * s))); }
      for (j = 1; j <= 17; j++) {
        s = 0.06 + j * 0.054;
        bx = L * s; by = L * (-0.30 * s + 0.55 * s * s);
        th = Math.atan2(-0.30 + 1.1 * s, 1);
        ll = L * 0.27 * (1 - 0.5 * s) * (0.85 + r() * 0.3);
        bx2 = bx + Math.cos(th) * 3.4; by2 = by + Math.sin(th) * 3.4;
        for (side = 0; side < 2; side++) {
          ang = th + (side ? 1.0 : -0.95);
          tx = bx + Math.cos(ang) * ll * (side ? 1 : 0.8);
          ty = by + Math.sin(ang) * ll * (side ? 1 : 0.8);
          d2 += 'M' + f(bx) + ' ' + f(by) + 'L' + f(tx) + ' ' + f(ty) + 'L' + f(bx2) + ' ' + f(by2) + 'Z';
        }
      }
      bau = '';
      if (k % 2 === 0 && k < 10) {
        s = 0.62; bx = L * s; by = L * (-0.30 * s + 0.55 * s * s);
        rad = a * Math.PI / 180; sx = 16 * Math.sin(rad); sy = 16 * Math.cos(rad);
        c = cols[k % 4];
        bau = '<path d="M' + f(bx) + ' ' + f(by) + 'L' + f(bx + sx) + ' ' + f(by + sy) + '" stroke="#ff9ac8" stroke-opacity=".6" stroke-width=".8"/>' +
          '<circle cx="' + f(bx + sx) + '" cy="' + f(by + sy) + '" r="5" fill="' + c + '"/><circle cx="' + f(bx + sx - 1.6) + '" cy="' + f(by + sy - 1.6) + '" r="1.4" fill="#fff" opacity=".85"/>';
      }
      g += '<g transform="' + (fl ? 'scale(-1 1) ' : '') + 'rotate(' + a + ')"><g class="sw" style="animation-duration:' + f(4 + r() * 2.5) + 's;animation-delay:-' + f(r() * 5) + 's">' +
        '<path d="' + d2 + '" fill="#05010c"/><polyline points="' + rach.join(' ') + '" fill="none" stroke="#05010c" stroke-width="3" stroke-linecap="round"/>' + bau + '</g></g>';
    }
    o += '<g transform="translate(150 172)">' + g +
      '<circle r="10" fill="#05010c"/><circle cx="-7" cy="7" r="5" fill="#1a0a2e"/><circle cx="3" cy="10" r="5" fill="#1a0a2e"/><circle cx="9" cy="5" r="4.5" fill="#1a0a2e"/>' +
      '<path class="twk" transform="translate(4 -110)" d="M0 -13L3 -3L13 0L3 3L0 13L-3 3L-13 0L-3 -3Z" fill="#fff"/></g>';
    return '<svg viewBox="0 0 300 600" aria-hidden="true">' + o + '</svg>';
  }

  function buildScene(el) {
    var r = mulberry(7), h = '';
    h += '<div class="sky s0"></div><div class="sky s1"></div><div class="sky s2"></div>';
    h += starsSVG();
    h += '<div class="halo"></div><div class="sun">' + sunSVG() + '</div>';
    h += '<svg class="skyline" viewBox="0 0 1000 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + skylineInner(r) + '</svg>';
    h += '<div class="floor">' + floorSVG() + '</div>';
    h += '<div class="palm palm-l">' + palmSVG(1) + '</div><div class="palm palm-r">' + palmSVG(2) + '</div>';
    el.innerHTML = h;
  }

  var scene = $('[data-scene]');
  if (scene) { buildScene(scene); }
  $$('[data-skyline]').forEach(function (svg) { svg.innerHTML = skylineInner(mulberry(23)); });

  /* ---------- sun position ---------- */
  var phaseEl = $('[data-phase]');
  var lastPhase = '';
  function setP(p) {
    p = clamp(p, 0, 1);
    if (scene) { scene.style.setProperty('--p', p.toFixed(4)); }
    if (phaseEl) {
      var t = p < 0.18 ? 'Golden hour' : p < 0.42 ? 'Sunset' : p < 0.68 ? 'Dusk' : 'Noche';
      if (t !== lastPhase) { lastPhase = t; phaseEl.textContent = t; }
    }
  }

  if (page === 'home') {
    var ticking = false;
    var onScroll = function () {
      if (ticking) { return; }
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        setP(h > 0 ? (window.pageYOffset || 0) / h : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    setP(0); onScroll();
  } else {
    var target = reduce ? 0.15 : 0.32, t0 = 0, done = false;
    var step = function (now) {
      if (!t0) { t0 = now; }
      var k = Math.min(1, (now - t0) / 6000), e = 1 - Math.pow(1 - k, 3);
      setP(e * target);
      if (k < 1) { window.requestAnimationFrame(step); } else { done = true; }
    };
    if (reduce) { setP(target); } else { setP(0); window.requestAnimationFrame(step); }
    document.addEventListener('visibilitychange', function () { if (document.hidden === false && !done) { t0 = 0; window.requestAnimationFrame(step); } });
  }

  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('paused', document.hidden);
  });

  /* ---------- opening countdown ---------- */
  function nyFmt(d) {
    try {
      var dd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var tt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d).replace(':00', '');
      return dd + ' · ' + tt;
    } catch (e) { return ''; }
  }
  var openMs = Date.parse(NB.openingDate), closeMs = Date.parse(NB.closingDate);
  var cdWrap = $('[data-countdown]'), openLine = $('[data-open-line]'), dateEl = $('[data-opening-date]'), chip = $('[data-open-status]');
  var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setT(el, v) { if (el) { el.textContent = v; } }
  function tick() {
    var now = Date.now();
    if (!isNaN(openMs) && now < openMs) {
      var diff = Math.floor((openMs - now) / 1000);
      setT(cd.d, pad(Math.floor(diff / 86400)));
      setT(cd.h, pad(Math.floor(diff % 86400 / 3600)));
      setT(cd.m, pad(Math.floor(diff % 3600 / 60)));
      setT(cd.s, pad(diff % 60));
      if (cdWrap) { cdWrap.hidden = false; }
      if (openLine) { openLine.hidden = true; }
      var nice = nyFmt(new Date(openMs));
      setT(dateEl, nice);
      setT(chip, nice ? 'Opens ' + nice : 'Opening night soon');
    } else {
      var msg = (!isNaN(closeMs) && now >= closeMs) ? 'See you next Navidad' : 'Now Open';
      if (cdWrap) { cdWrap.hidden = true; }
      if (openLine) { openLine.hidden = false; openLine.textContent = msg; }
      setT(chip, msg);
    }
  }
  if (cdWrap || chip) { tick(); window.setInterval(tick, 1000); }

  /* ---------- flags ---------- */
  var flagList = $('[data-flags]'), flagCap = $('[data-flagcap]');
  if (flagList && NB.flags) {
    var capDefault = flagCap ? flagCap.textContent : '';
    NB.flags.forEach(function (fl, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'flag'; b.setAttribute('aria-label', fl.name);
      b.style.setProperty('--k', i);
      var pole = document.createElement('i'); pole.className = 'pole'; pole.setAttribute('aria-hidden', 'true');
      var img = document.createElement('img');
      img.src = root + 'assets/flags/' + fl.code + '.' + fl.ext;
      img.alt = fl.name; img.width = 120; img.height = 80; img.decoding = 'async';
      b.appendChild(pole); b.appendChild(img); li.appendChild(b); flagList.appendChild(li);
      b.addEventListener('click', function () {
        if (flagCap) { flagCap.textContent = fl.name; }
        b.classList.remove('flutter'); void b.offsetWidth; b.classList.add('flutter');
        window.setTimeout(function () { b.classList.remove('flutter'); }, 900);
      });
    });
    if (flagCap) {
      flagList.addEventListener('mouseleave', function () { flagCap.textContent = capDefault; });
    }
  }

  /* ---------- hours, location, footer ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var isToday = h.day === today;
      li.className = 'hr' + (isToday ? ' today' : '');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      if (isToday) { var tg = document.createElement('em'); tg.className = 'tag'; tg.textContent = 'Today'; d.appendChild(tg); }
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  setT($('[data-closed]'), NB.closedLine || '');
  setT($('[data-venue]'), NB.venue || '');
  setT($('[data-area]'), NB.area || 'New York City');
  setT($('[data-address]'), NB.address || 'Address coming soon');
  var maps = $('[data-maps]'), mapSoon = $('[data-map-soon]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-apple]'), gm = $('[data-google]');
    if (am) { am.href = 'https://maps.apple.com/?q=' + q; }
    if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
    if (mapSoon) { mapSoon.hidden = true; }
  }
  var ig = $('[data-instagram]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn, text) {
    var holder = btn.closest('[data-soon-host]') || btn.parentNode;
    var m = holder ? holder.querySelector('.soon') : null;
    if (m) { m.textContent = text; m.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); }
      else { showSoon(btn, btn.getAttribute('data-reserve') === 'package' ? 'Holiday Package opens soon. We will have details before opening night.' : 'Reservations open soon. Check back before opening night.'); }
    });
  });
  $$('[data-inquire]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); }
      else { showSoon(btn, 'Inquiries open soon. Email details are on the way.'); }
    });
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function closeMenu() {
    if (!burger || !menu) { return; }
    menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { closeMenu(); } });
  }

  /* ---------- reveals ---------- */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && rev.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }
  window.__nbReady = true;
})();
