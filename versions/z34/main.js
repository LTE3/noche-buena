/* Noche Buena z34: stained glass. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- the window lights up pane by pane; tap it to light it again ---- */
  var wins = $$('.win');
  setTimeout(function () { wins.forEach(function (w) { w.classList.add('on'); }); }, 90);
  $$('[data-relight]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var w = $('.win', btn);
      if (!w) return;
      w.classList.remove('on');
      setTimeout(function () { w.classList.add('on'); }, reduce ? 0 : 420);
    });
  });

  /* ---- tap a letter of the wordmark and it hops ---- */
  $$('.wm b').forEach(function (b) {
    b.addEventListener('click', function () {
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
    });
  });

  /* ---- countdown and status ---- */
  var openAt = Date.parse(NB.openingDate);
  var closeAt = Date.parse(NB.closingDate);
  var cd = $('[data-cd]');
  var cdNote = $('[data-cd-note]');
  var status = $('[data-status]');
  var timer = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(openAt));
    } catch (e) { return ''; }
  }
  function tick() {
    var now = Date.now();
    var before = isNaN(openAt) || now < openAt;
    var over = !isNaN(closeAt) && now >= closeAt;
    var text;
    if (before) {
      text = isNaN(openAt) ? 'Opening night to be announced' : 'Opening night: ' + openLabel() + ' (New York time)';
      if (cd && !isNaN(openAt)) {
        cd.hidden = false;
        var t = Math.max(0, Math.floor((openAt - now) / 1000));
        var d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
        var set = function (sel, v) { var el = $(sel, cd); if (el) el.textContent = v; };
        set('[data-d]', pad(d)); set('[data-h]', pad(h)); set('[data-m]', pad(m)); set('[data-s]', pad(s));
      } else if (cd) { cd.hidden = true; }
      if (status) status.textContent = isNaN(openAt) ? 'Thursday to Sunday • Holiday 2026' : 'Opens ' + openLabel();
    } else {
      if (cd) cd.hidden = true;
      text = over ? 'See you next Navidad' : 'Now Open';
      if (status) status.textContent = text;
    }
    if (cdNote) cdNote.textContent = text;
  }
  function startTimer() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  if (cd || cdNote || status) {
    startTimer();
    document.addEventListener('visibilitychange', function () { document.hidden ? stopTimer() : startTimer(); });
  }

  /* ---- menu ---- */
  var nav = $('.nav');
  var burger = $('.burger');
  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (nav && burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('.panel a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
  }

  /* ---- reveals, section lighting, scroll spy ---- */
  var rv = $$('.rv');
  var secs = $$('[data-sec]');
  var strip = $$('.strip i');
  function stripFor(id) { return strip.filter(function (i) { return i.getAttribute('data-for') === id; })[0]; }
  function setActive(id) {
    strip.forEach(function (i) { i.classList.toggle('on', i.getAttribute('data-for') === id); });
  }
  var hero = $('#hero');
  if (hero) { hero.classList.add('lit'); var hs = stripFor('hero'); if (hs) hs.classList.add('seen'); setActive('hero'); }

  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { rio.observe(el); });

    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('lit');
          var st = stripFor(e.target.id);
          if (st) st.classList.add('seen');
          lio.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    secs.forEach(function (s) { lio.observe(s); });

    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
    secs.forEach(function (s) { sio.observe(s); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
    secs.forEach(function (s) { s.classList.add('lit'); });
  }

  /* ---- hours and location from shared/config.js ---- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.textContent = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var area = $('[data-area]'); if (area && NB.area) area.textContent = NB.area;
  var venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = NB.venue;
  var addr = $('[data-address]'); if (addr && NB.address) addr.textContent = NB.address;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  var igWrap = $('[data-ig-wrap]'), ig = $('[data-ig]');
  if (NB.instagram && igWrap && ig) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igWrap.hidden = false; }

  /* ---- reserve and inquire buttons ---- */
  function showMsg(a) {
    var box = a.closest ? a.closest('[data-box]') : null;
    var m = box ? $('[data-msg]', box) : null;
    if (!m) return false;
    m.hidden = false;
    return true;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) { if (showMsg(a)) e.preventDefault(); });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (e) { if (showMsg(a)) e.preventDefault(); });
  });
})();
