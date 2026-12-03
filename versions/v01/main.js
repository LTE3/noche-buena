/* Noche Buena v01 : La Mesa. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('is-hidden', document.hidden);
    if (document.hidden) { stopClock(); } else { startClock(); }
  });

  /* ---------- opening night: countdown and status ---------- */
  var openAt = new Date(NB.openingDate);
  var closeAt = new Date(NB.closingDate);
  var datesOk = !isNaN(openAt) && !isNaN(closeAt);

  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(openAt).replace(' at ', ', ') + ' ET';
    } catch (e) { return ''; }
  }
  function fmtOpenShort() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(openAt);
    } catch (e) { return ''; }
  }
  function setNum(el, v) {
    var t = String(v);
    if (el.textContent !== t) {
      el.textContent = t;
      if (!reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    }
  }
  function state() {
    var now = Date.now();
    if (!datesOk || now < openAt.getTime()) return 'before';
    if (now < closeAt.getTime()) return 'open';
    return 'after';
  }
  var cdEls = {};
  $$('[data-cd]').forEach(function (el) { cdEls[el.getAttribute('data-cd')] = el; });
  var cdWrap = $('[data-cd-wrap]');
  var cdLabel = $('[data-cd-label]');
  var openDate = $('[data-opendate]');
  var statusEl = $('[data-status]');
  var lastState = '';

  function tick() {
    var st = state();
    if (st === 'before') {
      var diff = Math.max(0, openAt.getTime() - Date.now());
      var s = Math.floor(diff / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(vals).forEach(function (k) { if (cdEls[k]) setNum(cdEls[k], vals[k]); });
    }
    if (st === lastState) return;
    lastState = st;
    if (cdWrap) cdWrap.hidden = st !== 'before';
    if (cdLabel) cdLabel.textContent = st === 'before' ? 'Opening Night' : st === 'open' ? 'Now Open' : 'See you next Navidad';
    if (openDate) {
      openDate.hidden = st !== 'before';
      if (st === 'before') openDate.innerHTML = 'Doors open <strong>' + fmtOpen() + '</strong>';
    }
    if (statusEl) {
      statusEl.textContent = st === 'before' ? 'Opening night ' + fmtOpenShort() : st === 'open' ? 'Now Open' : 'See you next Navidad';
    }
    markToday(st);
  }
  var clock = null;
  function startClock() { if (clock || !(cdWrap || statusEl)) return; tick(); clock = setInterval(tick, 1000); }
  function stopClock() { if (clock) { clearInterval(clock); clock = null; } }

  /* ---------- hours from config, with tonight marked while we are open ---------- */
  var hoursList = $('[data-hours]');
  var todayName = '';
  try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { /* none */ }
  function markToday(st) {
    if (!hoursList) return;
    $$('.hours-row', hoursList).forEach(function (row) {
      var on = st === 'open' && row.getAttribute('data-day') === todayName;
      row.classList.toggle('is-today', on);
      var pill = $('.tonight', row);
      if (on && !pill) {
        pill = document.createElement('span');
        pill.className = 'tonight';
        pill.textContent = 'Tonight';
        row.appendChild(pill);
      } else if (!on && pill) { pill.remove(); }
    });
  }
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.textContent = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      li.className = 'hours-row';
      li.setAttribute('data-day', h.day);
      var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var dots = document.createElement('span'); dots.className = 'dots';
      var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hoursList.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  startClock();
  if (!clock) tick();

  /* ---------- location from config ---------- */
  var venueEl = $('[data-venue]');
  if (venueEl && NB.venue) { venueEl.textContent = 'Hosted at '; var vs = document.createElement('strong'); vs.textContent = NB.venue; venueEl.appendChild(vs); venueEl.appendChild(document.createTextNode('.')); }
  var addrEl = $('[data-address]');
  if (addrEl && NB.address) addrEl.textContent = NB.address;
  var areaEl = $('[data-area]');
  if (areaEl && NB.area) areaEl.textContent = NB.area;
  var mapsEl = $('[data-maps]');
  var mapsSoon = $('[data-maps-soon]');
  if (mapsEl && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', mapsEl), go = $('[data-google]', mapsEl);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    mapsEl.hidden = false;
    if (mapsSoon) mapsSoon.hidden = true;
  }
  var igEl = $('[data-ig]');
  if (igEl && NB.instagram) { igEl.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igEl.hidden = false; }

  /* ---------- nav ---------- */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger && menu) {
    burger.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
    $$('[data-menu-link]', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('click', function (e) { if (menu.classList.contains('open') && !menu.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* ---------- scroll reveals: plates and cards settle onto the table ---------- */
  var settlers = $$('[data-settle]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    settlers.forEach(function (el) { io.observe(el); });
  } else {
    settlers.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- flags: poke a toothpick flag, read its name ---------- */
  var caption = $('[data-flag-caption]');
  $$('.flag').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (caption) caption.textContent = btn.getAttribute('data-name') || '';
      btn.classList.remove('poke'); void btn.offsetWidth; btn.classList.add('poke');
    });
    btn.addEventListener('animationend', function (e) { if (e.animationName === 'poke') btn.classList.remove('poke'); });
  });

  /* ---------- reserve: tap a place setting, the name card turns over ---------- */
  function flip(card, on, focusIt) {
    var front = $('.face--front', card), back = $('.face--back', card);
    if (!front || !back) return;
    card.classList.toggle('is-flipped', on);
    front.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { back.removeAttribute('inert'); front.setAttribute('inert', ''); }
    else { front.removeAttribute('inert'); back.setAttribute('inert', ''); }
    if (focusIt) {
      setTimeout(function () {
        var target = on ? ($('.btn', back) || $('[data-unflip]', back)) : front;
        if (target) target.focus({ preventScroll: true });
      }, reduce ? 0 : 120);
    }
  }
  $$('[data-card]').forEach(function (card) {
    var f = $('[data-flip]', card), u = $('[data-unflip]', card);
    if (f) f.addEventListener('click', function () { flip(card, true, true); });
    if (u) u.addEventListener('click', function () { flip(card, false, true); });
  });

  function showSoon(from, text) {
    var scope = from.closest('.face--back') || from.closest('article') || document;
    var soon = $('[data-soon]', scope);
    if (!soon) return;
    soon.textContent = text;
    soon.hidden = false;
  }

  // Table Reservation + Holiday Package
  $$('[data-book]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon.'); });
  });
  // Nav and hero Reserve links keep their #reserve anchor so people see all three place settings first.

  // Large parties + private parties inquire
  var largeCard = $('#large-setting [data-card]');
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var reserve = document.getElementById('reserve');
      if (reserve) reserve.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (a.hasAttribute('data-open-large') && largeCard) {
        setTimeout(function () { flip(largeCard, true, false); }, reduce ? 0 : 450);
      } else {
        showSoon(a, 'Email address coming soon.');
      }
    });
  });

  /* ---------- matchbook: strike a match ---------- */
  var mb = $('[data-matchbook]');
  var strike = $('[data-strike]');
  if (mb && strike) {
    strike.addEventListener('click', function () {
      var on = !mb.classList.contains('lit');
      mb.classList.toggle('lit', on);
      strike.setAttribute('aria-pressed', on ? 'true' : 'false');
      strike.textContent = on ? 'Blow it out' : 'Strike a match';
    });
  }
})();
