/* Noche Buena v03: Papel Picado. Vanilla JS, no deps. Works on splash and home. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };

  /* ---------- papel picado banner generator ---------- */
  var COLORS = ['--red', '--gold', '--green'];
  var FW = 48, FH = 64, STEP = 56, SAG = 12;

  function circle(cx, cy, r) {
    return 'M' + f1(cx - r) + ' ' + f1(cy) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z';
  }
  function poly(pts) {
    return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
  }
  function star(cx, cy, R) {
    var pts = [], r = R * 0.28, k, a, rr;
    for (k = 0; k < 8; k++) {
      a = (-90 + k * 45) * Math.PI / 180;
      rr = k % 2 ? r : R;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return poly(pts);
  }
  function poinsettia(cx, cy) {
    var d = '', k, a, p = function (ang, r) { var t = ang * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; };
    for (k = 0; k < 8; k++) {
      a = k * 45;
      d += poly([p(a, 4.5), p(a - 12, 8.5), p(a, 14), p(a + 12, 8.5)]);
    }
    return d + circle(cx, cy, 2.2);
  }
  function bell(cx, cy) {
    var x = cx, y = cy - 3;
    return 'M' + f1(x - 2) + ' ' + f1(y - 10) + 'Q' + f1(x) + ' ' + f1(y - 13) + ' ' + f1(x + 2) + ' ' + f1(y - 10) +
      'C' + f1(x + 7) + ' ' + f1(y - 9) + ' ' + f1(x + 8) + ' ' + f1(y - 3) + ' ' + f1(x + 8) + ' ' + f1(y + 3) +
      'L' + f1(x + 10.5) + ' ' + f1(y + 8) + 'L' + f1(x - 10.5) + ' ' + f1(y + 8) + 'L' + f1(x - 8) + ' ' + f1(y + 3) +
      'C' + f1(x - 8) + ' ' + f1(y - 3) + ' ' + f1(x - 7) + ' ' + f1(y - 9) + ' ' + f1(x - 2) + ' ' + f1(y - 10) + 'Z' +
      circle(x, y + 12, 2);
  }
  function diamond(cx, cy, w, h) {
    return poly([[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]]);
  }
  function motif(i) {
    var cx = FW / 2, cy = 30;
    switch (i % 4) {
      case 0: return star(cx, cy, 14);
      case 1: return poinsettia(cx, cy);
      case 2: return bell(cx, cy);
      default: return diamond(cx, cy, 10, 14) + circle(cx, cy, 3.2);
    }
  }
  function flagPath(i) {
    var d = 'M0 0H' + FW + 'V54L44 60L40 54L36 60L32 54L28 60L24 54L20 60L16 54L12 60L8 54L4 60L0 54Z';
    var x;
    for (x = 8; x <= 40; x += 8) d += circle(x, 12, 1.5);
    d += diamond(8, 49, 2.8, 2.8) + diamond(24, 49, 2.8, 2.8) + diamond(40, 49, 2.8, 2.8);
    return d + motif(i);
  }

  function buildBanner(pp) {
    var w = pp.clientWidth;
    if (!w || pp.__w === w) return;
    pp.__w = w;
    var h = 104;
    var seed = parseInt(pp.getAttribute('data-pp'), 10) || 0;
    var count = Math.ceil(w / STEP);
    var x0 = (w - (count * STEP - (STEP - FW))) / 2;
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMinYMin slice" focusable="false">';
    out += '<path d="M0 6Q' + f1(w / 2) + ' ' + (6 + 2 * SAG) + ' ' + w + ' 6" fill="none" stroke="#EAD3A4" stroke-width="1.6"/>';
    var i, g, t, y, x, col, du, dl, am;
    for (i = 0; i < count; i++) {
      g = i + seed;
      t = (x0 + i * STEP + FW / 2) / w;
      t = Math.min(1, Math.max(0, t));
      y = 5 + SAG * 4 * t * (1 - t);
      x = x0 + i * STEP;
      col = COLORS[g % 3];
      du = 4 + ((g * 37) % 25) / 10;          /* 4.0 to 6.4s */
      dl = -(((i * 0.61) + seed * 0.9) % du);   /* phase offset per banner */
      am = 2 + ((g * 13) % 16) / 10;           /* 2.0 to 3.5deg */
      out += '<g transform="translate(' + f1(x) + ' ' + f1(y) + ')"><g class="drop" style="--dd:' + (i * 55 + seed * 40) + 'ms">' +
        '<g class="fl sway" style="--du:' + f1(du) + 's;--dl:' + f1(dl) + 's;--am:' + f1(am) + 'deg">' +
        '<path fill-rule="evenodd" d="' + flagPath(g) + '" style="fill:var(' + col + ')"/>' +
        '<rect x="0" y="0" width="' + FW + '" height="7" fill="rgba(0,0,0,.2)"/>' +
        '</g></g></g>';
    }
    out += '</svg>';
    pp.innerHTML = out;
    $$('.fl', pp).forEach(function (el) {
      el.addEventListener('pointerenter', function () { flutter(el); });
      el.addEventListener('pointerdown', function () { flutter(el); });
    });
  }

  function flutter(el) {
    if (reduce || el.classList.contains('go')) return;
    el.classList.add('go');
    el.addEventListener('animationend', function done(e) {
      if (e.animationName !== 'flutter') return;
      el.classList.remove('go');
      el.removeEventListener('animationend', done);
    });
  }

  var banners = $$('.pp');
  banners.forEach(buildBanner);

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { banners.forEach(buildBanner); }, 150);
  });

  if ('IntersectionObserver' in window) {
    var ppIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in', 'live'); }
        else { en.target.classList.remove('live'); }
      });
    }, { rootMargin: '80px 0px' });
    banners.forEach(function (b) { ppIO.observe(b); });
  } else {
    banners.forEach(function (b) { b.classList.add('in', 'live'); });
  }

  /* pause every loop while the tab is hidden */
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('tabhide', doc.hidden);
  });

  /* ---------- date state (countdown / now open / closed) ---------- */
  var openAt = Date.parse(NB.openingDate);
  var closeAt = Date.parse(NB.closingDate);
  function phase(now) {
    if (isNaN(openAt) || now < openAt) return 'before';
    if (isNaN(closeAt) || now < closeAt) return 'open';
    return 'after';
  }
  function fmtOpen() {
    if (isNaN(openAt)) return '';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(openAt)) + ' ET';
    } catch (e) { return ''; }
  }
  function fmtShort() {
    if (isNaN(openAt)) return '';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(openAt)).replace(',', '') + ' ET';
    } catch (e) { return ''; }
  }
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var cd = $('#cd');
  var statusT = $('#status-t');

  function tick() {
    var now = Date.now(), ph = phase(now), when = fmtOpen();
    if (cd) {
      var lab = $('#cd-label'), opens = $('#opens'), st = $('#open-state');
      cd.hidden = lab.hidden = ph !== 'before';
      opens.hidden = !(ph === 'before' && when);
      st.hidden = ph === 'before';
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        $$('[data-cd]').forEach(function (b) {
          var k = b.getAttribute('data-cd'), v = k === 'd' ? String(parts.d) : pad(parts[k]);
          if (b.textContent !== v) b.textContent = v;
        });
        opens.innerHTML = 'Doors open <strong>' + when + '</strong>';
      } else {
        st.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad';
      }
    }
    if (statusT) {
      statusT.textContent = ph === 'before' ? (when ? 'Opens ' + fmtShort() : 'Opening Night') : (ph === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    return ph;
  }
  if (cd || statusT) {
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- reserve / inquire wiring ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-book]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var soon = $('.soon', a.closest('.card'));
      if (soon) soon.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
    a.addEventListener('click', function () {
      var card = a.closest('.card'), soon = card && $('.soon', card);
      if (soon) soon.hidden = false;
    });
  });

  /* ---------- facts from config ---------- */
  var hl = $('#hours-list');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (r) {
      var li = doc.createElement('li');
      li.innerHTML = '<span class="d"></span><span class="l"></span><span class="t"></span>';
      $('.d', li).textContent = r.day;
      $('.t', li).textContent = r.time;
      hl.appendChild(li);
    });
  }
  if ($('#closed-line') && NB.closedLine) $('#closed-line').textContent = NB.closedLine;
  if ($('#venue') && NB.venue) $('#venue').textContent = NB.venue;
  if ($('#addr')) $('#addr').textContent = [NB.address, NB.area].filter(Boolean).join(', ');
  if (NB.mapsQuery && $('#maps')) {
    var q = encodeURIComponent(NB.mapsQuery);
    $('#map-apple').href = 'https://maps.apple.com/?q=' + q;
    $('#map-google').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    $('#maps').hidden = false;
    $('#maps-soon').hidden = true;
  }
  if (NB.instagram && $('#ig')) {
    $('#ig').href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    $('#ig').hidden = false;
  }

  /* ---------- the nine flags as bunting ---------- */
  var bunting = $('#bunting');
  if (bunting && NB.flags && NB.flags.length) {
    var flags = NB.flags, n1 = Math.ceil(flags.length / 2), groups = [flags.slice(0, n1), flags.slice(n1)];
    var j = 0;
    groups.forEach(function (grp, gi) {
      var s = doc.createElement('div');
      s.className = 'string';
      s.style.setProperty('--n', grp.length);
      var h = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0"/></svg><ul>';
      grp.forEach(function (f, i) {
        var t = (i + 0.5) / grp.length, k = 4 * t * (1 - t);
        var du = 4.4 + ((j * 29) % 20) / 10, dl = -(j * 0.7 + gi * 0.5);
        h += '<li class="bf" style="--k:' + k.toFixed(3) + ';--j:' + j + '"><div class="drop">' +
          '<div class="pend" style="--du:' + du.toFixed(1) + 's;--dl:' + dl.toFixed(1) + 's;--am:3deg"><span class="pin"></span>' +
          '<img src="../../../assets/flags/' + f.code + '.' + f.ext + '" alt="' + f.name + '" width="150" height="100" loading="eager" decoding="async"></div>' +
          '<span class="nm">' + f.name + '</span></div></li>';
        j++;
      });
      s.innerHTML = h + '</ul>';
      bunting.appendChild(s);
    });
    $$('.pend', bunting).forEach(function (el) {
      el.addEventListener('pointerenter', function () { flutter(el); });
      el.addEventListener('pointerdown', function () { flutter(el); });
    });
  }

  /* ---------- nav / menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rev = $$('.reveal');
  if (rev.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rev.forEach(function (el) { io.observe(el); });
    } else {
      rev.forEach(function (el) { el.classList.add('in'); });
    }
  }

  window.__nbReady = true;
})();
