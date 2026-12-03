/* Noche Buena v15 "Lujo Editorial": shared by the splash and the home page. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nb = 1; // tells the head fail-safe that this script ran

  var NB = window.NB || {};
  var root = document.documentElement;
  var body = document.body;
  var assets = body.getAttribute('data-assets') || '../../assets/';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- entrance: the split slides into place, then the lines rise ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('ready'); });
  });

  /* ---------- scroll reveals (once) ---------- */
  var targets = $$('[data-reveal], .rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- reserve / inquire wiring ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private party inquiry'); }
  });
  $$('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if ((act === 'table' || act === 'package') && NB.reserveUrl) {
        window.open(NB.reserveUrl, '_blank', 'noopener');
        return;
      }
      if (act === 'large' && NB.email) {
        window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena large party inquiry');
        return;
      }
      var msg = btn.parentNode.querySelector('.soon');
      if (msg) msg.hidden = false;
    });
  });

  /* ---------- facts from shared/config.js ---------- */
  var fl = $('[data-flags]');
  if (fl && NB.flags && NB.flags.length) {
    fl.innerHTML = '';
    NB.flags.forEach(function (f) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = assets + 'flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 88; img.height = 59;
      li.appendChild(img);
      fl.appendChild(li);
    });
  }

  var hrs = $('[data-hours]');
  if (hrs && NB.hours && NB.hours.length) {
    hrs.innerHTML = '';
    NB.hours.forEach(function (h) {
      var row = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = h.day;
      var dd = document.createElement('dd'); dd.textContent = h.time;
      row.appendChild(dt); row.appendChild(dd);
      hrs.appendChild(row);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  var venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = NB.venue;
  var addr = $('[data-address]'); if (addr && NB.address) addr.textContent = NB.address;

  var maps = $('[data-maps]'), nomap = $('[data-nomap]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    if (maps) {
      maps.hidden = false;
      $('[data-map="apple"]', maps).href = 'https://maps.apple.com/?q=' + q;
      $('[data-map="google"]', maps).href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    }
    if (nomap) nomap.hidden = true;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram);
    ig.hidden = false;
  }

  /* ---------- countdown / status ---------- */
  var cd = $('[data-cd]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var status = $('[data-status]');
  var units = {};
  $$('[data-u]').forEach(function (n) { units[n.getAttribute('data-u')] = n; });

  var openAt = Date.parse(NB.openingDate);
  var closeAt = Date.parse(NB.closingDate);

  function phase(now) {
    if (isNaN(openAt) || now < openAt) return 'pre';
    if (!isNaN(closeAt) && now >= closeAt) return 'closed';
    return 'open';
  }
  function openingText() {
    if (isNaN(openAt)) return 'Date to be announced';
    var d = new Date(openAt);
    var day = d.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
    var time = d.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).replace(':00', '');
    return day + ' at ' + time + ' ET';
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function put(key, val) { if (units[key] && units[key].textContent !== val) units[key].textContent = val; }

  var lastPhase = '';
  function render() {
    var now = Date.now();
    var p = phase(now);
    if (p !== lastPhase) {
      lastPhase = p;
      if (cd) cd.hidden = (p !== 'pre');
      if (cdLabel) cdLabel.textContent = p === 'pre' ? 'Opening Night' : (p === 'open' ? 'Now Open' : 'See you next Navidad');
      if (cdDate) {
        cdDate.textContent = p === 'pre' ? openingText() : (p === 'open' ? 'Feliz Navidad, la casa is open.' : 'Gracias, familia.');
      }
      if (status) {
        status.textContent = p === 'pre' ? 'Opening night: ' + openingText() : (p === 'open' ? 'Now Open' : 'See you next Navidad');
      }
    }
    if (p === 'pre' && !isNaN(openAt)) {
      var diff = Math.max(0, openAt - now);
      put('d', pad(Math.floor(diff / 864e5)));
      put('h', pad(Math.floor(diff / 36e5) % 24));
      put('m', pad(Math.floor(diff / 6e4) % 60));
      put('s', pad(Math.floor(diff / 1e3) % 60));
    }
    return p;
  }

  var timer = null;
  function startClock() {
    if (render() === 'pre' && cd && !timer) timer = setInterval(render, 1000);
  }
  function stopClock() { clearInterval(timer); timer = null; }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopClock(); else startClock();
  });
  startClock();

  /* ---------- mobile menu ---------- */
  var btn = $('#menuBtn');
  var nav = $('#menu');
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) setMenu(false);
    });
    var mq = window.matchMedia('(min-width: 860px)');
    var onMq = function () { if (mq.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }
})();
