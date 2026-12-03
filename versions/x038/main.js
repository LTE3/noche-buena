/* Noche Buena x038: bridge lights. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nbok = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { var el = $(sel); if (el) el.textContent = v; }

  /* ---------- countdown (splash) ---------- */
  var cd = $('[data-cd]');
  function showState(st) {
    $$('[data-show]').forEach(function (el) { el.hidden = el.getAttribute('data-show') !== st; });
  }
  function tick() {
    if (!cd) return;
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o)) { showState('pre'); return; }
    if (now < o) {
      showState('pre');
      var s = Math.max(0, Math.floor((o - now) / 1000));
      setText('[data-cd-d]', pad(Math.floor(s / 86400)));
      setText('[data-cd-h]', pad(Math.floor((s % 86400) / 3600)));
      setText('[data-cd-m]', pad(Math.floor((s % 3600) / 60)));
      setText('[data-cd-s]', pad(s % 60));
    } else if (isNaN(c) || now < c) {
      showState('open');
    } else {
      showState('post');
    }
  }
  if (cd) {
    try {
      var od = new Date(NB.openingDate);
      if (!isNaN(od.getTime())) {
        var fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(od);
        setText('[data-cd-date]', 'Doors open ' + fmt + ' ET');
      }
    } catch (e) { /* keep fallback text */ }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- the splash bridge: bulbs and pennants strung along the cables ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function mk(name, attrs) {
    var el = document.createElementNS(NS, name);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]); }
    return el;
  }
  var bridge = $('[data-bridge]');
  var dress = $('[data-dress]');
  var zapTimer = 0;
  function zapBridge(tx) {
    if (!bridge) return;
    $$('.sb', bridge).forEach(function (b) {
      var x = parseFloat(b.getAttribute('data-x')) || 0;
      b.style.setProperty('--zd', (Math.abs(x - tx) / 390 * 1.2).toFixed(2) + 's');
    });
    bridge.classList.remove('zap');
    void bridge.getBoundingClientRect();
    bridge.classList.add('zap');
    clearTimeout(zapTimer);
    zapTimer = setTimeout(function () { bridge.classList.remove('zap'); }, 2800);
  }
  if (bridge && dress && bridge.getElementsByTagName('path').length) {
    var cables = $$('[data-cable]', bridge);
    cables.forEach(function (p) {
      if (!p.getTotalLength) return;
      var L = p.getTotalLength();
      var n = Math.max(4, Math.floor(L / 13));
      for (var i = 1; i < n; i++) {
        var pt = p.getPointAtLength(i * L / n);
        var b = mk('g', { 'class': 'sb', transform: 'translate(' + pt.x.toFixed(1) + ' ' + (pt.y + 3).toFixed(1) + ')', 'data-x': pt.x.toFixed(1) });
        var red = i % 3 === 0;
        b.appendChild(mk('circle', { r: '5.5', fill: red ? '#ff4b5c' : '#f8d57a', opacity: '.28' }));
        b.appendChild(mk('circle', { r: '2.4', fill: red ? '#ff8a94' : '#fff2c8' }));
        b.style.setProperty('--d', (i * 0.17 % 2).toFixed(2) + 's');
        dress.appendChild(b);
        if (i % 2 === 0) {
          var pp = p.getPointAtLength((i + 0.5) * L / n);
          var g = mk('g', { transform: 'translate(' + pp.x.toFixed(1) + ' ' + (pp.y + 1).toFixed(1) + ')' });
          var col = (i / 2) % 2 === 0 ? '#cf1a2e' : '#e5a93d';
          var pen = mk('path', { 'class': 'sp', d: 'M-4.5 0H4.5L0 12Z', fill: col });
          pen.style.setProperty('--d', (-(i * 0.31 % 4)).toFixed(2) + 's');
          g.appendChild(pen);
          dress.appendChild(g);
        }
      }
    });
    if (!reduce) {
      zapBridge(0);
      bridge.addEventListener('click', function (e) {
        var r = bridge.getBoundingClientRect();
        zapBridge((e.clientX - r.left) / Math.max(1, r.width) * 390);
      });
    }
  }

  /* ---------- reserve buttons ---------- */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) {
    if (url) {
      a.setAttribute('href', url);
    } else if (a.closest && a.closest('.sign')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = a.parentNode ? a.parentNode.querySelector('[data-soon]') : null;
        if (note) note.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });

  /* ---------- facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var v = NB[el.getAttribute('data-nb')];
    if (v) el.textContent = v;
  });
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.textContent = h.day;
      var t = document.createElement('b'); t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  if (NB.closedLine) setText('[data-closed]', NB.closedLine);
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }

  /* ---------- menu ---------- */
  var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function closeMenu() {
    if (!btn || !menu) return;
    menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) closeMenu(); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- signature: the home cables. Tap a cable, a wave of light and wind runs across ---------- */
  var spans = $('[data-spans]');
  if (spans) {
    var cabs = $$('[data-cable]', spans);
    cabs.forEach(function (cab) {
      var taken = $$('.pend', cab).map(function (p) { return parseFloat(p.style.getPropertyValue('--t')) || 0; });
      for (var t = 0.05, k = 0; t < 0.96; t += 0.05, k++) {
        var clash = taken.some(function (x) { return Math.abs(x - t) < 0.045; });
        if (clash) continue;
        var bu = document.createElement('i');
        bu.className = 'bulb' + (k % 3 === 0 ? ' r' : '');
        bu.style.setProperty('--t', t.toFixed(2));
        bu.setAttribute('aria-hidden', 'true');
        cab.appendChild(bu);
      }
    });
    var spTimer = 0;
    var wave = function (tx) {
      if (reduce) return;
      $$('.bulb, .pend', spans).forEach(function (el) {
        var t = parseFloat(el.style.getPropertyValue('--t')) || 0;
        el.style.setProperty('--zd', (Math.abs(t - tx) * 1.3).toFixed(2) + 's');
        if (el.classList.contains('pend')) {
          var sw = el.querySelector('.swing');
          if (sw) sw.style.setProperty('--zd', (Math.abs(t - tx) * 1.3).toFixed(2) + 's');
        }
      });
      spans.classList.remove('zap');
      void spans.offsetWidth;
      spans.classList.add('zap');
      clearTimeout(spTimer);
      spTimer = setTimeout(function () { spans.classList.remove('zap'); }, 3000);
    };
    cabs.forEach(function (cab) {
      cab.addEventListener('click', function (e) {
        var r = cab.getBoundingClientRect();
        wave(Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width))));
      });
    });
    var zb = $('[data-zap]');
    if (zb) zb.addEventListener('click', function () { wave(0.5); });
    setTimeout(function () { wave(0); }, 900);
  }
})();
