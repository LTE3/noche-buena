/* Noche Buena w03: the carousel turns as you scroll. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbok = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- opening state and countdown ---------- */
  var openAt = new Date(NB.openingDate || '');
  var closeAt = new Date(NB.closingDate || '');
  var hasDates = !isNaN(openAt.getTime());

  function fmtOpen(d) {
    try {
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' at ' + time;
    } catch (e) { return ''; }
  }

  function phase() {
    var now = Date.now();
    if (!hasDates || now < openAt.getTime()) return 'before';
    if (isNaN(closeAt.getTime()) || now < closeAt.getTime()) return 'open';
    return 'after';
  }

  var cdGrid = $('[data-cd-grid]');
  var cdMsg = $('[data-cd-msg]');
  var dateEl = $('[data-open-date]');
  var statusEl = $('[data-status]');
  var cd = {
    d: $('[data-cd-d]'), h: $('[data-cd-h]'), m: $('[data-cd-m]'), s: $('[data-cd-s]')
  };

  function tick() {
    var p = phase();
    if (cdGrid) cdGrid.hidden = (p !== 'before');
    if (cdMsg) {
      cdMsg.hidden = (p === 'before');
      if (p === 'open') cdMsg.textContent = 'Now Open';
      if (p === 'after') cdMsg.textContent = 'See you next Navidad';
    }
    if (dateEl) {
      if (p === 'before' && hasDates) dateEl.textContent = fmtOpen(openAt);
      else if (p === 'open') dateEl.textContent = 'La casa is open. Thursday to Sunday.';
      else if (p === 'after') dateEl.textContent = 'Feliz Navidad, New York.';
    }
    if (statusEl) {
      if (p === 'open') statusEl.textContent = 'Now Open';
      else if (p === 'after') statusEl.textContent = 'See you next Navidad';
      else if (hasDates) statusEl.textContent = 'Opening night ' + fmtOpen(openAt);
    }
    if (p === 'before' && hasDates && cd.d && cd.h && cd.m && cd.s) {
      var diff = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
      cd.d.textContent = pad(Math.floor(diff / 86400));
      cd.h.textContent = pad(Math.floor((diff % 86400) / 3600));
      cd.m.textContent = pad(Math.floor((diff % 3600) / 60));
      cd.s.textContent = pad(diff % 60);
    }
  }
  if (cdGrid || cdMsg || statusEl || dateEl) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- carousel turning: belts, poles and medallions follow the scroll ---------- */
  var belts = $$('[data-belt]');
  var lifts = $$('.pole .lift');
  var turners = $$('[data-turn]');
  var queued = false;

  function turn() {
    queued = false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    belts.forEach(function (b) {
      var tile = parseFloat(b.getAttribute('data-belt')) || 96;
      var sp = parseFloat(b.getAttribute('data-speed')) || 0.3;
      var off = (((y * sp) % tile) + tile) % tile;
      b.style.transform = 'translate3d(' + (-off).toFixed(1) + 'px,0,0)';
    });
    lifts.forEach(function (el, i) {
      var dy = Math.sin(y * 0.012 + i * 0.7) * 8;
      el.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0)';
    });
    turners.forEach(function (el) {
      el.style.transform = 'rotate(' + ((y * 0.2) % 360).toFixed(1) + 'deg)';
    });
  }
  function queueTurn() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(turn);
  }
  if (!reduce && (belts.length || lifts.length || turners.length)) {
    window.addEventListener('scroll', queueTurn, { passive: true });
    window.addEventListener('resize', queueTurn);
    turn();
  }

  /* ---------- nav menu ---------- */
  var burger = $('.burger');
  var menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 860) setMenu(false);
    });
  }

  /* ---------- tap a pole: the ride announcer ---------- */
  var announce = $('[data-announce]');
  var poleBtns = $$('.pole__btn');
  poleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentNode;
      poleBtns.forEach(function (b) { if (b.parentNode) b.parentNode.classList.remove('is-picked'); });
      // restart the animation if the same pole is tapped again
      void li.offsetWidth;
      li.classList.add('is-picked');
      if (announce) announce.textContent = 'Now boarding: ' + (btn.getAttribute('data-flag') || '');
    });
  });

  /* ---------- reserve and inquire buttons ---------- */
  function showSoon(a, e) {
    var id = a.getAttribute('data-soon-id');
    var note = id ? document.getElementById(id) : null;
    if (note) {
      if (e) e.preventDefault();
      note.hidden = false;
    }
  }
  $$('[data-reserve-link]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else {
      a.addEventListener('click', function (e) { showSoon(a, e); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) { showSoon(a, e); });
    }
  });

  /* ---------- hours, location, instagram ---------- */
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var day = document.createElement('span'); day.className = 'day'; day.textContent = h.day;
      var dots = document.createElement('span'); dots.className = 'dots';
      var time = document.createElement('span'); time.className = 'time'; time.textContent = h.time;
      li.appendChild(day); li.appendChild(dots); li.appendChild(time);
      if (today && h.day === today) {
        li.className = 'today';
        var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Today';
        day.appendChild(tag);
      }
      hoursList.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]', maps); if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    var gg = $('[data-google]', maps); if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var igWrap = $('[data-ig-wrap]');
  var ig = $('[data-ig]');
  if (igWrap && ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
    ig.textContent = '@' + NB.instagram;
    igWrap.hidden = false;
  }

  /* ---------- scroll reveals ---------- */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }
})();
