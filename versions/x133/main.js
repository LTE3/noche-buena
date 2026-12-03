/* Noche Buena x133: carriage ride. Splash + home share this file. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbT); } catch (e) {}
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- countdown / status ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var openOk = !isNaN(openAt.getTime()), closeOk = !isNaN(closeAt.getTime());
  var cd = { d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]') };
  var whenEls = $$('[data-when]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setAll(list, v) { list.forEach(function (el) { el.textContent = v; }); }
  function fmtDate() {
    if (!openOk) return 'Opening night coming soon';
    try {
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt);
      return day + ' at ' + time;
    } catch (e) { return 'Opening night coming soon'; }
  }
  $$('[data-open-date]').forEach(function (el) { el.textContent = fmtDate(); });
  var lastState = '';
  function tick() {
    var now = Date.now();
    var state = 'before';
    if (openOk && now >= openAt.getTime()) state = (closeOk && now >= closeAt.getTime()) ? 'after' : 'open';
    if (state !== lastState) {
      lastState = state;
      whenEls.forEach(function (el) { el.hidden = el.getAttribute('data-when') !== state; });
    }
    if (state === 'before' && openOk) {
      var left = Math.max(0, Math.floor((openAt.getTime() - now) / 1000));
      setAll(cd.d, pad(Math.floor(left / 86400)));
      setAll(cd.h, pad(Math.floor(left % 86400 / 3600)));
      setAll(cd.m, pad(Math.floor(left % 3600 / 60)));
      setAll(cd.s, pad(left % 60));
    }
  }
  tick();
  if (cd.s.length) setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- facts from config ---------- */
  $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'day'; a.textContent = h.day;
      var b = document.createElement('span'); b.className = 'dots';
      var c = document.createElement('span'); c.className = 'time'; c.textContent = h.time;
      li.appendChild(a); li.appendChild(b); li.appendChild(c);
      hoursList.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-instagram]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = 'Instagram @' + NB.instagram; ig.hidden = false; }

  /* ---------- reserve wiring ---------- */
  function showSoon(btn) {
    var wrap = btn.parentNode;
    var note = wrap ? $('.soon', wrap) : null;
    if (note) note.hidden = !note.hidden;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  /* ---------- splash: drive off, then enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      root.classList.add('leaving');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 650);
    });
  }

  /* ---------- home only below ---------- */
  var burger = $('.burger'), panel = $('#panel');
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.hidden = !open;
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (burger.getAttribute('aria-expanded') === 'true' && !panel.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* reveals */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* flags: tap to swing and name */
  var cap = $('[data-flagcap]');
  $$('.fl').forEach(function (f) {
    f.addEventListener('click', function () {
      if (cap) cap.textContent = f.getAttribute('data-name') || '';
      f.classList.remove('tap');
      void f.offsetWidth;
      f.classList.add('tap');
    });
    f.addEventListener('animationend', function (e) { if (e.animationName === 'wag' && f.classList.contains('tap')) f.classList.remove('tap'); });
  });

  /* carriage: tap to trot faster, hop and shout */
  var car = $('[data-carriage]'), road = $('#road'), dashT = 0;
  var carSvg = car ? $('.carriage', car) : null;
  if (car && road && carSvg) {
    car.addEventListener('click', function () {
      road.classList.remove('dash'); carSvg.classList.remove('hop');
      void road.offsetWidth;
      road.classList.add('dash'); carSvg.classList.add('hop');
      clearTimeout(dashT);
      dashT = setTimeout(function () { road.classList.remove('dash'); carSvg.classList.remove('hop'); }, 2500);
    });
  }

  /* route: the carriage on the header rail follows the scroll and lights each stop */
  var route = $('.route'), carr = $('.route .carr'), trail = $('.route .trail'), track = $('.route .track');
  var stops = $$('.route .stop');
  var W = 0, maxScroll = 1, ticking = false;
  function measure() {
    if (!route || !track) return;
    W = Math.max(0, track.clientWidth - 26);
    maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    stops.forEach(function (s) {
      var sec = document.getElementById(s.getAttribute('data-for'));
      if (!sec) return;
      var y = sec.getBoundingClientRect().top + (window.pageYOffset || 0);
      var r = Math.min(1, Math.max(0.02, (y - window.innerHeight * 0.3) / maxScroll));
      s.setAttribute('data-r', String(r));
      s.style.left = (13 + r * W) + 'px';
    });
    paint();
  }
  function paint() {
    ticking = false;
    if (!route || !carr || !trail) return;
    var p = Math.min(1, Math.max(0, (window.pageYOffset || 0) / maxScroll));
    carr.style.transform = 'translate3d(' + (p * W).toFixed(1) + 'px,0,0)';
    trail.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    stops.forEach(function (s) {
      s.classList.toggle('lit', p + 0.001 >= parseFloat(s.getAttribute('data-r') || '2'));
    });
  }
  if (route) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    setTimeout(measure, 600);
    measure();
  }
})();
