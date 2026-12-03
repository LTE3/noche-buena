/* Noche Buena v45: cigar-box label. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---- corner flourishes on every label ---- */
  $$('.label-in').forEach(function (el) {
    var svg = function (c) { return '<svg class="cn ' + c + '" viewBox="0 0 48 48" aria-hidden="true"><use href="#corner"/></svg>'; };
    el.insertAdjacentHTML('afterbegin', svg('cn-tl') + svg('cn-tr') + svg('cn-bl') + svg('cn-br'));
  });

  /* ---- moving light: scroll position drives gold sheen, medal glints and band highlights ---- */
  var lastP = -1, ticking = false;
  function light() {
    ticking = false;
    var h = Math.max(1, root.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, (window.pageYOffset || 0) / h));
    if (Math.abs(p - lastP) < 0.002) return;
    lastP = p;
    var s = root.style;
    s.setProperty('--sh', (p * 100).toFixed(1));
    s.setProperty('--sc', (p * 540).toFixed(1));
    s.setProperty('--sx', (-100 + p * 420).toFixed(1));
  }
  light();
  if (!reduce) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(light); }
    }, { passive: true });
  }

  /* ---- opening state + countdown ---- */
  var cd = $('[data-cd]');
  var openEls = $$('[data-opening]');
  var eyebrow = $('[data-eyebrow]');
  var timer = null;
  var dEl = $('[data-cd-d]'), hEl = $('[data-cd-h]'), mEl = $('[data-cd-m]'), sEl = $('[data-cd-s]');

  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  function tick() {
    var now = Date.now();
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var line = '', before = false;
    if (isNaN(open)) {
      line = 'Opening night coming soon';
    } else if (now < open) {
      before = true;
      line = 'Opening night: ' + fmtOpen(new Date(open));
      var left = Math.floor((open - now) / 1000);
      var d = Math.floor(left / 86400);
      var h = Math.floor((left % 86400) / 3600);
      var m = Math.floor((left % 3600) / 60);
      var s = left % 60;
      setText(dEl, pad2(d)); setText(hEl, pad2(h)); setText(mEl, pad2(m)); setText(sEl, pad2(s));
    } else if (!isNaN(close) && now >= close) {
      line = 'See you next Navidad';
    } else {
      line = 'Now Open';
    }
    openEls.forEach(function (el) { setText(el, line); });
    if (cd) cd.hidden = !before;
    if (eyebrow) eyebrow.hidden = !before;
    if (!before && timer) { clearInterval(timer); timer = null; }
  }
  function startTimer() {
    if (timer || !cd) return;
    timer = setInterval(tick, 1000);
  }
  tick();
  if (cd && cd.hidden === false) {
    startTimer();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else { tick(); if (!cd.hidden) startTimer(); }
    });
  }

  /* ---- hours from NB.hours ---- */
  var list = $('#hours-list');
  if (list && Array.isArray(NB.hours) && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    list.textContent = '';
    NB.hours.forEach(function (row) {
      var li = doc.createElement('li');
      var day = doc.createElement('span'); day.className = 'day'; day.textContent = row.day;
      var dots = doc.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var time = doc.createElement('span'); time.className = 'time'; time.textContent = row.time;
      li.appendChild(day); li.appendChild(dots); li.appendChild(time);
      if (row.day === today) {
        li.className = 'today';
        var tag = doc.createElement('span'); tag.className = 'today-tag'; tag.textContent = 'Tonight';
        li.insertBefore(tag, day.nextSibling);
      }
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---- holiday package bullets from config ---- */
  var pkg = $('#pkg-list');
  if (pkg && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pkg.textContent = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li'); li.textContent = t; pkg.appendChild(li);
    });
  }

  /* ---- reserve + inquire buttons ---- */
  function showState(a) {
    var host = a.closest('.band, .mini');
    var st = host && $('.band-state', host);
    if (!st) return false;
    st.hidden = false;
    return true;
  }
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    a.addEventListener('click', function (e) { if (showState(a)) e.preventDefault(); });
  });
  var email = NB.email || '';
  $$('[data-inquire]').forEach(function (a) {
    if (email) { a.setAttribute('href', 'mailto:' + email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function (e) { if (showState(a)) e.preventDefault(); });
  });

  /* ---- location ---- */
  var venue = $('[data-venue]');
  if (venue && NB.venue) venue.textContent = 'Hosted at ' + NB.venue;
  setText($('[data-area]'), NB.area || 'New York City');
  setText($('[data-address]'), NB.address || 'Address coming soon');
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps-apple]', maps), gg = $('[data-maps-google]', maps);
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
    ig.hidden = false;
  }

  /* ---- nav panel ---- */
  var burger = $('#burger'), panel = $('#panel');
  function setPanel(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setPanel(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setPanel(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setPanel(false); });
    doc.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) setPanel(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setPanel(false); });
  }

  /* ---- medals spin on tap ---- */
  var cap = $('#medal-cap');
  $$('.medal').forEach(function (m) {
    var inner = $('.medal-in', m);
    if (inner) inner.addEventListener('animationend', function () { inner.classList.remove('spin'); });
    m.addEventListener('click', function () {
      setText(cap, m.getAttribute('data-name') || '');
      if (reduce || !inner) return;
      inner.classList.remove('spin');
      void inner.offsetWidth;
      inner.classList.add('spin');
    });
  });

  /* ---- scroll reveals ---- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  root.dataset.ready = '1';
})();
