/* Noche Buena v60: La Lampara. Chandelier, countdown, nav, reveals, reserve wiring, hours, light pools. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var NB = window.NB || {};
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function f(n) { return Math.round(n * 10) / 10; }
  if (window.__nbT) { clearTimeout(window.__nbT); }

  /* ---------- crystal chandelier, drawn in SVG ---------- */
  var DROP = 'M0,0 L-3.4,7 Q-7,19 0,31 Q7,19 3.4,7 Z';
  var STAR = 'M0,-10 L1.7,-1.7 L10,0 L1.7,1.7 L0,10 L-1.7,1.7 L-10,0 L-1.7,-1.7Z';

  function drop(x, y, s) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')">' +
      '<circle cy="-2" r="2.4" fill="url(#cgG)"/>' +
      '<path d="' + DROP + '" fill="url(#cgC)" stroke="#E9B650" stroke-width=".9"/>' +
      '<path d="M0,3 L0,28" stroke="#E9B650" stroke-opacity=".35" stroke-width=".6"/>' +
      '<path d="M-1.6,8 Q-3.4,17 -.6,25" stroke="#fff" stroke-opacity=".9" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>';
  }
  function glint(x, y, ti) {
    var delay = f((x / 400) * 3.4 + ti * 0.3);
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><path class="glint" style="--d:' + delay + 's" d="' + STAR + '"/></g>';
  }

  function buildChandelier(host) {
    var h = [], cx = 200, i, j;
    h.push('<svg viewBox="0 0 400 450" xmlns="http://www.w3.org/2000/svg" role="presentation" focusable="false" style="overflow:visible">');
    h.push('<defs>' +
      '<linearGradient id="cgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C2"/><stop offset=".3" stop-color="#F4CB68"/><stop offset=".6" stop-color="#C98A24"/><stop offset=".82" stop-color="#F0C25B"/><stop offset="1" stop-color="#8F5C13"/></linearGradient>' +
      '<linearGradient id="cgH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8F5C13"/><stop offset=".25" stop-color="#F6D277"/><stop offset=".5" stop-color="#FFF4CC"/><stop offset=".75" stop-color="#E2A93A"/><stop offset="1" stop-color="#8F5C13"/></linearGradient>' +
      '<linearGradient id="cgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".96"/><stop offset=".5" stop-color="#FFE7D0" stop-opacity=".78"/><stop offset="1" stop-color="#F3B8A8" stop-opacity=".6"/></linearGradient>' +
      '<radialGradient id="cgF"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#FFE9A8"/><stop offset=".7" stop-color="#F2A93A"/><stop offset="1" stop-color="#F27828" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cgW"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".7"/><stop offset=".5" stop-color="#F2C45A" stop-opacity=".25"/><stop offset="1" stop-color="#F2C45A" stop-opacity="0"/></radialGradient>' +
      '</defs>');

    /* chain, canopy, stem */
    for (i = 0; i < 44; i += 9) {
      h.push('<ellipse cx="200" cy="' + (i + 5) + '" rx="' + ((i / 9) % 2 ? 2.6 : 4.8) + '" ry="6.5" fill="none" stroke="#E3A93E" stroke-width="2"/>');
    }
    h.push('<path d="M176,54 Q200,32 224,54 Z" fill="url(#cgH)"/><ellipse cx="200" cy="54" rx="26" ry="5" fill="url(#cgH)"/>');
    h.push('<rect x="195" y="54" width="10" height="326" fill="url(#cgH)"/>');

    var tiers = [
      { y: 112, r: 64, n: 7, c: 4 },
      { y: 190, r: 110, n: 11, c: 6 },
      { y: 268, r: 154, n: 15, c: 8 },
      { y: 344, r: 190, n: 19, c: 10 }
    ];

    for (i = 0; i < tiers.length; i++) {
      var T = tiers[i], y = T.y, r = T.r, ry = r * 0.17;
      var g = ['<g class="tier" style="--k:' + i + '">'];
      var glows = ['<g class="glows" style="--b:' + i + '">'];
      var pts = [];

      /* drop positions along the front of the ring */
      for (j = 0; j < T.n; j++) {
        var dx = -r + 2 * r * (j + 0.5) / T.n;
        var yr = y + ry * Math.sqrt(Math.max(0, 1 - (dx / r) * (dx / r))) + 1;
        pts.push({ x: cx + dx, y: yr, dx: dx, j: j });
      }

      /* bead swags between neighbouring drops */
      var sw = '';
      for (j = 0; j < pts.length - 1; j++) {
        var a = pts[j], b = pts[j + 1];
        sw += 'M' + f(a.x) + ',' + f(a.y + 3) + ' Q' + f((a.x + b.x) / 2) + ',' + f((a.y + b.y) / 2 + 12) + ' ' + f(b.x) + ',' + f(b.y + 3) + ' ';
      }
      g.push('<path d="' + sw + '" fill="none" stroke="#FFE7A3" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 5.2" opacity=".9"/>');

      /* arms and ring */
      var yt = y - 40;
      g.push('<path d="M200,' + yt + ' C' + f(200 - r * 0.25) + ',' + (yt - 18) + ' ' + f(200 - r * 0.75) + ',' + (y - 34) + ' ' + f(200 - r) + ',' + (y - 2) + '" fill="none" stroke="url(#cgG)" stroke-width="4.2" stroke-linecap="round"/>');
      g.push('<path d="M200,' + yt + ' C' + f(200 + r * 0.25) + ',' + (yt - 18) + ' ' + f(200 + r * 0.75) + ',' + (y - 34) + ' ' + f(200 + r) + ',' + (y - 2) + '" fill="none" stroke="url(#cgG)" stroke-width="4.2" stroke-linecap="round"/>');
      g.push('<ellipse cx="200" cy="' + y + '" rx="' + r + '" ry="' + f(ry) + '" fill="none" stroke="url(#cgH)" stroke-width="3.6"/>');
      g.push('<ellipse cx="200" cy="' + y + '" rx="' + f(r - 2) + '" ry="' + f(ry - 1.5) + '" fill="none" stroke="#FFF4CC" stroke-width=".8" opacity=".55"/>');

      /* drops and glints */
      for (j = 0; j < pts.length; j++) {
        var p = pts[j];
        if (i === 3 && Math.abs(p.dx) < 13) { continue; }
        var s = (j % 2 ? 1 : 0.78) * (0.92 + i * 0.09);
        g.push(drop(p.x, p.y, s));
        if (j % 3 === 1) { g.push(glint(p.x, p.y + 17 * s, i)); }
      }

      /* candles */
      for (j = 0; j < T.c; j++) {
        var cdx = -r * 0.92 + (1.84 * r) * (j / (T.c - 1));
        var cyr = y + ry * Math.sqrt(Math.max(0, 1 - (cdx / r) * (cdx / r)));
        var x = cx + cdx;
        g.push('<rect x="' + f(x - 2.6) + '" y="' + f(cyr - 18) + '" width="5.2" height="16" rx="1" fill="#FFF4DA" stroke="#E9C98A" stroke-width=".5"/>');
        g.push('<path d="M' + f(x - 6) + ',' + f(cyr - 2) + ' L' + f(x + 6) + ',' + f(cyr - 2) + ' L' + f(x + 4) + ',' + f(cyr + 4) + ' L' + f(x - 4) + ',' + f(cyr + 4) + 'Z" fill="url(#cgG)"/>');
        g.push('<ellipse cx="' + f(x) + '" cy="' + f(cyr - 23) + '" rx="3" ry="5.5" fill="url(#cgF)"/>');
        glows.push('<circle cx="' + f(x) + '" cy="' + f(cyr - 22) + '" r="16" fill="url(#cgW)"/>');
      }
      glows.push('</g>');
      g.push(glows.join(''));

      /* bulb where the arms meet the stem */
      g.push('<ellipse cx="200" cy="' + (yt - 6) + '" rx="12" ry="14" fill="url(#cgG)" stroke="#8F5C13" stroke-width=".6"/>');
      g.push('<ellipse cx="196" cy="' + (yt - 11) + '" rx="3" ry="5" fill="#fff" opacity=".5"/>');
      g.push('<ellipse cx="200" cy="' + (yt + 12) + '" rx="7" ry="6" fill="url(#cgG)" stroke="#8F5C13" stroke-width=".5"/>');
      g.push('</g>');
      h.push(g.join(''));
    }

    /* the great pendant */
    h.push('<g class="tier" style="--k:4">' +
      '<ellipse cx="200" cy="378" rx="15" ry="12" fill="url(#cgG)" stroke="#8F5C13" stroke-width=".6"/>' +
      '<path d="M184,386 Q200,396 216,386 L212,394 Q200,402 188,394 Z" fill="url(#cgH)"/>' +
      '<path d="M200,396 L223,414 L213,432 L200,448 L187,432 L177,414Z" fill="url(#cgC)" stroke="#E9B650" stroke-width="1.1"/>' +
      '<path d="M200,396 L200,448 M177,414 L223,414 M187,432 L200,414 L213,432" stroke="#E9B650" stroke-opacity=".5" stroke-width=".7" fill="none"/>' +
      '<path d="M190,408 L186,420" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>' +
      glint(200, 418, 4) + glint(190, 430, 4) +
      '</g>');

    h.push('</svg>');
    host.innerHTML = h.join('');
  }

  $$('[data-chandelier]').forEach(buildChandelier);

  /* tap the chandelier: it swings */
  $$('.chand-wrap').forEach(function (w) {
    var c = $('.chand', w);
    if (!c) { return; }
    w.addEventListener('click', function () {
      c.classList.remove('push');
      void c.offsetWidth;
      c.classList.add('push');
    });
    c.addEventListener('animationend', function (e) {
      if (e.animationName === 'push') { c.classList.remove('push'); }
    });
  });

  /* ---------- countdown ---------- */
  (function () {
    var box = $('[data-countdown]');
    if (!box) { return; }
    var grid = $('[data-cd-grid]', box), label = $('[data-cd-label]', box), dateEl = $('[data-cd-date]', box), state = $('[data-cd-state]', box);
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var els = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    var fmt = '';
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(open) + ' ET';
    } catch (e) { fmt = ''; }
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime())) { return; }
      if (now < open.getTime()) {
        var t = Math.floor((open.getTime() - now) / 1000);
        if (grid) { grid.hidden = false; }
        if (state) { state.hidden = true; }
        if (label) { label.hidden = false; }
        if (dateEl) { dateEl.hidden = !fmt; dateEl.textContent = fmt; }
        if (els.d) { els.d.textContent = pad(Math.floor(t / 86400)); }
        if (els.h) { els.h.textContent = pad(Math.floor(t % 86400 / 3600)); }
        if (els.m) { els.m.textContent = pad(Math.floor(t % 3600 / 60)); }
        if (els.s) { els.s.textContent = pad(t % 60); }
      } else {
        if (grid) { grid.hidden = true; }
        if (label) { label.hidden = true; }
        if (dateEl) { dateEl.hidden = true; }
        if (state) {
          state.hidden = false;
          state.textContent = now < close.getTime() ? 'Now Open' : 'See you next Navidad';
        }
      }
    }
    tick();
    setInterval(function () { if (!d.hidden) { tick(); } }, 1000);
  })();

  /* ---------- nav ---------- */
  (function () {
    var nav = $('.nav'), btn = $('.burger'), panel = $('#panel');
    if (!nav || !btn || !panel) { return; }
    function setOpen(o) {
      panel.hidden = !o;
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      nav.classList.toggle('open', o);
    }
    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); } });
    d.addEventListener('click', function (e) { if (!panel.hidden && !nav.contains(e.target)) { setOpen(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) { setOpen(false); } });
  })();

  /* ---------- reveals ---------- */
  (function () {
    var items = $$('.rv');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- reserve wiring ---------- */
  (function () {
    var url = NB.reserveUrl, mail = NB.email;
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); return; }
      if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var s = $('.soon', a.closest('.pcard'));
          if (s) { s.hidden = false; }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (mail) {
        a.setAttribute('href', 'mailto:' + mail + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
        return;
      }
      if (a.getAttribute('data-inquire') === 'card') {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var s = $('.soon', a.closest('.pcard'));
          if (s) { s.hidden = false; }
        });
      }
    });
    var list = $('[data-package-list]');
    if (list && NB.packageIncludes && NB.packageIncludes.length) {
      list.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = d.createElement('li');
        li.textContent = t;
        list.appendChild(li);
      });
    }
  })();

  /* ---------- hours ---------- */
  (function () {
    var ul = $('[data-hours]');
    if (ul && NB.hours) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
      ul.innerHTML = '';
      NB.hours.forEach(function (row) {
        var li = d.createElement('li');
        if (row.day === today) { li.className = 'today'; }
        var a = d.createElement('span'); a.className = 'd'; a.textContent = row.day;
        var b = d.createElement('span'); b.className = 'dots'; b.setAttribute('aria-hidden', 'true');
        var c = d.createElement('span'); c.className = 't'; c.textContent = row.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        ul.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
  })();

  /* ---------- location ---------- */
  (function () {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) { v.textContent = NB.venue; }
    if (a && NB.address) { a.textContent = NB.address; }
    if (ar && NB.area) { ar.textContent = NB.area; }
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
        if (am) { am.href = 'https://maps.apple.com/?q=' + q; }
        if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
        maps.hidden = false;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig) {
      if (NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
      else { ig.hidden = true; }
    }
  })();

  /* ---------- scroll: light pools on the floor, chandelier leans ---------- */
  (function () {
    var floorSec = $('[data-floor]');
    var wrap = $('.hero .chand-wrap');
    var ticking = false, lastY = window.pageYOffset, tiltT = 0;
    function update() {
      ticking = false;
      var y = window.pageYOffset, vh = window.innerHeight;
      if (floorSec) {
        var r = floorSec.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          floorSec.style.setProperty('--p', p.toFixed(3));
        }
      }
      if (wrap && y < vh) {
        var dy = y - lastY;
        var tilt = Math.max(-3, Math.min(3, dy * 0.08));
        wrap.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
        clearTimeout(tiltT);
        tiltT = setTimeout(function () { wrap.style.setProperty('--tilt', '0deg'); }, 140);
      }
      lastY = y;
    }
    if (floorSec || wrap) {
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
    }
  })();

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  d.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', d.hidden);
  });
})();
