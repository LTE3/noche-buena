/* Noche Buena v11 "Regalo": shared by splash and home. */
(function () {
  'use strict';
  window.__nbOk = true;

  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return n < 10 ? '0' + n : String(n); };

  /* ---------- countdown / open state (both pages) ---------- */
  var openAt = new Date(NB.openingDate).getTime();
  var closeAt = new Date(NB.closingDate).getTime();

  function fmtOpening() {
    try {
      var d = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
      var t = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt);
      return d + ' at ' + t;
    } catch (e) { return ''; }
  }

  function phase(now) {
    if (isNaN(openAt)) return 'before';
    if (now < openAt) return 'before';
    if (!isNaN(closeAt) && now >= closeAt) return 'after';
    return 'open';
  }

  var cdTimer = null;
  function tick() {
    var now = Date.now();
    var ph = phase(now);
    var seals = $('seals');
    if (seals) {
      var label = $('cdLabel'), date = $('cdDate'), open = $('cdOpen');
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        $('cdD').textContent = pad(Math.floor(s / 86400));
        $('cdH').textContent = pad(Math.floor(s % 86400 / 3600));
        $('cdM').textContent = pad(Math.floor(s % 3600 / 60));
        $('cdS').textContent = pad(s % 60);
        seals.hidden = false; label.hidden = false; open.hidden = true;
        date.textContent = fmtOpening();
      } else {
        seals.hidden = true; label.hidden = true; open.hidden = false;
        open.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad';
        date.textContent = ph === 'open' ? 'La casa is open. Come on in.' : 'Gracias, familia.';
      }
    }
    var line = $('openLine');
    if (line) {
      if (ph === 'before') { var f = fmtOpening(); line.textContent = f ? 'Opening night: ' + f : ''; }
      else line.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad';
      line.hidden = !line.textContent;
    }
  }
  function startTick() { tick(); if (!cdTimer) cdTimer = setInterval(tick, 1000); }
  function stopTick() { clearInterval(cdTimer); cdTimer = null; }
  if ($('seals') || $('openLine')) {
    startTick();
    document.addEventListener('visibilitychange', function () { document.hidden ? stopTick() : startTick(); });
  }

  /* ---------- SPLASH: the bow unties, ribbons slide apart ---------- */
  if (document.body.classList.contains('splash')) {
    var stage = $('stage'), fx = $('wrapfx'), hint = $('hint');
    if (hint && window.matchMedia && window.matchMedia('(hover: none)').matches) hint.textContent = 'Tap here to come in';
    var finish = function () { stage.classList.add('untying', 'untied', 'done'); if (fx) fx.style.display = 'none'; };
    if (reduce) { finish(); }
    else {
      setTimeout(function () { stage.classList.add('untying'); }, 350);
      setTimeout(function () { stage.classList.add('untied'); }, 750);
      setTimeout(function () { stage.classList.add('done'); }, 750 + 1900);
      setTimeout(function () { if (fx) fx.style.display = 'none'; }, 750 + 1500);
    }
    return;
  }

  /* ---------- HOME ---------- */
  var smoothTo = function (id) {
    var el = $(id);
    if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  /* facts from config, with the static HTML as fallback */
  var hl = $('hoursList');
  if (hl && NB.hours && NB.hours.length) {
    hl.textContent = '';
    NB.hours.forEach(function (h) {
      var row = document.createElement('div'); row.className = 'hrow';
      var b = document.createElement('b'); b.textContent = h.day;
      var i = document.createElement('i');
      var sp = document.createElement('span'); sp.textContent = h.time;
      row.appendChild(b); row.appendChild(i); row.appendChild(sp);
      hl.appendChild(row);
    });
  }
  if (NB.closedLine) {
    if ($('closedLine')) $('closedLine').textContent = NB.closedLine;
    if ($('locClosed')) $('locClosed').textContent = NB.closedLine;
  }
  if ($('locVenue') && NB.venue) {
    $('locVenue').firstChild.nodeValue = NB.venue;
    if ($('locArea') && NB.area) $('locArea').textContent = NB.area;
  }
  if ($('locAddr') && NB.address) $('locAddr').textContent = NB.address;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $('mapApple').href = 'https://maps.apple.com/?q=' + q;
    $('mapGoogle').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    $('mapBtns').hidden = false;
  }
  if (NB.instagram && $('ig')) {
    var ig = $('ig');
    ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    ig.textContent = 'Instagram @' + NB.instagram;
    ig.hidden = false;
  }

  /* reserve buttons */
  Array.prototype.forEach.call(document.querySelectorAll('a[data-reserve]'), function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  var messages = {
    book: 'Reservations open soon. Check back here for the booking link.',
    package: 'The Holiday Package opens soon. Details will be posted here.',
    inquire: 'Inquiries open soon. Check back here for a contact.'
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-act]'), function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if (act === 'inquire' && NB.email) { window.location.href = 'mailto:' + NB.email; return; }
      if (act !== 'inquire' && NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
      var st = $(btn.getAttribute('data-st'));
      if (st) { st.textContent = messages[act] || messages.book; st.hidden = false; }
      if (act === 'inquire' && !btn.closest('#reserve')) smoothTo('reserve');
    });
  });

  /* menu */
  var burger = $('burger'), panel = $('panel');
  function setMenu(open) {
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#nav')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* scroll reveals, once; gift tags swing on reveal */
  var rvs = document.querySelectorAll('.rv');
  var tags = document.querySelectorAll('.tag');
  function settle(t) { t.classList.add('settled'); }
  function swing(t) {
    t.classList.add('in');
    t.addEventListener('animationend', function () { settle(t); }, { once: true });
    setTimeout(function () { settle(t); }, 3200);
  }
  if (reduce || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(rvs, function (el) { el.classList.add('in'); });
    Array.prototype.forEach.call(tags, function (t) { t.classList.add('in', 'settled'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(rvs, function (el) { io.observe(el); });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { swing(en.target); tio.unobserve(en.target); }
      });
    }, { threshold: 0.2 });
    Array.prototype.forEach.call(tags, function (t) { tio.observe(t); });
  }
})();
