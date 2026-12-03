/* Noche Buena x103: illuminated manuscript. Vines draw, gold glints, initials sparkle. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- vines ---------- */
  function seg(i) {
    var d = (i * 0.09).toFixed(2) + 's';
    var st = 'fill="none" stroke="url(#gg)" stroke-width="1.8" stroke-linecap="round"';
    return '<g transform="translate(0,' + (i * 120) + ')" style="--d:' + d + '">' +
      '<path class="st" pathLength="1" ' + st + ' d="M14 0C4 20 4 40 14 60S24 100 14 120"/>' +
      '<path class="st" pathLength="1" ' + st + ' d="M14 60C20 55 26 58 25 64C24 69 18 68 19 64"/>' +
      '<path class="lf" fill="#2f6b3f" stroke="url(#gg)" stroke-width=".6" d="M9 34C1 30 2 21 11 20C12 27 12 31 9 34Z"/>' +
      '<path class="lf" fill="#2f6b3f" stroke="url(#gg)" stroke-width=".6" d="M19 92C27 88 26 79 17 78C16 85 16 89 19 92Z"/>' +
      '<circle class="bry" cx="19" cy="64" r="2.8" fill="#c4182f" stroke="url(#gg)" stroke-width=".8"/></g>';
  }
  function buildVines() {
    $$('[data-vine]').forEach(function (el) {
      var h = el.clientHeight;
      if (!h || Math.abs(h - (el._vh || 0)) < 60) return;
      el._vh = h;
      var n = Math.ceil(h / 120), s = '';
      for (var i = 0; i < n; i++) s += seg(i);
      el.innerHTML = '<svg width="28" height="' + (n * 120) + '" viewBox="0 0 28 ' + (n * 120) + '" aria-hidden="true" focusable="false">' + s + '</svg>';
    });
  }
  buildVines();
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildVines, 200); });
  window.addEventListener('load', buildVines);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(buildVines);

  function lightUp(el) {
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('lit'); }); });
  }
  $$('[data-lit]').forEach(function (el) { setTimeout(function () { lightUp(el); }, 350); });

  /* ---------- reveals + folio lighting ---------- */
  var rvs = $$('.rv');
  rvs.forEach(function (el) {
    var sibs = el.parentNode ? $$('.rv', el.parentNode) : [];
    var idx = sibs.indexOf(el);
    el.style.setProperty('--i', Math.max(0, Math.min(idx, 5)));
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { lightUp(e.target); fo.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    $$('.folio').forEach(function (el) { if (!el.hasAttribute('data-lit')) fo.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
    $$('.folio').forEach(function (el) { el.classList.add('lit'); });
  }
  clearTimeout(window.__nbf);

  /* ---------- tap to illuminate ---------- */
  function sparkle(el) {
    var box = $('[data-sparks]');
    if (!box || reduce) return;
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 9; i++) {
      var s = doc.createElement('span');
      var a = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
      var dist = 34 + Math.random() * 34;
      s.className = 'sp';
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      s.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(a) * dist + 'px');
      box.appendChild(s);
      (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 950); })(s);
    }
  }
  function glint(el) {
    el.classList.remove('glint');
    void el.offsetWidth;
    el.classList.add('glint');
  }
  $$('[data-ini]').forEach(function (el) {
    el.addEventListener('click', function () { glint(el); sparkle(el); });
  });
  $$('.flag').forEach(function (el) {
    el.addEventListener('click', function () { glint(el); sparkle($('.fr', el) || el); });
  });

  /* ---------- countdown ---------- */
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
      var open = isNaN(closeAt) || now < closeAt;
      var msg = open ? 'Now Open' : 'See you next Navidad';
      if (cdWrap) cdWrap.hidden = true;
      if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = msg; }
      if (status) status.textContent = msg;
    }
  }
  tick();
  setInterval(tick, 1000);
  doc.addEventListener('visibilitychange', tick);

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  var book = $('[data-book]');
  if (enter && book) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      book.classList.add('opening');
      setTimeout(function () { window.location.href = href; }, 480);
    });
    window.addEventListener('pageshow', function () { book.classList.remove('opening'); });
  }
  if (!$('#hero')) return; // everything below is home only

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

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- ribbon: which folio are we on ---------- */
  var ribbon = $('[data-ribbon]');
  var folios = $$('[data-fol]');
  var ticking = false;
  function whichFolio() {
    ticking = false;
    if (!ribbon) return;
    var line = window.innerHeight * 0.4, cur = 'I';
    folios.forEach(function (f) {
      var r = f.getBoundingClientRect();
      if (r.top <= line) cur = f.getAttribute('data-fol');
    });
    if (ribbon.textContent !== cur) ribbon.textContent = cur;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(whichFolio); } }, { passive: true });
  whichFolio();
})();
