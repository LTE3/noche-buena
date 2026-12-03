/* Noche Buena x105: engraved certificate. Shared by splash and home. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var TZ = 'America/New_York';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- guilloche rosettes (hypotrochoid families) ---------- */
  function family(k, d, n, steps, phase, scale) {
    var out = [], amp = scale / ((k - 1) + d), i, s, t, ph, x, y, seg;
    for (i = 0; i < n; i++) {
      ph = phase + i * Math.PI * 2 / n;
      seg = [];
      for (s = 0; s <= steps; s++) {
        t = s / steps * Math.PI * 2;
        x = ((k - 1) * Math.cos(t) + d * Math.cos((k - 1) * t + ph)) * amp;
        y = ((k - 1) * Math.sin(t) - d * Math.sin((k - 1) * t + ph)) * amp;
        seg.push((s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1));
      }
      out.push(seg.join('') + 'Z');
    }
    return out.join('');
  }
  var PRESETS = {
    hero:   { a: [9, 1.5, 9, 200, 100], b: [5, 2.6, 7, 160, 62] },
    seal:   { a: [11, 1.8, 8, 170, 100], b: [7, 2.4, 6, 140, 64] },
    corner: { a: [13, 2.2, 7, 180, 100], b: [6, 3.0, 5, 140, 60] }
  };
  function drawRosette(svg, p, kind) {
    var paths = svg.getElementsByTagName('path');
    if (paths.length < 2) return;
    var c = PRESETS[kind] || PRESETS.hero;
    var d1 = c.a[1] + 0.8 * Math.sin(p * 2.1);
    var d2 = c.b[1] + 0.7 * Math.cos(p * 1.6);
    paths[0].setAttribute('d', family(c.a[0], d1, c.a[2], c.a[3], p * 1.3, c.a[4]));
    paths[1].setAttribute('d', family(c.b[0], d2, c.b[2], c.b[3], -p * 0.9, c.b[4]));
  }
  var rosettes = $$('svg[data-rosette]');
  var heroRos = null;
  rosettes.forEach(function (svg, idx) {
    var kind = svg.getAttribute('data-rosette');
    drawRosette(svg, idx * 0.9, kind);
    if (kind === 'hero') heroRos = svg;
  });

  /* scroll-morph for the hero rosette */
  if (heroRos && !reduce) {
    var visible = true, ticking = false, lastP = -1, lastT = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(heroRos.parentNode);
    }
    var update = function () {
      ticking = false;
      if (!visible || document.hidden) return;
      var now = Date.now();
      if (now - lastT < 50) { requestAnimationFrame(schedule); return; }
      var p = (window.pageYOffset || 0) / 380;
      if (Math.abs(p - lastP) < 0.015) return;
      lastP = p; lastT = now;
      drawRosette(heroRos, p, 'hero');
    };
    var schedule = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', schedule, { passive: true });
  }

  /* seal edge: a serrated starburst */
  var edge = $('[data-seal-edge]');
  if (edge) {
    var pts = [], n = 56, a, r, j;
    for (j = 0; j < n * 2; j++) {
      a = j / (n * 2) * Math.PI * 2;
      r = j % 2 ? 56.5 : 61.5;
      pts.push((j ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1));
    }
    edge.setAttribute('d', pts.join('') + 'Z');
  }

  /* ---------- facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var v = NB[el.getAttribute('data-nb')];
    if (v) el.textContent = v;
  });

  /* ---------- countdown ---------- */
  var cd = $('[data-countdown]');
  if (cd) {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var row = $('[data-cd-row]', cd), label = $('[data-cd-label]', cd),
        dateEl = $('[data-open-date]', cd), status = $('[data-cd-status]', cd);
    var els = { d: $('[data-cd="d"]', cd), h: $('[data-cd="h"]', cd), m: $('[data-cd="m"]', cd), s: $('[data-cd="s"]', cd) };
    var pad = function (v) { return (v < 10 ? '0' : '') + v; };
    try {
      if (dateEl && !isNaN(open)) {
        dateEl.textContent = 'Doors open ' + new Intl.DateTimeFormat('en-US', {
          timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      }
    } catch (e) { if (dateEl) dateEl.textContent = ''; }
    var tick = function () {
      var now = new Date();
      if (isNaN(open) || now < open) {
        if (isNaN(open)) return;
        var diff = Math.max(0, Math.floor((open - now) / 1000));
        els.d.textContent = pad(Math.floor(diff / 86400));
        els.h.textContent = pad(Math.floor(diff % 86400 / 3600));
        els.m.textContent = pad(Math.floor(diff % 3600 / 60));
        els.s.textContent = pad(diff % 60);
        return;
      }
      if (row) row.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (label) label.hidden = true;
      if (status) {
        status.hidden = false;
        status.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
      }
      if (timer) { clearInterval(timer); timer = null; }
    };
    var timer = setInterval(function () { if (!document.hidden) tick(); }, 1000);
    tick();
  }

  /* ---------- reserve links ---------- */
  var reserveUrl = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) {
    if (reserveUrl) {
      a.setAttribute('href', reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = $('[data-soon-msg="' + a.getAttribute('data-soon') + '"]');
        if (msg) msg.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=Noche%20Buena%20inquiry');
  });

  /* ---------- hours ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'lead';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      if (h.day === today) li.className = 'today';
      hoursEl.appendChild(li);
    });
  }

  /* ---------- maps ---------- */
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]', maps), go = $('[data-map="google"]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }

  /* ---------- menu ---------- */
  var btn = $('.menu-btn'), menu = $('#menu');
  if (btn && menu) {
    var setMenu = function (on) {
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', on);
      if (on) {
        menu.hidden = false;
        void menu.offsetWidth;
        menu.classList.add('open');
      } else {
        menu.classList.remove('open');
        setTimeout(function () { if (!menu.classList.contains('open')) menu.hidden = true; }, 230);
      }
    };
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('[data-close]', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820 && btn.getAttribute('aria-expanded') === 'true') setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- signature: press the seal, it stamps, then you are in ---------- */
  var seal = $('[data-seal]');
  if (seal) {
    seal.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      var href = seal.getAttribute('href');
      if (reduce) return;
      e.preventDefault();
      if (document.body.classList.contains('stamped')) return;
      document.body.classList.add('stamped');
      setTimeout(function () { document.body.classList.add('leaving'); }, 150);
      setTimeout(function () { window.location.href = href; }, 720);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('stamped', 'leaving'); });
  }
})();
