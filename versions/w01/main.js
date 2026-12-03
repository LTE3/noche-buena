/* Noche Buena - La Rocola concept. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* pause ambient loops when the tab is hidden */
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('hidden-tab', doc.hidden);
  });

  /* ---------- bubbles in the light tubes ---------- */
  $$('.tube').forEach(function (tube, ti) {
    for (var k = 0; k < 7; k++) {
      var b = doc.createElement('i');
      b.style.setProperty('--d', '-' + (((k * 0.83 + ti * 0.41) % 4.2) + 0.1).toFixed(2) + 's');
      b.style.setProperty('--t', (3.4 + ((k * 7 + ti * 3) % 5) * 0.3).toFixed(1) + 's');
      b.style.setProperty('--s', (4 + ((k * 5 + ti * 3) % 5)) + 'px');
      b.style.setProperty('--x', (((k * 37 + ti * 11) % 5) - 2) * 1.4 + 'px');
      tube.appendChild(b);
    }
  });

  /* ---------- countdown (both pages) ---------- */
  function initCountdown() {
    var wraps = $$('[data-cd-wrap]');
    var stats = $$('[data-cd-status]');
    if (!wraps.length && !stats.length) { return; }
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    function fmt(d, opt) {
      try {
        opt.timeZone = 'America/New_York';
        return new Intl.DateTimeFormat('en-US', opt).format(d);
      } catch (e) { return ''; }
    }
    var cells = {};
    $$('[data-cd]').forEach(function (el) { cells[el.getAttribute('data-cd')] = el; });
    function setCell(key, val) {
      var el = cells[key];
      if (!el) { return; }
      var txt = (val < 10 ? '0' : '') + val;
      if (el.textContent !== txt) {
        el.textContent = txt;
        if (!reduce) {
          el.classList.remove('f');
          void el.offsetWidth;
          el.classList.add('f');
        }
      }
    }
    function tick() {
      var now = Date.now();
      var state = now < open.getTime() ? 'before' : (!isNaN(close.getTime()) && now >= close.getTime() ? 'after' : 'open');
      wraps.forEach(function (w) { w.hidden = state !== 'before'; });
      var line;
      if (state === 'before') {
        line = fmt(open, { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + fmt(open, { hour: 'numeric', minute: '2-digit' });
      } else if (state === 'open') {
        line = 'Now Open';
      } else {
        line = 'See you next Navidad';
      }
      stats.forEach(function (s) { s.textContent = line; });
      if (state === 'before') {
        var diff = Math.max(0, Math.floor((open.getTime() - now) / 1000));
        setCell('d', Math.floor(diff / 86400));
        setCell('h', Math.floor(diff % 86400 / 3600));
        setCell('m', Math.floor(diff % 3600 / 60));
        setCell('s', diff % 60);
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) { tick(); } }, 1000);
  }
  try { initCountdown(); } catch (e) { /* countdown is optional */ }

  /* ---------- scroll reveals ---------- */
  function initReveals() {
    var items = $$('.rv, .fl');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- home page only from here ---------- */
  if (!doc.body.classList.contains('home')) { return; }

  /* hours + closed line from config */
  function initHours() {
    var list = $('#hours-list');
    if (list && Object.prototype.toString.call(NB.hours) === '[object Array]' && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h, i) {
        var li = doc.createElement('li');
        li.className = 'fl';
        li.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
        var a = doc.createElement('span'); a.className = 'hc'; a.textContent = 'D' + (i + 1);
        var b = doc.createElement('span'); b.className = 'hd'; b.textContent = h.day;
        var c = doc.createElement('span'); c.className = 'ht'; c.textContent = h.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        list.appendChild(li);
      });
    }
    var closed = $('#closed');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  }

  /* location + map buttons + instagram */
  function initFacts() {
    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var a = $('[data-address]'); if (a && NB.address) { a.textContent = NB.address; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var q = NB.mapsQuery;
    var ap = $('[data-map="apple"]');
    var gg = $('[data-map="google"]');
    if (q) {
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); ap.hidden = false; }
      if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); gg.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
    var pkg = $('#pkg-list');
    if (pkg && Object.prototype.toString.call(NB.packageIncludes) === '[object Array]' && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = doc.createElement('li');
        li.textContent = t;
        pkg.appendChild(li);
      });
    }
  }

  /* reserve + inquire buttons */
  function showSoon(btn) {
    var card = btn.closest('[data-card]');
    var soon = card ? $('.soon', card) : null;
    if (soon) { soon.hidden = false; }
  }
  function initButtons() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
      } else if (a.hasAttribute('data-card-btn')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
  }

  /* menu */
  function initMenu() {
    var burger = $('.burger');
    var menu = $('#menu');
    if (!burger || !menu) { return; }
    var links = $$('a', menu);
    function set(open) {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      links.forEach(function (l) { l.tabIndex = open ? 0 : -1; });
    }
    burger.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    links.forEach(function (l) { l.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) { set(false); } });
  }

  /* reserve cards: tap a record and it rises out of the changer */
  function initChanger() {
    var cards = $$('.rcard');
    cards.forEach(function (c) {
      c.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) { return; }
        var was = c.classList.contains('picked');
        cards.forEach(function (o) { o.classList.remove('picked'); });
        if (!was) { c.classList.add('picked'); }
      });
    });
  }

  /* ---------- signature: press a flag, the arm picks a record, the strip flips ---------- */
  var SONGS = [
    { c: 'A1', n: 'Dominican Republic', g: 'Merengue & bachata' },
    { c: 'A2', n: 'Puerto Rico', g: 'Bomba y plena' },
    { c: 'A3', n: 'Cuba', g: 'Son cubano' },
    { c: 'A4', n: 'Jamaica', g: 'Reggae & ska' },
    { c: 'A5', n: 'Colombia', g: 'Cumbia' },
    { c: 'A6', n: 'Mexico', g: 'Mariachi & ranchera' },
    { c: 'A7', n: 'Venezuela', g: 'Gaita & joropo' },
    { c: 'A8', n: 'Honduras', g: 'Punta' },
    { c: 'A9', n: 'El Salvador', g: 'Cumbia salvadoreña' }
  ];
  var LABS = [['#B3122B', '#F8E9CC'], ['#E5B04B', '#2A0A0C'], ['#F8E9CC', '#8E0E22']];

  function initJukebox() {
    var keys = $$('.key');
    var cab = $('#cab');
    var player = $('#player');
    var strip = $('#strip');
    var s1 = $('#s1');
    var s2 = $('#s2');
    var labtx = $('#labtx');
    if (!keys.length || !player || !strip || !s1 || !s2) { return; }
    var token = 0;
    var hotTimer = 0;

    function pick(i) {
      var s = SONGS[i];
      if (!s) { return; }
      token += 1;
      var t = token;
      keys.forEach(function (k, j) {
        k.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        k.classList.remove('nudge');
      });
      player.classList.add('lift');
      if (cab) {
        cab.classList.add('hot');
        clearTimeout(hotTimer);
        hotTimer = setTimeout(function () { cab.classList.remove('hot'); }, 1900);
      }
      strip.classList.add('out');
      setTimeout(function () {
        if (t !== token) { return; }
        var lab = LABS[i % 3];
        player.style.setProperty('--lab', lab[0]);
        player.style.setProperty('--labtx', lab[1]);
        if (labtx) { labtx.textContent = s.c; }
        s1.textContent = s.c + ' · NOW PLAYING';
        s2.textContent = s.n + ' · ' + s.g;
        strip.classList.remove('out');
      }, reduce ? 0 : 200);
      setTimeout(function () {
        if (t === token) { player.classList.remove('lift'); }
      }, reduce ? 0 : 560);
    }

    keys.forEach(function (k, i) {
      k.addEventListener('click', function () { pick(i); });
    });

    /* a chase of lights over the nine buttons, once, to say "press me" */
    if (!reduce) {
      setTimeout(function () {
        keys.forEach(function (k, j) {
          setTimeout(function () {
            k.classList.add('lit');
            setTimeout(function () { k.classList.remove('lit'); }, 240);
          }, j * 90);
        });
      }, 1100);
    }
  }

  var steps = [initHours, initFacts, initButtons, initMenu, initChanger, initJukebox, initReveals];
  steps.forEach(function (fn) {
    try { fn(); } catch (e) { /* keep the rest of the page alive */ }
  });
})();
