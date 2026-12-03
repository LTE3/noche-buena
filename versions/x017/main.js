/* Noche Buena x017: bar receipt. Shared by the entrance and home pages. */
(function () {
  'use strict';
  if (window.__nbFS) { clearTimeout(window.__nbFS); }
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- facts from config ---- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    if (NB[k]) { el.textContent = NB[k]; }
  });

  var today = $('[data-today]');
  if (today) {
    try {
      today.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: '2-digit', year: 'numeric'
      }).format(new Date()).replace(/,/g, '').toUpperCase();
    } catch (e) { /* keep static text */ }
  }

  /* ---- countdown ---- */
  var openT = Date.parse(NB.openingDate);
  var closeT = Date.parse(NB.closingDate);
  var cdWrap = $('[data-cd-wrap]');
  var cdMsgs = $$('[data-cd-msg]');
  var cdDate = $('[data-cd-date]');
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openT));
    } catch (e) { return ''; }
  }
  function setMsg(t) { cdMsgs.forEach(function (m) { m.textContent = t; m.hidden = !t; }); }
  function put(k, v) { if (cdEls[k]) { cdEls[k].textContent = v; } }
  function tick() {
    if (isNaN(openT)) { return; }
    var now = Date.now();
    if (now < openT) {
      var s = Math.floor((openT - now) / 1000);
      put('d', pad(Math.floor(s / 86400)));
      put('h', pad(Math.floor((s % 86400) / 3600)));
      put('m', pad(Math.floor((s % 3600) / 60)));
      put('s', pad(s % 60));
      if (cdWrap) { cdWrap.hidden = false; }
      setMsg('');
      if (cdDate) { cdDate.textContent = 'Opening night: ' + openLabel() + ' (New York time)'; }
    } else {
      if (cdWrap) { cdWrap.hidden = true; }
      setMsg(!isNaN(closeT) && now >= closeT ? 'See you next Navidad' : 'Now Open');
      if (cdDate) { cdDate.textContent = ''; }
    }
  }
  tick();
  setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); } });

  /* ---- hours, maps, instagram ---- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-map="apple"]', maps);
    var a2 = $('[data-map="google"]', maps);
    if (a1) { a1.href = 'https://maps.apple.com/?q=' + q; }
    if (a2) { a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var igl = $('[data-ig-link]');
    if (igl) { igl.href = 'https://instagram.com/' + NB.instagram; }
    ig.hidden = false;
  }

  /* ---- reserve buttons ---- */
  $$('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') {
      if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'); }
      return;
    }
    if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
      a.removeAttribute('target');
      return;
    }
    if (k === 'table' || k === 'package') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]');
        var note = card ? $('[data-soon]', card) : null;
        if (note) { note.hidden = false; }
      });
    }
  });

  /* ---- hamburger ---- */
  var tg = $('[data-nav-toggle]');
  var pn = $('[data-nav-panel]');
  function setNav(open) {
    if (!tg || !pn) { return; }
    pn.hidden = !open;
    tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    tg.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (tg && pn) {
    tg.addEventListener('click', function () { setNav(pn.hidden); });
    $$('a', pn).forEach(function (l) { l.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
    document.addEventListener('click', function (e) {
      if (!pn.hidden && !pn.contains(e.target) && !tg.contains(e.target)) { setNav(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) { setNav(false); } });
  }

  /* ---- signature: the receipt prints line by line, headings type out ---- */
  function typeIt(el) {
    if (reduce) { return; }
    var full = el.textContent;
    if (!full) { return; }
    el.setAttribute('aria-label', full);
    el.style.minHeight = el.offsetHeight + 'px';
    var i = 0;
    el.textContent = '';
    var timer = setInterval(function () {
      i += 1;
      el.textContent = full.slice(0, i) + (i < full.length ? '_' : '');
      if (i >= full.length) { clearInterval(timer); }
    }, 38);
  }
  var lines = $$('.ln');
  if ('IntersectionObserver' in window && lines.length) {
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var el = en.target;
        el.style.setProperty('--d', Math.min(k * 55, 440) + 'ms');
        k += 1;
        el.classList.add('in');
        io.unobserve(el);
        if (el.hasAttribute('data-type')) { setTimeout(function () { typeIt(el); }, 120); }
      });
    }, { threshold: 0.12 });
    lines.forEach(function (el) { io.observe(el); });
  } else {
    lines.forEach(function (el) { el.classList.add('in'); });
    document.documentElement.className += ' rv-off';
  }

  /* ---- flag stamps ---- */
  $$('.stamp').forEach(function (b) {
    b.addEventListener('click', function () {
      if (reduce) { return; }
      if (b.classList.contains('hit')) {
        b.classList.remove('hit');
        b.classList.add('hit2');
      } else {
        b.classList.remove('hit2');
        b.classList.add('hit');
      }
    });
  });

  /* ---- entrance: tear the slip off, then walk in ---- */
  var enter = $('[data-enter]');
  var slip = $('[data-slip]');
  if (enter && slip && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { return; }
      e.preventDefault();
      slip.classList.add('tear');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 480);
    });
  }
  window.addEventListener('pageshow', function () { if (slip) { slip.classList.remove('tear'); } });
})();
