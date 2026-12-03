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

  /* ---------- hours ---------- */
  var hh = $('[data-hours]');
  if (hh && NB.hours && NB.hours.length) {
    hh.innerHTML = '';
    NB.hours.forEach(function (h) {
      var d = mk('div', 'day');
      d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#crown" fill="url(#gGold)"/><circle cx="50" cy="50" r="38" fill="url(#gRed)"/><text x="50" y="60" text-anchor="middle" class="cc"></text></svg><span></span>';
      $('text', d).textContent = String(h.day).slice(0, 3).toUpperCase();
      $('span', d).textContent = h.time;
      hh.appendChild(d);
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

  /* ---------- SIGNATURE: flip the crown caps ---------- */
  var caps = $$('.cap');
  function hop(c) {
    if (reduce) return;
    c.classList.remove('hop');
    void c.offsetWidth;
    c.classList.add('hop');
  }
  function setCap(c, up) {
    c.classList.toggle('up', up);
    hop(c);
  }
  caps.forEach(function (c) {
    c.addEventListener('click', function () { setCap(c, !c.classList.contains('up')); });
    c.addEventListener('animationend', function (e) { if (e.animationName === 'hop') c.classList.remove('hop'); });
  });
  var fa = $('[data-flipall]');
  if (fa && caps.length) {
    fa.addEventListener('click', function () {
      var anyDown = caps.some(function (c) { return !c.classList.contains('up'); });
      caps.forEach(function (c, i) {
        setTimeout(function () { setCap(c, anyDown); }, reduce ? 0 : i * 60);
      });
    });
  }

  /* ---------- splash: pop the big cap, then go in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      enter.classList.add('popping');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 520);
    });
  }
})();
