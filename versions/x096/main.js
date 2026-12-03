(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- phase of the run ---------- */
  function phase() {
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate), now = Date.now();
    if (isNaN(o)) return 'soon';
    if (now < o) return 'before';
    if (!isNaN(c) && now >= c) return 'after';
    return 'open';
  }
  function openDateText() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(NB.openingDate)) + ' ET';
    } catch (e) { return ''; }
  }

  /* ---------- countdown (splash) + status (home) ---------- */
  var cdWrap = $('[data-cd-wrap]');
  var cdMsg = $('[data-cd-msg]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var dateEl = $('[data-open-date]');
  var dateRow = $('[data-date-row]');
  var statusEl = $('[data-status]');
  var timer = null;

  function tick() {
    var p = phase();
    if (statusEl) {
      if (p === 'before') statusEl.textContent = 'Opening night: ' + openDateText();
      else if (p === 'open') statusEl.textContent = 'Now Open';
      else if (p === 'after') statusEl.textContent = 'See you next Navidad';
      else statusEl.textContent = 'Opening night coming soon';
    }
    if (dateEl) dateEl.textContent = p === 'before' ? openDateText() : '';
    if (dateRow) dateRow.hidden = p !== 'before';
    if (!cdWrap) return;
    if (p === 'before') {
      var diff = Math.max(0, Date.parse(NB.openingDate) - Date.now());
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (cdD) cdD.textContent = pad(d);
      if (cdH) cdH.textContent = pad(h);
      if (cdM) cdM.textContent = pad(m);
      if (cdS) {
        cdS.textContent = pad(s);
        if (!reduce) { cdS.classList.remove('tick'); void cdS.offsetWidth; cdS.classList.add('tick'); }
      }
      cdWrap.hidden = false;
      if (cdMsg) cdMsg.hidden = true;
    } else {
      cdWrap.hidden = true;
      if (cdMsg) {
        cdMsg.hidden = false;
        cdMsg.textContent = p === 'open' ? 'Now Open' : (p === 'after' ? 'See you next Navidad' : 'Opening night coming soon');
      }
    }
  }
  function startTimer() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  if (cdWrap || statusEl) {
    startTimer();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopTimer(); else startTimer();
    });
  }

  /* ---------- venetian blinds + pull cord (signature) ---------- */
  var blinds = $('[data-blinds]');
  var cord = $('[data-cord]');
  var pull = $('[data-pull]');
  var openVal = 0.72;

  function setOpen(v) {
    openVal = Math.max(0, Math.min(1, v));
    if (blinds) blinds.style.setProperty('--open', openVal.toFixed(3));
    if (pull) pull.setAttribute('aria-pressed', openVal > 0.5 ? 'true' : 'false');
  }
  if (blinds) {
    for (var k = 0; k < 14; k++) {
      var slat = document.createElement('i');
      slat.style.setProperty('--k', String(k));
      blinds.appendChild(slat);
    }
    setOpen(openVal);
  }
  function toggleBlinds() { setOpen(openVal > 0.5 ? 0.04 : 0.95); }

  if (blinds && pull && cord) {
    var drag = null;
    var handled = false;
    pull.addEventListener('pointerdown', function (e) {
      drag = { y: e.clientY, start: openVal, moved: false };
      try { pull.setPointerCapture(e.pointerId); } catch (err) {}
      blinds.classList.add('drag');
      cord.classList.add('held');
    });
    pull.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dy = Math.max(0, Math.min(64, e.clientY - drag.y));
      if (dy > 5) drag.moved = true;
      if (drag.moved) {
        var f = dy / 64;
        var target = drag.start > 0.5 ? drag.start + (0.04 - drag.start) * f : drag.start + (0.95 - drag.start) * f;
        setOpen(target);
        cord.style.setProperty('--pull', dy + 'px');
      }
    });
    var endDrag = function () {
      if (!drag) return;
      var moved = drag.moved, start = drag.start;
      drag = null;
      blinds.classList.remove('drag');
      cord.classList.remove('held');
      cord.style.setProperty('--pull', '0px');
      if (moved) { setOpen(openVal > 0.5 ? 0.95 : 0.04); }
      else { setOpen(start > 0.5 ? 0.04 : 0.95); }
      handled = true;
      setTimeout(function () { handled = false; }, 400);
    };
    pull.addEventListener('pointerup', endDrag);
    pull.addEventListener('pointercancel', endDrag);
    pull.addEventListener('click', function () {
      if (handled) { handled = false; return; }
      toggleBlinds();
    });
  }

  /* ---------- splash: clap, close the blinds, go in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      var slate = $('[data-slate]');
      if (slate) slate.classList.add('clap');
      setTimeout(function () { document.body.classList.add('leaving'); }, 160);
      setTimeout(function () { window.location.href = href; }, 640);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var card = btn.closest('article') || btn.parentNode;
    var note = card ? $('[data-soon]', card) : null;
    if (note) note.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
    } else {
      a.setAttribute('href', '#reserve');
      if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private event inquiry'));
    } else {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var res = document.getElementById('reserve');
        if (res && !a.closest('#reserve') && res.scrollIntoView) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        showSoon(a);
      });
    }
  });

  /* ---------- hours, venue, extras ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var day = document.createElement('span'); day.className = 'day'; day.textContent = h.day;
      var dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var time = document.createElement('span'); time.className = 'time'; time.textContent = h.time;
      li.appendChild(day); li.appendChild(dots); li.appendChild(time);
      if (h.day === today) { li.className = 'today'; }
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl) closedEl.textContent = NB.closedLine || '';

  var venueEl = $('[data-venue]'); if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  var addrEl = $('[data-address]'); if (addrEl) { addrEl.textContent = NB.address || ''; addrEl.hidden = !NB.address; }
  var areaEl = $('[data-area]'); if (areaEl) { areaEl.textContent = NB.area || ''; areaEl.hidden = !NB.area; }
  var apple = $('[data-apple]'), google = $('[data-google]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    if (apple) { apple.href = 'https://maps.apple.com/?q=' + q; apple.hidden = false; }
    if (google) { google.href = 'https://www.google.com/maps/search/?api=1&query=' + q; google.hidden = false; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- menu ---------- */
  var bar = $('[data-bar]'), btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(open) {
    if (!bar || !btn) return;
    bar.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (bar && btn && menu) {
    btn.addEventListener('click', function () { setMenu(!bar.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!bar.contains(e.target)) setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  window.__nbOk = true;
})();
