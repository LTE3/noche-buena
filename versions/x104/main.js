/* Noche Buena x104: treasure map. A star walks the dashed trail as you scroll; tap the X to dig. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown (splash seals, home status line) ---------- */
  var openAt = new Date(NB.openingDate || '').getTime();
  var closeAt = new Date(NB.closingDate || '').getTime();
  var cdWrap = $('[data-cd-wrap]');
  var cdMsg = $('[data-open-msg]');
  var openDate = $('[data-open-date]');
  var status = $('[data-status]');
  var units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  function fmtDate() {
    try {
      return new Date(openAt).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { return ''; }
  }
  function tick() {
    if (doc.hidden) return;
    var now = Date.now();
    if (isNaN(openAt)) { if (cdWrap) cdWrap.hidden = true; return; }
    if (now < openAt) {
      var t = Math.floor((openAt - now) / 1000);
      if (units.d) units.d.textContent = pad(Math.floor(t / 86400));
      if (units.h) units.h.textContent = pad(Math.floor(t % 86400 / 3600));
      if (units.m) units.m.textContent = pad(Math.floor(t % 3600 / 60));
      if (units.s) units.s.textContent = pad(t % 60);
      if (openDate) openDate.textContent = fmtDate();
      if (status) status.textContent = 'Opening night: ' + fmtDate();
    } else {
      var msg = (isNaN(closeAt) || now < closeAt) ? 'Now Open' : 'See you next Navidad';
      if (cdWrap) cdWrap.hidden = true;
      if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = msg; }
      if (status) status.textContent = msg;
    }
  }
  tick();
  setInterval(tick, 1000);
  doc.addEventListener('visibilitychange', function () {
    tick();
    doc.documentElement.classList.toggle('paused', doc.hidden);
  });

  /* ---------- splash: the X is the door ---------- */
  var sheet = $('[data-sheet]');
  var enter = $('[data-enter]');
  if (sheet && enter) {
    if (reduce) {
      $$('animate, animateMotion, set', sheet).forEach(function (n) { n.parentNode.removeChild(n); });
      var mp = $('.mmask', sheet); if (mp) mp.setAttribute('stroke-dashoffset', '0');
      var mk = $('.marker', sheet); if (mk) mk.setAttribute('opacity', '0');
    }
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      sheet.classList.add('digging');
      setTimeout(function () { window.location.href = href; }, 450);
    });
    window.addEventListener('pageshow', function () { sheet.classList.remove('digging'); });
  }
  clearTimeout(window.__nbf);
  if (!$('#hero')) return; // everything below is the home page

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  rvs.forEach(function (el) {
    var sibs = el.parentNode ? $$('.rv', el.parentNode) : [];
    el.style.setProperty('--i', Math.max(0, Math.min(sibs.indexOf(el), 4)));
  });
  function lightUp(el) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('lit'); }); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { lightUp(e.target); lo.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    $$('[data-lit]').forEach(function (el) { lo.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
    $$('[data-lit]').forEach(function (el) { el.classList.add('lit'); });
  }

  /* ---------- sparkles ---------- */
  function sparkle(x, y, n) {
    var box = $('[data-sparks]');
    if (!box || reduce) return;
    for (var i = 0; i < n; i++) {
      var s = doc.createElement('span');
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      var dist = 30 + Math.random() * 40;
      s.className = 'sp';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(a) * dist + 'px');
      box.appendChild(s);
      (function (node) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 950); })(s);
    }
  }

  /* ---------- flags get planted ---------- */
  $$('.pl').forEach(function (el) {
    el.addEventListener('click', function () {
      el.classList.remove('plant');
      void el.offsetWidth;
      el.classList.add('plant');
      var r = el.getBoundingClientRect();
      sparkle(r.left + 6, r.top + r.height * 0.4, 6);
    });
  });

  /* ---------- dig for the chest ---------- */
  var dig = $('[data-dig]');
  var digcap = $('[data-digcap]');
  if (dig) {
    dig.addEventListener('click', function () {
      var open = !dig.classList.contains('dug');
      dig.classList.toggle('dug', open);
      dig.setAttribute('aria-pressed', open ? 'true' : 'false');
      if (digcap) digcap.textContent = open ? 'Found it. La casa is waiting.' : 'Tap the X to dig';
      if (open) {
        var r = dig.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height * 0.45, 12);
      }
    });
  }

  /* ---------- facts from config ---------- */
  var venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = NB.venue;
  var area = $('[data-area]'); if (area && NB.area) area.textContent = NB.area;
  var addr = $('[data-address]'); if (addr && NB.address) addr.textContent = NB.address;
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var row = doc.createElement('div');
      var dt = doc.createElement('dt'); dt.textContent = h.day;
      var fill = doc.createElement('i');
      var dd = doc.createElement('dd'); dd.textContent = h.time;
      row.appendChild(dt); row.appendChild(fill); row.appendChild(dd);
      hoursEl.appendChild(row);
    });
  }
  var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pkg.appendChild(li); });
  }
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a = $('[data-apple]'), g = $('[data-google]');
    if (a) a.href = 'https://maps.apple.com/?q=' + q;
    if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { var il = $('[data-ig-link]'); if (il) il.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var card = btn.parentNode;
    var s = card ? $('.soon', card) : null;
    if (s) s.hidden = false;
  }
  $$('[data-reserve]').forEach(function (b) { if (NB.reserveUrl) b.href = NB.reserveUrl; });
  $$('[data-book]').forEach(function (b) {
    if (NB.reserveUrl) { b.href = NB.reserveUrl; return; }
    b.addEventListener('click', function (e) { e.preventDefault(); showSoon(b); });
  });
  $$('[data-inquire]').forEach(function (b) {
    if (NB.email) { b.href = 'mailto:' + NB.email; return; }
    b.addEventListener('click', function (e) { e.preventDefault(); showSoon(b); });
  });

  /* ---------- legend menu ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close the map legend' : 'Open the map legend');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- the trail ---------- */
  var map = $('[data-map]');
  var svg = $('[data-trail]');
  var T = null; // built trail state
  var STAR = 'M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z';
  function buildTrail() {
    if (!map || !svg) return;
    var pins = $$('[data-pin]', map);
    if (pins.length < 2) return;
    var W = map.clientWidth, H = map.clientHeight;
    if (!W || !H) return;
    var mr = map.getBoundingClientRect();
    var pts = pins.map(function (p) {
      var r = p.getBoundingClientRect();
      return { x: r.left - mr.left + r.width / 2, y: r.top - mr.top + r.height / 2, el: p };
    });
    var d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var A = pts[i - 1], B = pts[i], dy = B.y - A.y;
      d += ' C' + A.x.toFixed(1) + ' ' + (A.y + dy * 0.42).toFixed(1) + ' ' + B.x.toFixed(1) + ' ' + (B.y - dy * 0.42).toFixed(1) + ' ' + B.x.toFixed(1) + ' ' + B.y.toFixed(1);
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML =
      '<defs><mask id="tmask" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
      '<path class="mp" d="' + d + '" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round"/></mask></defs>' +
      '<path class="ghost" d="' + d + '"/>' +
      '<path class="bright" d="' + d + '" mask="url(#tmask)"/>' +
      '<g class="mk"><circle r="17" fill="rgba(255,227,161,.3)"/><path class="star" d="' + STAR + '" fill="#ffe9ae" stroke="#b9852b" stroke-width="1"/></g>';
    var mp = $('.mp', svg), mk = $('.mk', svg);
    if (!mp || !mp.getTotalLength) return;
    var L = mp.getTotalLength(), N = 240, samples = [];
    for (var k = 0; k <= N; k++) { var pt = mp.getPointAtLength(L * k / N); samples.push({ x: pt.x, y: pt.y }); }
    mp.style.strokeDasharray = L + ' ' + L;
    T = { pts: pts, mp: mp, mk: mk, L: L, N: N, samples: samples };
    update();
  }
  function update() {
    if (!T) return;
    var mr = map.getBoundingClientRect();
    var line = window.innerHeight * 0.62 - mr.top;
    var idx = T.N;
    if (!reduce) {
      var lo = 0, hi = T.N;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (T.samples[mid].y < line) lo = mid + 1; else hi = mid;
      }
      idx = lo;
    }
    var s = T.samples[idx];
    T.mp.style.strokeDashoffset = String(T.L - T.L * idx / T.N);
    T.mk.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ')');
    T.pts.forEach(function (p) { p.el.classList.toggle('reached', reduce || line >= p.y - 2); });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); }
  }, { passive: true });
  var rt;
  function later() { clearTimeout(rt); rt = setTimeout(buildTrail, 150); }
  window.addEventListener('resize', later);
  window.addEventListener('load', buildTrail);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(later);
  if ('ResizeObserver' in window && map) { new ResizeObserver(later).observe(map); }
  buildTrail();
})();
