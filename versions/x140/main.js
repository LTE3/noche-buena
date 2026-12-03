/* Noche Buena x140: gold palms in the wind, a red sky that sets as you scroll. */
(function () {
  'use strict';
  window.__nb = true;
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function f1(n) { return Math.round(n * 10) / 10; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- palms ---------- */
  function frond(cx, cy, deg, L, idx, gid) {
    var a = deg * Math.PI / 180;
    var dx = Math.sin(a), dy = -Math.cos(a);
    var ex = cx + dx * L, ey = cy + dy * L + L * 0.36 * Math.abs(dx) + L * 0.08;
    var mx = cx + dx * L * 0.62, my = cy + dy * L * 0.62 - L * 0.3;
    var spine = 'M' + f1(cx) + ' ' + f1(cy) + 'Q' + f1(mx) + ' ' + f1(my) + ' ' + f1(ex) + ' ' + f1(ey);
    var d = '';
    var steps = 20;
    for (var k = 1; k <= steps; k++) {
      var t = 0.1 + 0.88 * k / steps;
      var u = 1 - t;
      var bx = u * u * cx + 2 * u * t * mx + t * t * ex;
      var by = u * u * cy + 2 * u * t * my + t * t * ey;
      var tx = 2 * u * (mx - cx) + 2 * t * (ex - mx);
      var ty = 2 * u * (my - cy) + 2 * t * (ey - my);
      var tl = Math.sqrt(tx * tx + ty * ty) || 1;
      tx /= tl; ty /= tl;
      var len = L * 0.3 * Math.sin(Math.PI * (0.12 + 0.8 * t));
      for (var s = -1; s <= 1; s += 2) {
        var ph = s * 0.95, c = Math.cos(ph), sn = Math.sin(ph);
        var lx = tx * c - ty * sn;
        var ly = tx * sn + ty * c + 0.35;
        var ll = Math.sqrt(lx * lx + ly * ly) || 1;
        lx /= ll; ly /= ll;
        d += 'M' + f1(bx) + ' ' + f1(by) +
          'Q' + f1(bx + lx * len * 0.5) + ' ' + f1(by + ly * len * 0.5 - len * 0.12) +
          ' ' + f1(bx + lx * len) + ' ' + f1(by + ly * len);
      }
    }
    var wk = (dx >= 0 ? 1 : -1) * (0.55 + 0.15 * (idx % 4));
    var amp = (2 + (idx % 3) * 0.8).toFixed(1);
    var sp = (5 + (idx % 4) * 0.9).toFixed(1);
    return '<g class="fr" style="--i:' + idx + ';--amp:' + amp + ';--sp:' + sp + 's"><g class="wd" style="--wk:' + wk.toFixed(2) + '">' +
      '<path d="' + d + '" fill="none" stroke="url(#gd' + gid + ')" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="' + spine + '" fill="none" stroke="#b4802a" stroke-width="2.8" stroke-linecap="round"/></g></g>';
  }

  function bez(P, t) {
    var u = 1 - t;
    return [
      u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
      u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]
    ];
  }

  function palmSVG(gid, lean) {
    var P = [[151, 520], [146 + lean, 400], [166 + lean, 270], [152, 152]];
    var left = [], right = [], rings = '';
    for (var i = 0; i <= 24; i++) {
      var t = i / 24;
      var p = bez(P, t);
      var hw = 5 + 8 * (1 - t);
      left.push(f1(p[0] - hw) + ' ' + f1(p[1]));
      right.unshift(f1(p[0] + hw) + ' ' + f1(p[1]));
      if (i > 0 && i < 24) {
        rings += 'M' + f1(p[0] - hw) + ' ' + f1(p[1]) + 'Q' + f1(p[0]) + ' ' + f1(p[1] + 5) + ' ' + f1(p[0] + hw) + ' ' + f1(p[1]);
      }
    }
    var trunk = 'M' + left.join('L') + 'L' + right.join('L') + 'Z';
    var angles = [-118, 120, -96, 98, -72, 76, -48, 52, -24, 28, 4];
    var lens = [112, 112, 140, 140, 152, 152, 150, 148, 136, 136, 120];
    var fr = '';
    for (var j = 0; j < angles.length; j++) fr += frond(150, 150, angles[j], lens[j], j, gid);
    return '<svg viewBox="0 0 300 520" focusable="false" aria-hidden="true"><defs>' +
      '<linearGradient id="gd' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="330"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="#f5d27a"/><stop offset=".7" stop-color="#d9a441"/><stop offset="1" stop-color="#a8741f"/></linearGradient>' +
      '<linearGradient id="tg' + gid + '" gradientUnits="userSpaceOnUse" x1="130" y1="0" x2="175" y2="0"><stop offset="0" stop-color="#8a5a14"/><stop offset=".45" stop-color="#f5d27a"/><stop offset=".75" stop-color="#b4802a"/><stop offset="1" stop-color="#7a4d10"/></linearGradient></defs>' +
      '<g class="tree">' +
      '<path d="' + trunk + '" fill="url(#tg' + gid + ')"/>' +
      '<path d="' + rings + '" fill="none" stroke="rgba(70,30,0,.55)" stroke-width="1.4" stroke-linecap="round"/>' +
      fr +
      '<g fill="#a8741f" stroke="#f5d27a" stroke-width="1.2"><circle cx="145" cy="160" r="6.5"/><circle cx="158" cy="162" r="6.5"/><circle cx="151.5" cy="170" r="6.5"/></g>' +
      '</g></svg>';
  }

  function sunSVG() {
    var rays = '';
    for (var i = 0; i < 28; i++) {
      var a0 = (i * 360 / 28 - 3.2) * Math.PI / 180;
      var a1 = (i * 360 / 28 + 3.2) * Math.PI / 180;
      rays += 'M100 100L' + f1(100 + 220 * Math.cos(a0)) + ' ' + f1(100 + 220 * Math.sin(a0)) + ' ' + f1(100 + 220 * Math.cos(a1)) + ' ' + f1(100 + 220 * Math.sin(a1)) + 'Z';
    }
    return '<svg viewBox="0 0 200 200" focusable="false" aria-hidden="true"><defs>' +
      '<linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#f5d27a"/><stop offset="1" stop-color="#d9892f"/></linearGradient>' +
      '<radialGradient id="sh"><stop offset=".5" stop-color="#f5d27a" stop-opacity=".55"/><stop offset="1" stop-color="#f5d27a" stop-opacity="0"/></radialGradient>' +
      '<mask id="sm"><rect width="200" height="200" fill="#fff"/><rect y="118" width="200" height="3" fill="#000"/><rect y="129" width="200" height="4" fill="#000"/><rect y="141" width="200" height="5.5" fill="#000"/><rect y="154" width="200" height="7" fill="#000"/><rect y="168" width="200" height="8" fill="#000"/></mask></defs>' +
      '<g class="glow"><circle cx="100" cy="100" r="140" fill="url(#sh)"/></g>' +
      '<g class="rays"><path d="' + rays + '" fill="rgba(255,226,150,.1)"/></g>' +
      '<circle cx="100" cy="100" r="74" fill="url(#sg)" mask="url(#sm)"/></svg>';
  }

  var sky = $('[data-sky]');
  if (sky) {
    sky.innerHTML = '<div class="sun"><div class="sunin">' + sunSVG() + '</div></div>' +
      '<div class="palm l">' + palmSVG('a', 0) + '</div>' +
      '<div class="palm r">' + palmSVG('b', 10) + '</div>';
  }

  /* ---------- wind: scroll, touch and taps shake the fronds ---------- */
  var wind = 0, target = 0, raf = 0;
  function loop() {
    raf = 0;
    target *= 0.94;
    wind += (target - wind) * 0.08;
    if (sky) sky.style.setProperty('--wind', wind.toFixed(2));
    if (Math.abs(wind) > 0.03 || Math.abs(target) > 0.03) raf = window.requestAnimationFrame(loop);
    else if (sky) sky.style.setProperty('--wind', '0');
  }
  function gust(v) {
    if (reduce || !sky) return;
    target = clamp(target + v, -16, 16);
    if (!raf) raf = window.requestAnimationFrame(loop);
  }

  var lastY = window.pageYOffset || 0, lastX = null;
  var sunTick = false;
  function sunset() {
    sunTick = false;
    if (!sky) return;
    var y = window.pageYOffset || 0;
    var vh = window.innerHeight || 800;
    var p = clamp(y / (vh * 1.2), 0, 1);
    sky.style.setProperty('--sun', (p * vh * 0.5).toFixed(1) + 'px');
    sky.style.setProperty('--sunop', (1 - p * 0.92).toFixed(2));
    sky.style.setProperty('--night', (p * 0.78).toFixed(2));
    gust((y - lastY) * 0.08);
    lastY = y;
  }
  if (!reduce) {
    window.addEventListener('scroll', function () {
      if (!sunTick) { sunTick = true; window.requestAnimationFrame(sunset); }
    }, { passive: true });
    doc.addEventListener('pointermove', function (e) {
      if (lastX !== null) gust((e.clientX - lastX) * 0.04);
      lastX = e.clientX;
    }, { passive: true });
    doc.addEventListener('pointerdown', function (e) {
      gust(e.clientX < (window.innerWidth || 400) / 2 ? 7 : -7);
    }, { passive: true });
    sunset();
  }

  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
  });

  /* ---------- reveals ---------- */
  var revealEls = $$('.rv');
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- flags ---------- */
  var flagName = $('[data-flagname]');
  var flagTimer = null;
  $$('[data-flag]').forEach(function (f) {
    f.addEventListener('click', function () {
      if (!flagName) return;
      flagName.textContent = f.getAttribute('data-flag');
      clearTimeout(flagTimer);
      flagTimer = setTimeout(function () { flagName.textContent = flagName.getAttribute('data-default') || ''; }, 3000);
    });
  });

  /* ---------- countdown ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  var cdWrap = $('[data-cd-wrap]');
  var cdMsg = $('[data-msg]');
  var elD = $('[data-d]'), elH = $('[data-h]'), elM = $('[data-m]'), elS = $('[data-s]');
  var openDateEl = $('[data-open-date]');
  var timer = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtOpen() {
    if (!openAt || isNaN(openAt.getTime())) return '';
    try {
      var d = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
      var t = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt).replace(':00', '');
      return d + ' at ' + t;
    } catch (e) { return ''; }
  }
  function tick() {
    var now = new Date();
    var state = 'before';
    if (openAt && !isNaN(openAt.getTime()) && now >= openAt) state = 'open';
    if (closeAt && !isNaN(closeAt.getTime()) && now >= closeAt) state = 'closed';
    if (state === 'before' && openAt && !isNaN(openAt.getTime())) {
      var s = Math.floor(Math.max(0, openAt - now) / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (elD) elD.textContent = pad(d);
      if (elH) elH.textContent = pad(h);
      if (elM) elM.textContent = pad(m);
      if (elS) elS.textContent = pad(s);
      if (cdWrap) cdWrap.hidden = false;
      if (cdMsg) cdMsg.hidden = true;
      if (openDateEl) openDateEl.textContent = fmtOpen();
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
    }
  }
  if (cdWrap) {
    tick();
    timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- hours ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    NB.hours.forEach(function (h, i) {
      var row = doc.createElement('div');
      row.className = 'hr rv' + (h.day === today ? ' today' : '');
      row.style.setProperty('--d', (i * 70) + 'ms');
      var b = doc.createElement('b'); b.textContent = h.day;
      var dots = doc.createElement('span'); dots.className = 'lead-dots'; dots.setAttribute('aria-hidden', 'true');
      var tm = doc.createElement('span'); tm.textContent = h.time;
      var it = doc.createElement('i'); it.textContent = 'Tonight';
      row.appendChild(b); row.appendChild(dots); row.appendChild(tm); row.appendChild(it);
      hoursEl.appendChild(row);
      if (io) io.observe(row); else row.classList.add('in');
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var venueEl = $('[data-venue]'); if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  var addrEl = $('[data-address]'); if (addrEl && NB.address) addrEl.textContent = NB.address;
  var areaEl = $('[data-area]'); if (areaEl && NB.area) areaEl.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), gg = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }
  var igEl = $('[data-ig]');
  if (igEl && NB.instagram) { igEl.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igEl.textContent = '@' + NB.instagram; igEl.hidden = false; }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
    a.addEventListener('click', function (ev) {
      var card = a.closest('[data-bud]');
      var soon = card ? $('[data-soon]', card) : null;
      if (soon) { ev.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'));
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]');
  var panel = $('[data-panel]');
  function setMenu(open) {
    doc.body.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!doc.body.classList.contains('menu-open')); });
    $$('[data-close]', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (doc.body.classList.contains('menu-open') && !e.target.closest('[data-top]')) setMenu(false);
    });
  }

  /* ---------- splash: a big gust, then in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (ev) {
      if (reduce || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
      ev.preventDefault();
      gust(16);
      doc.body.classList.add('leaving');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 600);
    });
  }
})();
