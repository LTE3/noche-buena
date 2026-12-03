/* Noche Buena v32 : El Sello. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.__nbReady = true;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- opening phase ---------- */
  function phase(now) {
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o) || now < o) return 'before';
    if (!isNaN(c) && now >= c) return 'closed';
    return 'open';
  }
  function openingText() {
    try {
      var d = new Date(NB.openingDate);
      if (isNaN(d.getTime())) return '';
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' at ' + time + ' ET';
    } catch (e) { return ''; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown (entrance) ---------- */
  var cdBox = $('[data-countdown]');
  var timer = null;
  function tick() {
    var now = Date.now();
    var ph = phase(now);
    if (cdBox) {
      $$('[data-before]', cdBox).forEach(function (el) { el.hidden = ph !== 'before'; });
      var open = $('[data-state="open"]', cdBox);
      var closed = $('[data-state="closed"]', cdBox);
      if (open) open.hidden = ph !== 'open';
      if (closed) closed.hidden = ph !== 'closed';
      if (ph === 'before') {
        var left = Math.max(0, Date.parse(NB.openingDate) - now);
        var s = Math.floor(left / 1000);
        var vals = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
        Object.keys(vals).forEach(function (k) {
          var el = $('[data-cd="' + k + '"]', cdBox);
          if (el) el.textContent = k === 'd' && vals.d > 99 ? String(vals.d) : pad(vals[k]);
        });
      }
    }
    var status = $('[data-status]');
    if (status) {
      if (ph === 'before') status.textContent = 'Opening night: ' + openingText();
      else if (ph === 'open') status.textContent = 'Now Open';
      else status.textContent = 'See you next Navidad';
    }
  }
  var dateEl = $('[data-opening-date]');
  if (dateEl) dateEl.textContent = openingText();
  if (cdBox || $('[data-status]')) {
    tick();
    var startTimer = function () { if (!timer) timer = setInterval(tick, 1000); };
    var stopTimer = function () { if (timer) { clearInterval(timer); timer = null; } };
    startTimer();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stopTimer(); else { tick(); startTimer(); }
    });
  }

  /* ---------- entrance: break the seal ---------- */
  var splash = $('[data-splash]');
  var enters = $$('[data-enter]');
  var entering = false;
  if (splash && enters.length) {
    enters.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
        e.preventDefault();
        if (entering) return;
        entering = true;
        var href = a.getAttribute('href') || 'home/';
        if (reduce) { window.location.href = href; return; }
        splash.classList.add('is-opening');
        setTimeout(function () { doc.body.classList.add('leaving'); }, 900);
        setTimeout(function () { window.location.href = href; }, 1180);
      });
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        entering = false;
        splash.classList.remove('is-opening');
        doc.body.classList.remove('leaving');
      }
    });
  }

  /* ---------- nav ---------- */
  var toggle = $('[data-nav-toggle]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!menu.classList.contains('open'));
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- facts from config ---------- */
  $$('[data-reserve-link]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });

  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.textContent = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var dots = doc.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var t = doc.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hoursList.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var venueEl = $('[data-venue]');
  if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  var addrEl = $('[data-address]');
  if (addrEl && NB.address) addrEl.textContent = NB.address;
  var areaEl = $('[data-area]');
  if (areaEl && NB.area) areaEl.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-instagram]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://www.instagram.com/' + String(NB.instagram).replace(/^@/, ''));
    ig.hidden = false;
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var card = btn.closest('.rcard');
    var soon = card && $('.soon', card);
    if (soon) soon.hidden = false;
  }
  $$('[data-reserve-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-reserve-btn');
      if (kind === 'email') {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena large party inquiry'); return; }
        showSoon(btn); return;
      }
      if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
      showSoon(btn);
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (NB.email) return;
      var card = $('[data-card="large"]');
      var soon = card && $('.soon', card);
      if (soon) soon.hidden = false;
    });
  });

  /* ---------- reveals ---------- */
  var revealEls = $$('.rv, .rsvp');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- foil sheen follows the scroll ---------- */
  var foils = $$('.foil:not(.foil-auto), .rule');
  var ticking = false;
  function sheen() {
    ticking = false;
    var vh = window.innerHeight || 800;
    foils.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) return;
      var p = (vh - (r.top + r.height / 2)) / (vh * 0.95);
      p = Math.max(0, Math.min(1, p));
      el.style.setProperty('--sx', (100 - p * 100).toFixed(1) + '%');
    });
  }
  function queueSheen() { if (!ticking) { ticking = true; window.requestAnimationFrame(sheen); } }
  if (foils.length && !reduce) {
    sheen();
    window.addEventListener('scroll', queueSheen, { passive: true });
    window.addEventListener('resize', queueSheen);
  }
})();
