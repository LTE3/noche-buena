/* Noche Buena w20: dance-step diagram. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SVGNS = 'http://www.w3.org/2000/svg';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------- countdown + open line ---------------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function fmtOpen(d) {
    try {
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' at ' + time.replace(':00', '');
    } catch (e) { return ''; }
  }

  var cdTimer = null;
  function tick() {
    var now = Date.now();
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var wraps = $$('[data-cd-wrap]');
    var lines = $$('[data-open-line]');
    var titles = $$('[data-cd-title]');
    var state = 'soon';
    if (!isNaN(open) && now >= open) state = (!isNaN(close) && now >= close) ? 'closed' : 'open';
    if (isNaN(open)) state = 'tba';

    if (state === 'soon') {
      var diff = Math.max(0, open - now);
      var s = Math.floor(diff / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      $$('[data-cd]').forEach(function (el) {
        var k = el.getAttribute('data-cd');
        el.textContent = k === 'd' ? String(vals.d) : pad(vals[k]);
      });
    }
    wraps.forEach(function (w) { w.hidden = state !== 'soon'; });
    titles.forEach(function (t) { t.hidden = state !== 'soon'; });
    lines.forEach(function (l) {
      var splash = l.classList.contains('cd-date');
      if (state === 'soon') l.textContent = 'Opening night: ' + fmtOpen(new Date(open));
      else if (state === 'open') l.textContent = 'Now Open';
      else if (state === 'closed') l.textContent = 'See you next Navidad';
      else l.textContent = splash ? 'Opening night coming soon' : 'Thursday to Sunday';
    });
  }
  function startCd() {
    if (!$('[data-cd-wrap]') && !$('[data-open-line]')) return;
    tick();
    if (cdTimer) clearInterval(cdTimer);
    cdTimer = setInterval(tick, 1000);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
    else startCd();
  });
  startCd();

  /* ---------------- footprint trails (rhythm 1-2-3, 5-6-7) ---------------- */
  var trails = [];
  var maskId = 0;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(n);
    return n;
  }

  function buildTrail(host) {
    var W = 390, H = 78, i;
    var xs = [], ys = [];
    var footSlots = [0, 1, 2, 4, 5, 6];
    var side = 0;
    for (i = 0; i < 8; i++) {
      xs[i] = 26 + i * 48.2;
      ys[i] = 34;
    }
    footSlots.forEach(function (slot) { ys[slot] = (side++ % 2 === 0) ? 24 : 46; });

    var d = 'M' + xs[0] + ' ' + ys[0];
    for (i = 1; i < 8; i++) {
      var dx = xs[i] - xs[i - 1];
      d += ' C' + (xs[i - 1] + dx / 2) + ' ' + ys[i - 1] + ' ' + (xs[i] - dx / 2) + ' ' + ys[i] + ' ' + xs[i] + ' ' + ys[i];
    }
    d += ' L370 ' + ys[7];

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });
    var id = 'tm' + (maskId++);
    var defs = el('defs', {}, svg);
    var mask = el('mask', { id: id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
    var mp = el('path', { d: d, pathLength: '1', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' }, mask);
    el('path', { d: d, 'class': 'tdash', mask: 'url(#' + id + ')' }, svg);
    var head = el('polygon', { points: '0,-6 12,0 0,6', 'class': 'thead', transform: 'translate(368 ' + ys[7] + ')' }, svg);

    var groups = [];
    var n = 0;
    side = 0;
    for (i = 0; i < 8; i++) {
      var g = el('g', {}, svg);
      var label = String(i + 1);
      if (footSlots.indexOf(i) === -1) {
        el('circle', { cx: xs[i], cy: ys[i], r: 4, 'class': 'rest' }, g);
        el('text', { x: xs[i], y: 70, 'class': 'tn' }, g).textContent = label;
      } else {
        el('circle', { cx: xs[i], cy: ys[i], r: 17, 'class': 'glow' }, g);
        var sx = (side++ % 2 === 0) ? -0.62 : 0.62;
        var f = el('g', { transform: 'translate(' + xs[i] + ' ' + ys[i] + ') rotate(90) scale(' + sx + ' 0.62)' }, g);
        el('use', { href: '#fp', 'class': 'fpt' }, f);
        el('text', { x: xs[i], y: 70, 'class': 'tn' }, g).textContent = label;
      }
      groups.push(g);
    }
    host.appendChild(svg);

    var t = { host: host, mp: mp, head: head, groups: groups, lit: -1, p: -1 };
    return t;
  }

  function setTrail(t, p, transition) {
    p = Math.max(0, Math.min(1, p));
    var n = Math.floor(p * 8.0001);
    if (t.transition !== transition) {
      t.mp.style.transition = transition;
      t.transition = transition;
    }
    t.mp.style.strokeDashoffset = String(1 - p);
    if (n !== t.lit) {
      t.groups.forEach(function (g, i) {
        if (i < n) g.setAttribute('class', 'on'); else g.removeAttribute('class');
      });
      t.lit = n;
    }
    if (p >= 0.97) t.head.setAttribute('class', 'thead on'); else t.head.setAttribute('class', 'thead');
  }

  $$('[data-trail]').forEach(function (host) {
    var t = buildTrail(host);
    if (host.hasAttribute('data-auto')) {
      if (reduce) { setTrail(t, 1, 'none'); return; }
      setTrail(t, 0, 'none');
      var step = 0;
      setTimeout(function () {
        t.mp.style.transition = 'stroke-dashoffset 1.3s cubic-bezier(.23,1,.32,1)';
        t.transition = 'auto';
        t.mp.style.strokeDashoffset = '0';
        var iv = setInterval(function () {
          step++;
          var n = Math.min(step, 8);
          t.groups.forEach(function (g, i) { if (i < n) g.setAttribute('class', 'on'); });
          t.lit = n;
          if (n >= 8) { clearInterval(iv); t.head.setAttribute('class', 'thead on'); }
        }, 160);
      }, 700);
    } else {
      trails.push(t);
    }
  });

  var tTicking = false;
  function updTrails() {
    tTicking = false;
    var vh = window.innerHeight || 800;
    trails.forEach(function (t) {
      var r = t.host.getBoundingClientRect();
      var p = (vh * 0.95 - r.top) / (vh * 0.4);
      setTrail(t, reduce ? 1 : p, 'stroke-dashoffset .18s linear');
    });
  }
  function reqTrails() { if (!tTicking) { tTicking = true; window.requestAnimationFrame(updTrails); } }
  if (trails.length) {
    window.addEventListener('scroll', reqTrails, { passive: true });
    window.addEventListener('resize', reqTrails);
    updTrails();
  }

  /* ---------------- nav ---------------- */
  var top = $('[data-top]');
  var burger = $('[data-burger]');
  var panel = $('[data-panel]');
  function setMenu(open) {
    if (!top || !burger) return;
    top.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && top) {
    burger.addEventListener('click', function () { setMenu(!top.classList.contains('open')); });
    if (panel) $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false); });
    document.addEventListener('click', function (e) { if (top.classList.contains('open') && !top.contains(e.target)) setMenu(false); });
  }

  /* ---------------- reserve / inquire wiring ---------------- */
  function showSoon(a) {
    var card = a.closest ? a.closest('.card') : null;
    var note = card ? card.querySelector('.soon') : null;
    if (note) note.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
    } else if (a.closest && a.closest('.card')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else if (a.closest && a.closest('.card')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  /* ---------------- hours + location from config ---------------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.textContent = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'lead';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-map="apple"]'), gm = $('[data-map="google"]');
    if (am) am.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gm) gm.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + String(NB.instagram).replace(/^@/, ''));
    ig.hidden = false;
  }

  /* ---------------- scroll reveals ---------------- */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
      rvs.forEach(function (n) { io.observe(n); });
    } else {
      rvs.forEach(function (n) { n.classList.add('in'); });
    }
  }

  /* ---------------- the shoes dance (tap) ---------------- */
  var dance = $('[data-dance]');
  if (dance) {
    var shoes = {};
    $$('[data-shoe]', dance).forEach(function (s) {
      shoes[s.getAttribute('data-shoe')] = { el: s, sign: parseInt(s.getAttribute('data-sign'), 10) || 1, last: '0,0' };
    });
    var counts = $$('.counts span', dance);
    var big = $('[data-big]', dance);
    var btn = $('[data-dance-btn]', dance);
    var Z = [0, 0];
    var S = 34;
    function frame(m, name, c) {
      var first = c < 2, second = c === 4 || c === 5;
      if (m === 0) {
        if (name === 'LL' || name === 'FR') return first ? [0, -S] : Z;
        return second ? [0, S] : Z;
      }
      if (name === 'LL' || name === 'FR') return first ? [-S, 0] : Z;
      return second ? [S, 0] : Z;
    }
    var timer = null, beat = 0;
    function apply(m, c) {
      Object.keys(shoes).forEach(function (name) {
        var s = shoes[name];
        var p = frame(m, name, c);
        var key = p[0] + ',' + p[1];
        s.el.style.transform = 'translate(' + (p[0] * s.sign) + 'px,' + (p[1] * s.sign) + 'px)';
        if (key !== s.last) s.el.classList.add('lift'); else s.el.classList.remove('lift');
        s.last = key;
      });
      counts.forEach(function (n, i) { n.classList.toggle('on', i === c); });
      if (big) big.textContent = String(c + 1);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      Object.keys(shoes).forEach(function (name) {
        shoes[name].el.style.transform = 'translate(0px,0px)';
        shoes[name].el.classList.remove('lift');
        shoes[name].last = '0,0';
      });
      counts.forEach(function (n) { n.classList.remove('on'); });
      if (big) big.textContent = '1';
      if (btn) btn.textContent = 'Dance the basic';
      beat = 0;
    }
    function play() {
      stop();
      if (btn) btn.textContent = 'Stop';
      apply(0, 0);
      beat = 1;
      timer = setInterval(function () {
        if (beat >= 16) { stop(); return; }
        apply(Math.floor(beat / 8), beat % 8);
        beat++;
      }, 440);
    }
    function toggle() { if (timer) stop(); else play(); }
    if (btn) btn.addEventListener('click', toggle);
    var floor = $('svg', dance);
    if (floor) floor.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  }
})();
