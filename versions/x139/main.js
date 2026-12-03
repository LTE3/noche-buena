/* Noche Buena x139: blooms that open. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nb = true;
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- hibiscus art ---------- */
  var PETAL = 'M0 0C-14 -12 -48 -30 -50 -58C-52 -80 -30 -94 -14 -88C-8 -95 6 -95 12 -88C30 -94 52 -80 50 -58C48 -30 14 -12 0 0Z';
  var VEINS = 'M0 -6C-4 -30 -10 -55 -22 -80M0 -6L0 -88M0 -6C4 -30 10 -55 22 -80M0 -6C-14 -26 -30 -42 -42 -62M0 -6C14 -26 30 -42 42 -62';
  var SHEEN = 'M-8 -24C-18 -44 -26 -62 -20 -78C-12 -62 -6 -44 -8 -24Z';
  var EYE = 'M0 0C-12 -8 -16 -22 -8 -32C-3 -28 3 -28 8 -32C16 -22 12 -8 0 0Z';
  var uid = 0;

  function bloomSVG() {
    uid += 1;
    var u = uid;
    var s = '<svg class="flower" viewBox="0 0 200 200" focusable="false" aria-hidden="true"><defs>' +
      '<radialGradient id="pg' + u + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="96">' +
      '<stop offset="0" stop-color="#2b0309"/><stop offset=".2" stop-color="#7a0615"/><stop offset=".5" stop-color="#c30f20"/>' +
      '<stop offset=".82" stop-color="#e5283a"/><stop offset="1" stop-color="#ff5d5a"/></radialGradient></defs>';
    for (var i = 0; i < 5; i++) {
      s += '<g class="pt" style="--r:' + (i * 72) + 'deg;--i:' + i + '"><g transform="translate(100 100)">' +
        '<path d="' + PETAL + '" fill="url(#pg' + u + ')" stroke="rgba(255,150,130,.55)" stroke-width=".9"/>' +
        '<path d="' + VEINS + '" fill="none" stroke="rgba(50,0,10,.32)" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="' + SHEEN + '" fill="rgba(255,175,155,.26)"/>' +
        '<path d="' + EYE + '" fill="rgba(30,0,7,.88)"/></g></g>';
    }
    s += '<g class="col"><g transform="translate(100 100)">' +
      '<path d="M0 0C5 -10 14 -24 28 -38" fill="none" stroke="#f1c766" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M0 0C5 -10 14 -24 28 -38" fill="none" stroke="#fff0b8" stroke-width="1" stroke-linecap="round" opacity=".7"/>' +
      '<g fill="#f9d77e"><circle cx="20" cy="-30" r="2.6"/><circle cx="26" cy="-27" r="2.4"/><circle cx="23" cy="-35" r="2.4"/><circle cx="30" cy="-32" r="2.2"/></g>' +
      '<g fill="#ff3d4f"><circle cx="28" cy="-40" r="2.6"/><circle cx="33" cy="-44" r="2.4"/><circle cx="26" cy="-45" r="2.4"/><circle cx="32" cy="-37" r="2.2"/><circle cx="29.5" cy="-49" r="2.1"/></g>' +
      '</g></g></svg>';
    return s;
  }

  var blooms = $$('[data-bloom]');
  blooms.forEach(function (b) {
    b.innerHTML = bloomSVG();
    if (reduce) b.classList.add('open');
  });

  /* load-time blooms open after a short beat */
  var loadBlooms = blooms.filter(function (b) { return b.hasAttribute('data-load'); });
  function openLoad() { loadBlooms.forEach(function (b) { b.classList.add('open'); }); }
  if (reduce) openLoad(); else setTimeout(openLoad, 220);

  /* ---------- reveals + auto blooms ---------- */
  var revealEls = $$('.rv');
  var autoBlooms = blooms.filter(function (b) { return b.hasAttribute('data-auto'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        var inner = $('[data-auto]', en.target);
        if (inner) setTimeout(function () { inner.classList.add('open'); }, 240);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    autoBlooms.forEach(function (b) { b.classList.add('open'); });
  }
  /* failsafe: any bud in view that has not opened yet opens on scroll */
  window.addEventListener('scroll', function () {
    autoBlooms.forEach(function (b) {
      if (b.classList.contains('open')) return;
      var r = b.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9 && r.bottom > 0) b.classList.add('open');
    });
  }, { passive: true });

  /* ---------- scroll-linked blooms ---------- */
  var scrollBlooms = reduce ? [] : blooms.filter(function (b) { return b.hasAttribute('data-scroll'); });
  var ticking = false;
  function updateScroll() {
    ticking = false;
    var vh = window.innerHeight || 800;
    scrollBlooms.forEach(function (b) {
      var r = b.getBoundingClientRect();
      var mid = r.top + r.height / 2;
      var o = (vh * 1.0 - mid) / (vh * 0.75);
      o = Math.max(0, Math.min(1, o));
      b.style.setProperty('--o', o.toFixed(3));
    });
  }
  if (scrollBlooms.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateScroll); }
    }, { passive: true });
    window.addEventListener('resize', updateScroll);
    updateScroll();
  }

  /* ---------- pause ambient loops when hidden ---------- */
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
  });

  /* ---------- pollen burst: tap the big bloom ---------- */
  function pollen(host, x, y) {
    if (reduce || !host.animate) return;
    for (var i = 0; i < 18; i++) {
      var p = doc.createElement('span');
      p.className = 'pol';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      host.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 50 + Math.random() * 130;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 40;
      var a = p.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(.4)', opacity: 0 }
      ], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
      a.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(p);
    }
  }
  $$('[data-pollen]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      var host = b.parentNode;
      var hr = host.getBoundingClientRect();
      pollen(host, ev.clientX - hr.left, ev.clientY - hr.top);
      if (reduce) return;
      b.classList.remove('open');
      b.style.setProperty('--o', '.55');
      setTimeout(function () { b.style.removeProperty('--o'); b.classList.add('open'); }, 140);
    });
  });

  /* ---------- flags ---------- */
  var flagName = $('[data-flagname]');
  $$('[data-flag]').forEach(function (f) {
    f.addEventListener('click', function () {
      if (flagName) flagName.textContent = f.getAttribute('data-flag');
    });
  });

  /* ---------- countdown / status ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  var cdWrap = $('[data-cd-wrap]');
  var cdMsg = $('[data-msg]');
  var cdLabel = $('[data-cd-label]');
  var elD = $('[data-d]'), elH = $('[data-h]'), elM = $('[data-m]'), elS = $('[data-s]');
  var openDateEl = $('[data-open-date]');
  var statusEl = $('[data-status]');
  var timer = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtOpen() {
    if (!openAt || isNaN(openAt.getTime())) return '';
    try {
      var d = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
      var t = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt).replace(':00', '');
      return d + ' at ' + t;
    } catch (e) { return ''; }
  }
  function tick() {
    var now = new Date();
    var state = 'before';
    if (openAt && !isNaN(openAt.getTime()) && now >= openAt) state = 'open';
    if (closeAt && !isNaN(closeAt.getTime()) && now >= closeAt) state = 'closed';
    if (state === 'before' && openAt && !isNaN(openAt.getTime())) {
      var ms = Math.max(0, openAt - now);
      var s = Math.floor(ms / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (elD) elD.textContent = pad(d);
      if (elH) elH.textContent = pad(h);
      if (elM) elM.textContent = pad(m);
      if (elS) elS.textContent = pad(s);
      if (cdWrap) cdWrap.hidden = false;
      if (cdMsg) cdMsg.hidden = true;
      if (openDateEl) openDateEl.textContent = fmtOpen();
      if (statusEl) statusEl.textContent = 'Opening night ' + (fmtOpen().split(' at ')[0].replace(/^\w+, /, ''));
    } else {
      if (cdWrap) cdWrap.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = msg; }
      if (statusEl) statusEl.textContent = msg;
    }
  }
  if (cdWrap || statusEl) {
    tick();
    timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- hours ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    NB.hours.forEach(function (h, i) {
      var div = doc.createElement('div');
      div.className = 'pd rv' + (h.day === today ? ' today' : '');
      div.style.setProperty('--d', (i * 70) + 'ms');
      var b = doc.createElement('b'); b.textContent = h.day;
      var sp = doc.createElement('span'); sp.textContent = h.time;
      var it = doc.createElement('i'); it.textContent = 'Tonight';
      div.appendChild(b); div.appendChild(sp); div.appendChild(it);
      hoursEl.appendChild(div);
      if ('IntersectionObserver' in window && typeof io !== 'undefined') io.observe(div); else div.classList.add('in');
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var venueEl = $('[data-venue]'); if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  var addrEl = $('[data-address]'); if (addrEl && NB.address) addrEl.textContent = NB.address;
  var areaEl = $('[data-area]'); if (areaEl && NB.area) areaEl.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), gg = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }
  var igEl = $('[data-ig]');
  if (igEl && NB.instagram) { igEl.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igEl.textContent = '@' + NB.instagram; igEl.hidden = false; }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
    a.addEventListener('click', function (ev) {
      var card = a.closest('[data-bud]');
      var soon = card ? $('[data-soon]', card) : null;
      if (soon) { ev.preventDefault(); soon.hidden = false; return; }
      /* hero / nav button: scroll to reserve section (default anchor behaviour) */
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'));
  });

  /* ---------- menu ---------- */
  var burger = $('[data-burger]');
  var panel = $('[data-panel]');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    doc.body.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!doc.body.classList.contains('menu-open')); });
    $$('[data-close]', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (doc.body.classList.contains('menu-open') && !e.target.closest('[data-top]')) setMenu(false);
    });
  }

  /* ---------- splash: the bloom opens wide, then in we go ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (ev) {
      if (reduce || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
      ev.preventDefault();
      doc.body.classList.add('burst');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 520);
    });
  }
})();
