(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  window.__nbok = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the kiosk interior: shelves, bottles, string lights, a swinging ornament ---------- */
  function interior() {
    var cols = ['#c8202e', '#fbeccd', '#f0b84a', '#7d0f1b', '#ffd98a', '#e2573f'];
    var s = '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" focusable="false">' +
      '<rect width="400" height="200" fill="#3a0812"/>' +
      '<rect y="120" width="400" height="80" fill="#240509"/>' +
      '<rect x="0" y="86" width="400" height="7" fill="#c98a32"/><rect x="0" y="146" width="400" height="7" fill="#c98a32"/>';
    var i, x, h, c;
    for (i = 0; i < 17; i++) {
      x = 14 + i * 23; h = 26 + (i * 7) % 14; c = cols[i % cols.length];
      s += '<rect x="' + x + '" y="' + (86 - h) + '" width="12" height="' + h + '" rx="3" fill="' + c + '"/>' +
        '<rect x="' + (x + 4) + '" y="' + (86 - h - 9) + '" width="4" height="10" fill="' + c + '"/>';
    }
    for (i = 0; i < 14; i++) {
      x = 20 + i * 27; h = 22 + (i * 5) % 12; c = cols[(i + 2) % cols.length];
      s += '<rect x="' + x + '" y="' + (146 - h) + '" width="14" height="' + h + '" rx="3" fill="' + c + '"/>' +
        '<rect x="' + (x + 5) + '" y="' + (146 - h - 8) + '" width="4" height="9" fill="' + c + '"/>';
    }
    s += '<path d="M0 10 Q100 34 200 12 T400 10" fill="none" stroke="#c98a32" stroke-width="2"/>';
    for (i = 0; i < 14; i++) {
      x = 14 + i * 29;
      var y = 12 + Math.sin(i * 0.9) * 8 + 8;
      s += '<circle class="tw' + (i % 3) + '" cx="' + x + '" cy="' + y.toFixed(1) + '" r="4.5" fill="#ffd98a"/>';
    }
    s += '<g class="swing"><line x1="200" y1="14" x2="200" y2="42" stroke="#c98a32" stroke-width="2"/><circle cx="200" cy="52" r="11" fill="#c8202e" stroke="#f0b84a" stroke-width="2.5"/><rect x="196" y="39" width="8" height="5" fill="#f0b84a"/></g>';
    return s + '</svg>';
  }
  $$('[data-interior]').forEach(function (el) { el.innerHTML = interior(); });

  /* ---------- signature: the shutter ---------- */
  var win = $('[data-window]');
  var pull = $('[data-pull]');
  function setOpen(on) {
    if (!win) return;
    win.classList.toggle('open', on);
    if (pull) {
      pull.setAttribute('aria-pressed', on ? 'true' : 'false');
      pull.setAttribute('aria-label', on ? 'Close the shutter' : 'Lift the shutter');
      pull.textContent = on ? 'Drop' : 'Pull';
    }
  }
  if (win && pull) {
    pull.addEventListener('click', function () { setOpen(!win.classList.contains('open')); });
    setTimeout(function () { setOpen(true); }, reduce ? 0 : 750);
  }

  /* splash: the enter link lifts the shutter, then walks in */
  var enter = $('[data-enter]');
  if (enter && win) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      setOpen(true);
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 900);
    });
  }

  /* flag stickers: tap to wiggle and name it */
  var cap = $('[data-flagcap]');
  $$('[data-flag]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.classList.remove('wig');
      void b.offsetWidth;
      b.classList.add('wig');
      if (cap) cap.textContent = b.getAttribute('data-flag');
    });
  });

  /* ---------- countdown ---------- */
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var state = (isNaN(o) || now < o) ? 'before' : (now < c ? 'open' : 'closed');
    $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== state; });
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      if (cdEls.d) cdEls.d.textContent = pad(Math.floor(s / 86400));
      if (cdEls.h) cdEls.h.textContent = pad(Math.floor(s % 86400 / 3600));
      if (cdEls.m) cdEls.m.textContent = pad(Math.floor(s % 3600 / 60));
      if (cdEls.s) cdEls.s.textContent = pad(s % 60);
    }
  }
  if ($('[data-when]')) {
    var od = $('[data-opendate]');
    if (od && NB.openingDate) {
      try {
        od.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate)) + ' (New York time)';
      } catch (e) { od.textContent = ''; }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- reserve wiring, hours, location ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else if (a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var msg = a.parentNode.querySelector('.soon');
        if (msg) msg.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
  });
  var pack = $('[data-pack]');
  if (pack && NB.packageIncludes && NB.packageIncludes.length) {
    pack.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + String(t).replace(/</g, '&lt;') + '</li>'; }).join('');
  }
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = NB.hours.map(function (h) {
      return '<li><span class="day">' + h.day + '</span><span class="lead"></span><span class="tm">' + h.time + '</span></li>';
    }).join('');
  }
  var cl = $('[data-closedline]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var mp = $('[data-maps]');
  if (mp && NB.mapsQuery) {
    mp.hidden = false;
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.hidden = false; var il = $('[data-iglink]'); if (il) il.href = 'https://www.instagram.com/' + NB.instagram; }

  /* ---------- menu ---------- */
  var bar = $('#bar'), burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!bar || !burger || !panel) return;
    bar.classList.toggle('open', open);
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveals (stall shutters lift on reveal) ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }
})();
