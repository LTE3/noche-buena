/* Noche Buena x135: eclipse. Shared by the entrance page and home. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- opening state + countdown ---------- */
  function state() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o) || now < o) { return 'before'; }
    if (!isNaN(c) && now >= c) { return 'after'; }
    return 'open';
  }
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function setText(sel, v) { var el = $(sel); if (el) { el.textContent = String(v); } }

  var cd = $('[data-cd]');
  var nowEl = $('[data-now]');
  var statusEls = $$('[data-status]');
  function tick() {
    var s = state();
    if (cd) { cd.hidden = (s !== 'before'); }
    if (s === 'before') {
      var t = Math.max(0, Math.floor((Date.parse(NB.openingDate) - Date.now()) / 1000));
      setText('[data-cd-d]', Math.floor(t / 86400));
      setText('[data-cd-h]', Math.floor((t % 86400) / 3600));
      setText('[data-cd-m]', Math.floor((t % 3600) / 60));
      setText('[data-cd-s]', t % 60);
    }
    if (nowEl) {
      nowEl.hidden = (s === 'before');
      nowEl.textContent = (s === 'open') ? 'Now Open' : 'See you next Navidad';
    }
    var txt = (s === 'before') ? ('Opening night, ' + fmtOpen()) : (s === 'open') ? 'Now Open' : 'See you next Navidad';
    statusEls.forEach(function (el) {
      if (el.closest && el.closest('.sp') && s !== 'before') { el.textContent = ''; return; }
      el.textContent = txt;
    });
  }
  tick();
  setInterval(function () { if (!doc.hidden) { tick(); } }, 1000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { tick(); } });

  /* ---------- the moon: drag the dark disc to uncover the sun ---------- */
  var disc = $('[data-disc]');
  var lit = $('[data-lit]');
  var moonX = 0, startX = 0, dragging = false, resetT = 0;
  function maxMove() { return disc ? disc.offsetWidth * 0.72 : 0; }
  function moveMoon(v) {
    if (!disc) { return; }
    var m = maxMove();
    moonX = Math.max(-m, Math.min(m, v));
    disc.style.transform = 'translate3d(' + moonX.toFixed(1) + 'px,0,0)';
    if (lit && m > 0) { lit.style.opacity = (Math.abs(moonX) / m).toFixed(3); }
  }
  function releaseMoon() {
    if (!disc) { return; }
    disc.classList.add('snap');
    moveMoon(0);
  }
  function stopHint() { if (disc) { disc.classList.remove('hint'); } }
  if (disc) {
    disc.addEventListener('pointerdown', function (e) {
      stopHint();
      clearTimeout(resetT);
      dragging = true;
      startX = e.clientX - moonX;
      disc.classList.remove('snap');
      try { disc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    disc.addEventListener('pointermove', function (e) {
      if (!dragging) { return; }
      moveMoon(e.clientX - startX);
    });
    function up() { if (dragging) { dragging = false; releaseMoon(); } }
    disc.addEventListener('pointerup', up);
    disc.addEventListener('pointercancel', up);
    disc.addEventListener('lostpointercapture', up);
  }
  var moonBtn = $('[data-moon]');
  if (moonBtn && disc) {
    moonBtn.addEventListener('click', function () {
      stopHint();
      clearTimeout(resetT);
      disc.classList.add('snap');
      moveMoon(maxMove());
      resetT = setTimeout(releaseMoon, reduce ? 600 : 1500);
    });
  }

  /* ---------- flags: tap one to read its name ---------- */
  var cap = $('[data-cap]');
  var flags = $$('[data-flag]');
  var capDefault = cap ? cap.textContent : '';
  flags.forEach(function (f) {
    f.addEventListener('click', function () {
      var on = f.classList.contains('on');
      flags.forEach(function (x) { x.classList.remove('on'); });
      if (!on) { f.classList.add('on'); }
      if (cap) { cap.textContent = on ? capDefault : f.getAttribute('data-flag'); }
    });
  });

  /* ---------- splash: enter la casa ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      e.preventDefault();
      var href = enter.getAttribute('href');
      doc.body.classList.add('leaving');
      if (disc) {
        stopHint();
        disc.classList.add('snap');
        moveMoon(maxMove());
      }
      if (lit) { lit.style.opacity = '1'; }
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 750);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showNote(btn) {
    var box = btn.parentNode;
    var note = box ? $('[data-rnote]', box) : null;
    if (note) { note.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event'));
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a); });
    }
  });

  /* ---------- hours, location, social ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.className = 'hr' + (h.day === today ? ' today' : '');
      var d = doc.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var l = doc.createElement('span'); l.className = 'hl'; l.setAttribute('aria-hidden', 'true');
      var t = doc.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      if (h.day === today) {
        var tn = doc.createElement('span'); tn.className = 'tn'; tn.textContent = 'Tonight';
        li.appendChild(tn);
      }
      hoursEl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine || '');
  var venue = $('[data-venue]');
  if (venue) { venue.textContent = (NB.venue ? NB.venue + ', ' : '') + (NB.area || 'New York City'); }
  var addr = $('[data-address]');
  if (addr && NB.address) { addr.textContent = NB.address; }
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    ig.hidden = false;
  }

  /* ---------- menu ---------- */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) { return; }
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
  }

  /* ---------- scroll: the nav eclipse moves on as the night passes ---------- */
  var pm = $('[data-pm]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (pm) { pm.style.transform = 'translateX(' + (p * 22).toFixed(1) + 'px)'; }
  }
  if (pm) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
})();
