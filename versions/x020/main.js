(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('ready');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- links driven by config ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]');
        var note = card ? $('[data-soon-note]', card) : null;
        if (note) note.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    a.hidden = false;
    a.setAttribute('href', a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
  });
  $$('[data-ig]').forEach(function (a) {
    if (NB.instagram) { a.hidden = false; a.setAttribute('href', 'https://instagram.com/' + NB.instagram); }
  });
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { pk.appendChild(mk('li', '', t)); });
  }

  /* ---------- hours (chalk rows) ---------- */
  var hh = $('[data-hours]');
  if (hh && NB.hours && NB.hours.length) {
    hh.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = mk('li');
      li.appendChild(mk('span', 'd', h.day));
      li.appendChild(mk('span', 'dots'));
      li.appendChild(mk('span', 't', h.time));
      hh.appendChild(li);
    });
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---------- countdown ---------- */
  var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
  var line = $('[data-state-line]');
  var cds = {};
  $$('[data-cd]').forEach(function (e) { cds[e.getAttribute('data-cd')] = e; });
  var dateStr = '';
  try {
    dateStr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(open));
  } catch (e) { dateStr = ''; }
  function tick() {
    var now = Date.now();
    var state = now < open ? 'before' : (now < close ? 'open' : 'closed');
    root.setAttribute('data-state', state);
    if (line) {
      line.textContent = state === 'before' ? 'Opening night' + (dateStr ? ': ' + dateStr : '') : (state === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    if (state === 'before') {
      var t = Math.max(0, Math.floor((open - now) / 1000));
      var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      for (var k in vals) { if (cds[k]) cds[k].textContent = pad(vals[k]); }
    }
  }
  tick();
  var timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearInterval(timer); } else { tick(); timer = setInterval(tick, 1000); }
  });

  /* ---------- menu ---------- */
  var mbtn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    document.body.classList.toggle('menu-open', o);
    if (mbtn) { mbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); mbtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
  }
  if (mbtn && menu) {
    mbtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('[data-rv]');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (e) { io.observe(e); });
    } else {
      rv.forEach(function (e) { e.classList.add('in'); });
    }
  }

  /* ---------- SIGNATURE: break the wax seals ---------- */
  var cells = $$('.cell');
  var timers = new Map();
  function setOpen(c, on, autoClose) {
    c.classList.toggle('open', on);
    if (timers.has(c)) { clearTimeout(timers.get(c)); timers.delete(c); }
    if (on && autoClose) {
      timers.set(c, setTimeout(function () { c.classList.remove('open'); timers.delete(c); }, 2800));
    }
  }
  cells.forEach(function (c) {
    c.addEventListener('click', function () { setOpen(c, !c.classList.contains('open'), true); });
  });
  var ca = $('[data-crackall]');
  if (ca && cells.length) {
    ca.addEventListener('click', function () {
      cells.forEach(function (c, i) {
        setTimeout(function () { setOpen(c, true, true); }, reduce ? 0 : i * 80);
      });
    });
  }

  /* ---------- splash: break the big seal, open the door ---------- */
  var door = $('[data-enter]');
  if (door) {
    door.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      door.classList.add('opening');
      var href = door.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 900);
    });
  }
})();
