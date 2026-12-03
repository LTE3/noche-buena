/* Noche Buena w15: menu, cloche, tassel. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nb = 1;

  var NB = window.NB || {};
  var doc = document;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TZ = 'America/New_York';

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function fmtOpening(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  /* ---------- opening state ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  function phase() {
    var now = Date.now();
    if (closeAt && !isNaN(closeAt) && now >= closeAt.getTime()) return 'closed';
    if (openAt && !isNaN(openAt) && now >= openAt.getTime()) return 'open';
    return 'before';
  }

  /* ---------- countdown (splash) ---------- */
  var cdWrap = $('[data-cd-wrap]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdTimer = null;

  function tickCountdown() {
    var p = phase();
    if (p !== 'before') {
      if (cdWrap) cdWrap.hidden = true;
      if (cdLabel) cdLabel.textContent = p === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdDate) cdDate.textContent = p === 'open' ? 'Feliz Navidad, la casa is open.' : '';
      stopCountdown();
      return;
    }
    if (cdWrap) cdWrap.hidden = false;
    if (cdLabel) cdLabel.textContent = 'Opening Night';
    if (cdDate && openAt) cdDate.textContent = fmtOpening(openAt);
    var diff = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
    var vals = {
      d: Math.floor(diff / 86400),
      h: Math.floor((diff % 86400) / 3600),
      m: Math.floor((diff % 3600) / 60),
      s: diff % 60
    };
    $$('[data-cd]').forEach(function (el) {
      var k = el.getAttribute('data-cd');
      el.textContent = pad(vals[k] || 0);
    });
  }
  function startCountdown() {
    if (cdTimer || !cdWrap || !openAt) return;
    tickCountdown();
    cdTimer = setInterval(tickCountdown, 1000);
  }
  function stopCountdown() {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  }
  if (cdWrap) {
    startCountdown();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stopCountdown(); else if (phase() === 'before') startCountdown();
    });
  }

  /* ---------- splash: cover opens, then in ---------- */
  var enter = $('#enter');
  var book = $('#book');
  if (enter && book) {
    var going = false;
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (going) return;
      going = true;
      book.classList.add('opening');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 900);
    });
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { going = false; book.classList.remove('opening'); }
    });
  }

  /* ---------- home: status line ---------- */
  var status = $('[data-status]');
  if (status && openAt) {
    var p0 = phase();
    if (p0 === 'before') status.textContent = 'Opening Night: ' + fmtOpening(openAt);
    else if (p0 === 'open') status.textContent = 'Now Open';
    else status.textContent = 'See you next Navidad';
  }

  /* ---------- hours + location from config ---------- */
  var hoursList = $('[data-hours]');
  if (hoursList && Array.isArray(NB.hours) && NB.hours.length) {
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var a = doc.createElement('span'); a.className = 'l-name'; a.textContent = h.day;
      var b = doc.createElement('span'); b.className = 'l-dots';
      var c = doc.createElement('span'); c.className = 'l-end'; c.textContent = h.time;
      li.appendChild(a); li.appendChild(b); li.appendChild(c);
      hoursList.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  var venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = NB.venue;
  var addr = $('[data-address]'); if (addr && NB.address) addr.textContent = NB.address;
  var area = $('[data-area]'); if (area && NB.area) area.textContent = NB.area;

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var instaWrap = $('[data-insta-wrap]'), insta = $('[data-insta]');
  if (instaWrap && insta && NB.instagram) {
    insta.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    instaWrap.hidden = false;
  }

  var pkg = $('[data-package]');
  if (pkg && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li'); li.textContent = t; pkg.appendChild(li);
    });
  }

  /* ---------- reserve + inquire buttons ---------- */
  function showSoon(btn) {
    var card = btn.closest('[data-card]');
    var note = card ? $('.soon', card) : null;
    if (note) note.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.closest('[data-card]')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else if (a.closest('[data-card]')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  /* ---------- nav panel ---------- */
  var navBtn = $('#navBtn'), panel = $('#navPanel');
  function setNav(open) {
    if (!navBtn || !panel) return;
    panel.hidden = !open;
    navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    navBtn.classList.toggle('open', open);
  }
  if (navBtn && panel) {
    navBtn.addEventListener('click', function () { setNav(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    doc.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !navBtn.contains(e.target)) setNav(false);
    });
  }

  /* ---------- page turns (reveals) ---------- */
  var turns = $$('.turn');
  var ioCalls = 0;
  function showAll() { turns.forEach(function (el) { el.classList.add('in'); }); }
  if (turns.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        ioCalls++;
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      turns.forEach(function (el) { io.observe(el); });
      setTimeout(function () { if (!ioCalls) showAll(); }, 3000);
    }
  }

  /* ---------- the cloche ---------- */
  var stage = $('#stage'), clocheBtn = $('#clocheBtn');
  var cap = $('#clocheCap'), sub = $('#clocheSub');
  if (stage && clocheBtn) {
    var autoDone = false, liftTimer = null;
    var setLift = function (on) {
      stage.classList.toggle('lifted', on);
      clocheBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (cap) cap.textContent = on ? 'Cover again' : 'Lift the cloche';
      if (sub) sub.textContent = on ? 'Buen provecho. Choose your place.' : 'Toca para destapar';
    };
    clocheBtn.addEventListener('click', function () {
      autoDone = true;
      setLift(!stage.classList.contains('lifted'));
    });
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !autoDone) {
            clearTimeout(liftTimer);
            liftTimer = setTimeout(function () {
              if (!autoDone) { autoDone = true; setLift(true); }
            }, reduce ? 0 : 650);
          } else {
            clearTimeout(liftTimer);
          }
        });
      }, { threshold: 0.7 });
      cio.observe(clocheBtn);
    }
  }

  /* ---------- the tassel ---------- */
  var tassel = $('#tassel');
  var kicker = $('.tassel-kick', tassel || doc);
  if (tassel && kicker && !reduce) {
    var lastY = window.pageYOffset || 0, raf = 0, idle = null, pending = 0;
    var apply = function () {
      raf = 0;
      kicker.style.setProperty('--kick', pending.toFixed(1) + 'deg');
    };
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      var v = y - lastY;
      lastY = y;
      pending = Math.max(-16, Math.min(16, v * -0.5));
      if (!raf) raf = requestAnimationFrame(apply);
      clearTimeout(idle);
      idle = setTimeout(function () { pending = 0; apply(); }, 140);
    }, { passive: true });
    tassel.addEventListener('click', function () {
      pending = 22; apply();
      setTimeout(function () { pending = 0; apply(); }, 180);
    });
  }
})();
