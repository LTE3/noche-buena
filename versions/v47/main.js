(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NY = 'America/New_York';

  /* ---------- opening state, countdown ---------- */
  function openMs() { return new Date(NB.openingDate).getTime(); }
  function closeMs() { return new Date(NB.closingDate).getTime(); }
  function phase() {
    var n = Date.now();
    if (isNaN(openMs()) || n < openMs()) return 'before';
    if (isNaN(closeMs()) || n < closeMs()) return 'open';
    return 'closed';
  }
  function openLine() {
    try {
      var d = new Date(NB.openingDate);
      var day = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var t = new Intl.DateTimeFormat('en-US', { timeZone: NY, hour: 'numeric' }).format(d).replace(/ /g, ' ');
      return day + ' at ' + t;
    } catch (e) { return ''; }
  }
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var cdWrap = $('[data-cd-wrap]');
  var statusEls = $$('[data-status]');
  var cdTimer = null;
  function tick() {
    var p = phase();
    var line = $('[data-open-line]');
    if (line) line.textContent = openLine();
    if (cdWrap) cdWrap.hidden = p !== 'before';
    statusEls.forEach(function (el) {
      var isSplash = !!cdWrap;
      if (p === 'before') {
        if (isSplash) { el.hidden = true; } else { el.hidden = false; el.textContent = 'Opening night: ' + openLine(); }
      } else {
        el.hidden = false;
        el.textContent = p === 'open' ? 'Now Open' : 'See you next Navidad';
      }
    });
    if (p === 'before' && cdWrap) {
      var s = Math.max(0, Math.floor((openMs() - Date.now()) / 1000));
      var set = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(set).forEach(function (k) {
        var el = $('[data-cd="' + k + '"]');
        if (el) el.textContent = pad(set[k]);
      });
    }
  }
  function startTick() { stopTick(); tick(); cdTimer = setInterval(tick, 1000); }
  function stopTick() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  startTick();
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('paused', document.hidden);
    if (document.hidden) stopTick(); else startTick();
  });

  /* ---------- entrance: untie the bow ---------- */
  var enter = $('[data-enter]');
  var gift = $('[data-gift]');
  if (enter) {
    var going = false;
    var go = function () { window.location.href = enter.getAttribute('href') || 'home/'; };
    var untie = function (e) {
      if (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
        e.preventDefault();
      }
      if (going) return;
      going = true;
      if (reduce) { go(); return; }
      document.body.classList.add('opening');
      setTimeout(go, 1300);
    };
    enter.addEventListener('click', untie);
    if (gift) gift.addEventListener('click', untie);
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { going = false; document.body.classList.remove('opening'); }
    });
  }

  /* ---------- home ---------- */
  if (!$('#hero')) return;

  // menu
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  // flags as gift tags on gold string
  var assets = document.body.getAttribute('data-assets') || '../../../assets/';
  var flags = NB.flags || [];
  var rows = $$('[data-row]');
  var cap = $('#tagcap');
  var kk = 0;
  flags.forEach(function (f, i) {
    var row = rows[i < 5 ? 0 : 1];
    if (!row) return;
    var li = document.createElement('div');
    li.className = 'tagwrap';
    li.style.setProperty('--i', String(i));
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tag';
    b.setAttribute('aria-label', f.name);
    var img = document.createElement('img');
    img.src = assets + 'flags/' + f.code + '.' + f.ext;
    img.alt = f.name;
    img.width = 90; img.height = 60;
    var nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = f.name;
    b.appendChild(img); b.appendChild(nm);
    b.addEventListener('click', function () {
      if (cap) cap.textContent = f.name;
      li.classList.remove('kick');
      void li.offsetWidth;
      li.classList.add('kick');
    });
    li.addEventListener('animationend', function (e) { if (e.animationName === 'kick') li.classList.remove('kick'); });
    li.appendChild(b);
    row.appendChild(li);
    kk++;
  });

  // hours
  var hoursEl = $('[data-hours]');
  if (hoursEl) (NB.hours || []).forEach(function (h) {
    var li = document.createElement('li');
    var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
    var dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
    li.appendChild(d); li.appendChild(dots); li.appendChild(t);
    hoursEl.appendChild(li);
  });
  var closed = $('[data-closed]');
  if (closed) closed.textContent = NB.closedLine || '';

  // location
  var v = $('[data-venue]'), ad = $('[data-address]'), ar = $('[data-area]');
  if (v) v.textContent = NB.venue ? 'Hosted at ' + NB.venue : '';
  if (ad) ad.textContent = NB.address || '';
  if (ar) ar.textContent = NB.area || '';
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-apple]'), a2 = $('[data-google]');
    if (a1) a1.href = 'https://maps.apple.com/?q=' + q;
    if (a2) a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }

  // reserve + inquire buttons
  function showSoon(a) {
    var box = a.parentNode;
    var note = box ? $('[data-soon]', box) : null;
    if (note) note.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; return; }
    if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
    a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
  });

  // lids lift, reveals
  var layers = $$('.layer'), rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    layers.forEach(function (l) { io.observe(l); });
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    rv.forEach(function (r) { io2.observe(r); });
  } else {
    layers.concat(rv).forEach(function (el) { el.classList.add('in'); });
  }

  // pause ambient loops when hidden
  document.addEventListener('visibilitychange', function () {
    $$('.tagwrap, .gbox-bow svg').forEach(function (el) { el.style.animationPlayState = document.hidden ? 'paused' : ''; });
  });
})();
