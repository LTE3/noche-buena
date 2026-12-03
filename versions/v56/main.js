/* Noche Buena v56: red carpet premiere. Countdown, config wiring, stanchion parallax, camera flashes, rope gate. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var TZ = 'America/New_York';

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- countdown + status ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate).getTime() : NaN;
  var closeAt = NB.closingDate ? new Date(NB.closingDate).getTime() : NaN;
  var cdBox = $('[data-cd]');
  var statusEls = $$('[data-status]');
  var nums = {};
  $$('[data-u]').forEach(function (el) { nums[el.getAttribute('data-u')] = el; });
  var lastStatus = '';

  function fmtOpen() {
    try {
      var d = new Date(openAt);
      var day = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var tm = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' at ' + tm;
    } catch (e) { return ''; }
  }
  function setStatus(t) {
    if (t === lastStatus) return;
    lastStatus = t;
    statusEls.forEach(function (el) { el.textContent = t; });
  }
  function tick() {
    if (document.hidden) return;
    var now = Date.now();
    if (isNaN(openAt) || now >= openAt) {
      if (cdBox) cdBox.hidden = true;
      if (!isNaN(closeAt) && now >= closeAt) setStatus('See you next Navidad');
      else setStatus('Now Open');
      return;
    }
    var diff = openAt - now;
    var d = Math.floor(diff / 86400000);
    var h = Math.floor(diff / 3600000) % 24;
    var m = Math.floor(diff / 60000) % 60;
    var s = Math.floor(diff / 1000) % 60;
    if (cdBox) cdBox.hidden = false;
    if (nums.d) nums.d.textContent = pad(d);
    if (nums.h) nums.h.textContent = pad(h);
    if (nums.m) nums.m.textContent = pad(m);
    if (nums.s) nums.s.textContent = pad(s);
    var f = fmtOpen();
    setStatus('Opening night: ' + (f || 'coming soon'));
  }
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', tick);

  /* ---------- config-driven content ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (row) {
      var li = document.createElement('li');
      if (row.day === today) li.className = 'now';
      var d = document.createElement('span'); d.className = 'd'; d.textContent = row.day;
      var l = document.createElement('span'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 't'; t.textContent = row.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  var venueEl = $('[data-venue]'); if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  var areaEl = $('[data-area]'); if (areaEl && NB.area) areaEl.textContent = NB.area;
  var addrEl = $('[data-address]'); if (addrEl && NB.address) addrEl.textContent = NB.address;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a = $('[data-apple]', maps), g = $('[data-google]', maps);
    if (a) a.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (g) g.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var igA = $('a', ig);
    if (igA) igA.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
    ig.hidden = false;
  }
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (txt) {
      var li = document.createElement('li'); li.textContent = txt; pkg.appendChild(li);
    });
  }

  /* reserve buttons: same tab to NB.reserveUrl when set, else scroll to #reserve */
  $$('[data-reserve]').forEach(function (el) {
    if (NB.reserveUrl) el.setAttribute('href', NB.reserveUrl);
  });
  /* inquire buttons: mailto when email set, else an inline "opens soon" line */
  $$('[data-inquire]').forEach(function (el) {
    if (NB.email) {
      el.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'));
      el.setAttribute('data-mail', '1');
    }
  });
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-inquire]') : null;
    if (!el || el.getAttribute('data-mail')) return;
    e.preventDefault();
    var card = el.closest('[data-card]');
    var note = card ? $('[data-soon]', card) : null;
    if (note) note.hidden = false;
  });

  /* ---------- nav menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- scroll reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- parallax: stanchions pass by faster than the page, carpet bands slower ---------- */
  var posts = $$('[data-posts]');
  var bands = $('[data-bands]');
  var tile = 0, ticking = false;
  function measure() {
    var p = posts[0];
    tile = p ? p.offsetWidth * 4 : 0;
  }
  function paint() {
    ticking = false;
    var y = window.pageYOffset || 0;
    if (tile > 0) {
      var py = -((y * 1.25) % tile);
      posts.forEach(function (p) { p.style.transform = 'translate3d(0,' + py.toFixed(1) + 'px,0)'; });
    }
    if (bands) bands.style.transform = 'translate3d(0,' + (-((y * 0.6) % 120)).toFixed(1) + 'px,0)';
  }
  if (!reduce && (posts.length || bands)) {
    measure();
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    window.addEventListener('resize', function () { measure(); paint(); });
    paint();
  }

  /* ---------- camera flashes: random, subtle, capped ---------- */
  var fl = $('.flashes');
  var live = 0;
  function pop(x, y, small) {
    if (!fl || reduce || live >= 2) return;
    var f = document.createElement('div');
    f.className = 'flash' + (small ? ' sm' : '');
    f.style.left = x + 'px';
    f.style.top = y + 'px';
    live++;
    var done = false;
    function end() { if (done) return; done = true; live--; if (f.parentNode) f.parentNode.removeChild(f); }
    f.addEventListener('animationend', end);
    setTimeout(end, 900);
    fl.appendChild(f);
  }
  function randomPop() {
    var w = window.innerWidth, h = window.innerHeight;
    var left = Math.random() < 0.5;
    var x = left ? w * (0.03 + Math.random() * 0.21) : w * (0.76 + Math.random() * 0.21);
    var y = h * (0.12 + Math.random() * 0.76);
    pop(x, y, false);
  }
  function schedule() {
    setTimeout(function () {
      if (!document.hidden) randomPop();
      schedule();
    }, 3200 + Math.random() * 4800);
  }
  if (fl && !reduce) {
    setTimeout(schedule, 1800);
  }

  /* ---------- rope gate: unhooks on reserve / enter tap ---------- */
  var gateTimer = 0;
  function openGates() {
    root.classList.add('gate-open');
    clearTimeout(gateTimer);
    gateTimer = setTimeout(function () { root.classList.remove('gate-open'); }, 3600);
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-reserve],[data-enter]') : null;
    if (!a) return;
    openGates();
    pop(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, true);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    e.preventDefault();
    setTimeout(function () { window.location.href = href; }, reduce ? 0 : 420);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('gate-open');
  });
})();
