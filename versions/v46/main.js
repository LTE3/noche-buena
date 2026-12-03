/* Noche Buena v46: salon wall. Frames tilt, straighten with scroll, light up, swing on tap. */
(function () {
  'use strict';
  window.__nb = 1;
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }

  /* ---------- SVG sprite: gradients + the four carved corner ornaments ---------- */
  var sprite =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".3" stop-color="#f0c35f"/><stop offset=".6" stop-color="#b27a28"/><stop offset=".82" stop-color="#f6d77f"/><stop offset="1" stop-color="#8a5614"/></linearGradient>' +
    '<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98a32"/><stop offset=".5" stop-color="#7a4f12"/><stop offset="1" stop-color="#d9a03c"/></linearGradient>' +
    '<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0283a"/><stop offset="1" stop-color="#7a0b17"/></linearGradient>' +
    '</defs>' +
    /* A: shell fan */
    '<symbol id="cA" viewBox="0 0 48 48">' +
    '<path d="M1 1H46A45 45 0 0 1 1 46Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".8"/>' +
    '<path d="M1 1L43.8 14.9M1 1L37.4 27.4M1 1L27.5 37.4M1 1L14.9 43.8" stroke="#5b370a" stroke-width="1" fill="none"/>' +
    '<g fill="url(#gg)" stroke="#5b370a" stroke-width=".7"><circle cx="41.5" cy="7.4" r="4.5"/><circle cx="37.5" cy="19.6" r="4.5"/><circle cx="30" cy="30" r="4.5"/><circle cx="19.6" cy="37.5" r="4.5"/><circle cx="7.4" cy="41.5" r="4.5"/></g>' +
    '<circle cx="9" cy="9" r="5.5" fill="url(#gd)" stroke="#fff0b0" stroke-width=".8"/><circle cx="9" cy="9" r="2" fill="#7a0b17"/>' +
    '</symbol>' +
    /* B: scrolling acanthus */
    '<symbol id="cB" viewBox="0 0 48 48">' +
    '<g fill="none" stroke="url(#gg)" stroke-width="4.5" stroke-linecap="round"><path d="M4 5C22 3 38 8 42 22C44 32 34 36 31 29C29 24 34 21 37 24"/><path d="M5 4C3 22 8 38 22 42C32 44 36 34 29 31C24 29 21 34 24 37"/></g>' +
    '<g fill="none" stroke="#5b370a" stroke-width=".6" opacity=".7"><path d="M4 5C22 3 38 8 42 22"/><path d="M5 4C3 22 8 38 22 42"/></g>' +
    '<path d="M17 9C21 15 27 15 29 11C25 7 21 6 17 9Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/>' +
    '<path d="M9 17C15 21 15 27 11 29C7 25 6 21 9 17Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/>' +
    '<circle cx="10" cy="10" r="6.5" fill="url(#gg)" stroke="#5b370a" stroke-width=".8"/><circle cx="10" cy="10" r="2.4" fill="#7a0b17"/>' +
    '</symbol>' +
    /* C: rosette with leaves */
    '<symbol id="cC" viewBox="0 0 48 48">' +
    '<circle cx="14" cy="14" r="12.5" fill="url(#gg)" stroke="#5b370a" stroke-width=".8"/>' +
    '<g fill="url(#gd)" stroke="#fff0b0" stroke-width=".5"><circle cx="22" cy="14" r="3.6"/><circle cx="19.7" cy="19.7" r="3.6"/><circle cx="14" cy="22" r="3.6"/><circle cx="8.3" cy="19.7" r="3.6"/><circle cx="6" cy="14" r="3.6"/><circle cx="8.3" cy="8.3" r="3.6"/><circle cx="14" cy="6" r="3.6"/><circle cx="19.7" cy="8.3" r="3.6"/></g>' +
    '<circle cx="14" cy="14" r="4.4" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/><circle cx="14" cy="14" r="1.7" fill="#7a0b17"/>' +
    '<path d="M28 4C36 4 42 8 44 14C38 12 32 10 28 4Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/>' +
    '<path d="M4 28C4 36 8 42 14 44C12 38 10 32 4 28Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/>' +
    '</symbol>' +
    /* D: cartouche with lozenges */
    '<symbol id="cD" viewBox="0 0 48 48">' +
    '<path d="M1 1H38C33 8 26 10 21 14C16 18 14 24 10 31C7 36 4 38 1 38Z" fill="url(#gg)" stroke="#5b370a" stroke-width=".8"/>' +
    '<path d="M6 6H28C22 10 16 13 12 18C9 22 8 26 6 30Z" fill="url(#gd)" opacity=".55"/>' +
    '<circle cx="11" cy="11" r="4.2" fill="url(#gg)" stroke="#5b370a" stroke-width=".7"/><circle cx="11" cy="11" r="1.5" fill="#7a0b17"/>' +
    '<path d="M42 2l4 4-4 4-4-4z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/><path d="M2 42l4 4-4 4" fill="none"/><path d="M6 38l4 4-4 4-4-4z" fill="url(#gg)" stroke="#5b370a" stroke-width=".6"/>' +
    '</symbol></svg>';
  if (doc.body) doc.body.insertAdjacentHTML('afterbegin', sprite);

  /* ---------- time helpers ---------- */
  function fmtOpen(ms) {
    try {
      var d = new Date(ms);
      var a = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var b = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return a + ' at ' + b;
    } catch (e) { return ''; }
  }
  function fmtShort(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(ms));
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- countdown + status ---------- */
  var cdWrap = $('[data-cd-wrap]');
  var cdLabel = $('[data-cd-label]');
  var msgs = $$('[data-open-msg]');
  var stats = $$('[data-status]');
  var cdEls = {};
  $$('[data-cd]').forEach(function (el) { cdEls[el.getAttribute('data-cd')] = el; });

  function tick() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    var state = 'open';
    if (!isNaN(o) && now < o) state = 'before';
    else if (!isNaN(c) && now >= c) state = 'after';
    if (cdWrap) cdWrap.hidden = state !== 'before';
    if (cdLabel) cdLabel.hidden = state !== 'before';
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      Object.keys(cdEls).forEach(function (k) { if (cdEls[k]) cdEls[k].textContent = k === 'd' ? String(v.d) : pad(v[k]); });
    }
    var text = state === 'before' ? fmtOpen(o) : state === 'open' ? 'Now Open' : 'See you next Navidad';
    msgs.forEach(function (m) { if (m.textContent !== text) m.textContent = text; });
    stats.forEach(function (m) {
      var t = state === 'before' ? 'Opening night: ' + fmtShort(o) : text;
      if (m.textContent !== t) m.textContent = t;
    });
  }
  tick();
  setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });

  /* ---------- flags: nine small framed pieces ---------- */
  var tilts = [-3, 2.4, -1.8, 3, -2.6, 1.6, -3.2, 2.2, -1.4];
  var flagGrid = $('[data-flags]');
  if (flagGrid && NB.flags && NB.flags.length) {
    var base = flagGrid.getAttribute('data-base') || '';
    var html = '';
    NB.flags.forEach(function (f, i) {
      html += '<figure class="hang sm ea" data-tilt="' + tilts[i % tilts.length] + '" style="--d:' + (430 + i * 45) + 'ms">' +
        '<div class="swing"><div class="frame sm p' + ((i % 9) + 1) + ' g' + ((i % 4) + 1) + '">' +
        '<div class="mat"><img src="' + base + esc(f.code) + '.' + esc(f.ext) + '" alt="' + esc(f.name) + '" width="300" height="200" decoding="async"></div>' +
        '</div></div></figure>';
    });
    flagGrid.innerHTML = html;
    var cap = $('[data-flag-cap]');
    if (cap) cap.textContent = NB.flags.map(function (f) { return f.name; }).join(' • ');
  }

  /* ---------- hours ---------- */
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    hoursList.innerHTML = NB.hours.map(function (h) {
      var isToday = h.day === today;
      return '<li' + (isToday ? ' class="today"' : '') + '><span class="d">' + esc(h.day) + (isToday ? '<em class="tag">Today</em>' : '') +
        '</span><i class="dots" aria-hidden="true"></i><span class="t">' + esc(h.time) + '</span></li>';
    }).join('');
  }
  var closed = $('[data-closed]');
  if (closed) closed.textContent = NB.closedLine || '';

  /* ---------- location ---------- */
  var venue = $('[data-venue]');
  if (venue) venue.textContent = NB.venue || '';
  var addr = $('[data-address]');
  if (addr) addr.textContent = NB.address || '';
  var area = $('[data-area]');
  if (area) area.textContent = NB.area || '';
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var iga = $('a', ig);
    if (iga) { iga.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------- reserve + inquire buttons ---------- */
  function soonFor(el) {
    var card = el.closest('[data-card]');
    return card ? $('[data-soon]', card) : $('#hero-soon');
  }
  function say(el, txt) {
    if (!el) return;
    el.textContent = txt;
    el.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      say(soonFor(a), 'Reservations open soon');
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    if (a.closest('#reserve')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        say(soonFor(a), 'Inquiries open soon');
      });
    }
  });

  /* ---------- menu ---------- */
  var menuBtn = $('.menu-btn');
  var panel = $('#panel');
  function setMenu(open) {
    if (!menuBtn || !panel) return;
    panel.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn && panel) {
    menuBtn.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- decorate every hanging frame ---------- */
  function decorate(h) {
    if (h.__d) return;
    var swing = $('.swing', h), fr = $('.frame', h), mat = $('.mat', h);
    if (!swing || !fr || !mat) return;
    h.__d = 1;
    swing.insertAdjacentHTML('afterbegin',
      '<svg class="wire" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M12 24L50 3L88 24" vector-effect="non-scaling-stroke"/></svg><i class="nail" aria-hidden="true"></i>');
    mat.insertAdjacentHTML('afterbegin', '<i class="glow" aria-hidden="true"></i>');
    fr.insertAdjacentHTML('beforeend', '<i class="plight" aria-hidden="true"></i>');
    var c = fr.getAttribute('data-c');
    if (c) {
      (fr.getAttribute('data-corners') || 'tl,tr,bl,br').split(',').forEach(function (p) {
        fr.insertAdjacentHTML('beforeend', '<svg class="cn ' + p + '" viewBox="0 0 48 48" aria-hidden="true"><use href="#' + c + '"/></svg>');
      });
    }
    if (!reduce) h.style.rotate = (parseFloat(h.getAttribute('data-tilt')) || 0) + 'deg';
  }
  var hangs = $$('.hang');
  hangs.forEach(decorate);

  /* ---------- scroll: tilt straightens toward the middle, lights switch on ---------- */
  var vis = [];
  var ticking = false;
  function update() {
    ticking = false;
    if (reduce) return;
    var vh = window.innerHeight || 800;
    vis.forEach(function (h) {
      var r = h.getBoundingClientRect();
      var k = Math.min(1, Math.abs(r.top + r.height / 2 - vh * 0.5) / (vh * 0.6));
      var t = parseFloat(h.getAttribute('data-tilt')) || 0;
      h.style.rotate = (t * k).toFixed(2) + 'deg';
    });
  }
  function req() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }

  var reveals = $$('.rv');
  function showAll() {
    hangs.forEach(function (h) { h.classList.add('lit'); });
    reveals.forEach(function (r) { r.classList.add('in'); });
  }
  var splash = doc.body && doc.body.classList.contains('splash');
  if (!('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var t = en.target;
        if (en.isIntersecting) {
          if (t.classList.contains('rv')) t.classList.add('in');
          if (t.classList.contains('hang')) {
            if (vis.indexOf(t) < 0) vis.push(t);
            var delay = splash ? 700 : 0;
            if (reduce) t.classList.add('lit');
            else setTimeout(function () { t.classList.add('lit'); }, delay);
          }
        } else if (t.classList.contains('hang')) {
          var i = vis.indexOf(t);
          if (i >= 0) vis.splice(i, 1);
        }
      });
      req();
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    hangs.forEach(function (h) { io.observe(h); });
    reveals.forEach(function (r) { if (!r.classList.contains('hang')) io.observe(r); });
  }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);

  /* ---------- tap a frame: it swings on its nail ---------- */
  doc.addEventListener('click', function (e) {
    if (reduce) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('a,button')) return;
    var f = t.closest('.frame,.plaque');
    if (!f) return;
    var h = f.closest('.hang');
    var sw = h && $('.swing', h);
    if (!sw) return;
    sw.classList.remove('swinging');
    void sw.offsetWidth;
    sw.classList.add('swinging');
  });
  doc.addEventListener('animationend', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('swinging') && e.animationName === 'swing') {
      e.target.classList.remove('swinging');
    }
  });
})();
