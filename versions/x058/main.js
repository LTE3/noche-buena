(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  window.__nbok = true;

  /* ---------- palms wrapped in gold lights (procedural SVG) ---------- */
  function bez(a, b, c, t) {
    var u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function palmSVG() {
    var P0 = [100, 350], P1 = [84, 205], P2 = [120, 80];
    var n = 0, groups = ['', '', ''], i, t, p, q;
    function bulb(x, y, r) {
      var k = n % 3;
      groups[k] += '<g class="b" data-i="' + n + '"><circle class="hl" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r * 2.6).toFixed(1) + '"/><circle class="bu" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '"/></g>';
      n++;
    }
    // trunk polygon
    var L = [], R = [];
    for (i = 0; i <= 14; i++) {
      t = i / 14; p = bez(P0, P1, P2, t);
      var w = 10 - 5 * t;
      L.push((p[0] - w).toFixed(1) + ' ' + p[1].toFixed(1));
      R.unshift((p[0] + w).toFixed(1) + ' ' + p[1].toFixed(1));
    }
    var svg = '<svg viewBox="0 -20 240 390" aria-hidden="true" focusable="false">';
    svg += '<polygon class="tk" points="' + L.join(' ') + ' ' + R.join(' ') + '"/>';
    for (i = 1; i < 14; i++) {
      t = i / 14; p = bez(P0, P1, P2, t);
      var ww = 10 - 5 * t;
      svg += '<line class="tr" x1="' + (p[0] - ww).toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + (p[0] + ww).toFixed(1) + '" y2="' + (p[1] - 3).toFixed(1) + '"/>';
    }
    // spiral of lights up the trunk
    for (i = 0; i < 26; i++) {
      t = 0.08 + i * 0.034; p = bez(P0, P1, P2, t);
      var wv = 10 - 5 * t;
      bulb(p[0] + Math.sin(i * 1.15) * (wv + 1.5), p[1], 2.4);
    }
    // fronds
    var fr = [[-176, 96], [-150, 104], [-124, 92], [-98, 70], [-68, 90], [-40, 104], [-12, 98], [14, 80]];
    var frondSVG = '';
    for (i = 0; i < fr.length; i++) {
      var a = fr[i][0] * Math.PI / 180, len = fr[i][1];
      var ex = P2[0] + Math.cos(a) * len, ey = P2[1] + Math.sin(a) * len + 26 + 34 * Math.abs(Math.cos(a));
      var cx = P2[0] + Math.cos(a) * len * 0.5, cy = P2[1] + Math.sin(a) * len * 0.5 - 24;
      var d = 'M' + P2[0] + ' ' + P2[1] + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
      frondSVG += '<path class="fr" d="' + d + '" stroke-width="15" stroke-dasharray="2.2 2.6" opacity=".96"/>';
      frondSVG += '<path class="fr" d="' + d + '" stroke-width="3"/>';
      var ts = [0.3, 0.52, 0.74, 0.97];
      for (var k = 0; k < ts.length; k++) {
        q = bez(P2, [cx, cy], [ex, ey], ts[k]);
        bulb(q[0], q[1] + 6, 2.5);
      }
    }
    svg += frondSVG;
    svg += '<circle class="tk" cx="112" cy="86" r="6"/><circle class="tk" cx="125" cy="88" r="6"/><circle class="tk" cx="118" cy="95" r="6"/>';
    svg += '<g class="lights"><g class="tw tw0">' + groups[0] + '</g><g class="tw tw1">' + groups[1] + '</g><g class="tw tw2">' + groups[2] + '</g></g>';
    return svg + '</svg>';
  }
  var palms = $$('[data-palm]');
  palms.forEach(function (el) {
    el.innerHTML = palmSVG();
    var busy = false;
    function chase() {
      if (busy) return; busy = true;
      var bs = $$('.b', el).sort(function (a, b) { return a.getAttribute('data-i') - b.getAttribute('data-i'); });
      bs.forEach(function (b, idx) {
        setTimeout(function () { b.classList.add('flash'); }, idx * 28);
        setTimeout(function () { b.classList.remove('flash'); }, idx * 28 + 650);
      });
      setTimeout(function () { busy = false; }, bs.length * 28 + 700);
    }
    el.addEventListener('click', chase);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chase(); } });
    // a gentle first chase so people see the idea
    setTimeout(chase, 900 + palms.indexOf(el) * 400);
  });

  /* ---------- countdown ---------- */
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = (isNaN(o) || now < o) ? 'before' : (now < c ? 'open' : 'closed');
    $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== state; });
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      if (cdEls.d) cdEls.d.textContent = pad(Math.floor(s / 86400));
      if (cdEls.h) cdEls.h.textContent = pad(Math.floor(s % 86400 / 3600));
      if (cdEls.m) cdEls.m.textContent = pad(Math.floor(s % 3600 / 60));
      if (cdEls.s) cdEls.s.textContent = pad(s % 60);
    }
  }
  if ($('[data-when]')) {
    var od = $('[data-opendate]');
    if (od && NB.openingDate) {
      try {
        od.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate)) + ' (New York time)';
      } catch (e) { od.textContent = ''; }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- reserve wiring ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = a.parentNode.querySelector('.soon');
        if (msg) msg.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });
  var pack = $('[data-pack]');
  if (pack && NB.packageIncludes && NB.packageIncludes.length) {
    pack.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + String(t).replace(/</g, '&lt;') + '</li>'; }).join('');
  }

  /* ---------- hours, location ---------- */
  function hrs(str) {
    var m = /(\d+)\s*(AM|PM)\s*[–-]\s*(\d+)\s*(AM|PM)/i.exec(str || '');
    if (!m) return 0.9;
    function h24(h, ap) { h = +h % 12; return /pm/i.test(ap) ? h + 12 : h; }
    var s = h24(m[1], m[2]), e = h24(m[3], m[4]);
    if (e <= s) e += 24;
    return Math.min(1, (e - s) / 10);
  }
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = NB.hours.map(function (h) {
      return '<li><span class="day">' + h.day + '</span><span class="track"><i style="--w:' + hrs(h.time).toFixed(2) + '"></i></span><span class="tm">' + h.time + '</span></li>';
    }).join('');
  }
  var cl = $('[data-closedline]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var mp = $('[data-maps]');
  if (mp && NB.mapsQuery) {
    mp.hidden = false;
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.hidden = false; var il = $('[data-iglink]'); if (il) il.href = 'https://www.instagram.com/' + NB.instagram; }

  /* ---------- menu ---------- */
  var bar = $('#bar'), burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!bar || !burger || !panel) return;
    bar.classList.toggle('open', open);
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- the sun sets as you scroll: lights come on, sky deepens ---------- */
  if ($('.home')) {
    var ticking = false;
    function dusk() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty('--dusk', (f * 0.85).toFixed(3));
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(dusk); } }, { passive: true });
    window.addEventListener('resize', dusk);
    dusk();
  }
})();
