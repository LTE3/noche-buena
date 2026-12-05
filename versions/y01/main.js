/* Noche Buena y01: North Pole, faithful. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms, opts) {
    try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/New_York' }, opts)).format(new Date(ms)); }
    catch (e) { return ''; }
  }

  /* ---------- countdown and opening status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var through = $('[data-through]');
  var openTitle = $('[data-opening-title]');
  var cal = $('.cal');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (dateEl && !isNaN(opens)) {
    var ds = fmt(opens, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    if (ds) dateEl.textContent = ds; else dateEl.hidden = true;
  }

  function setNum(key, val) {
    var el = cd[key];
    if (!el || el.textContent === val) return;
    var first = el.getAttribute('data-ready') !== '1';
    el.textContent = val;
    el.setAttribute('data-ready', '1');
    if (key === 's' && !first && !reduce) {
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      setNum('d', pad(Math.floor(t / 86400)));
      setNum('h', pad(Math.floor(t % 86400 / 3600)));
      setNum('m', pad(Math.floor(t % 3600 / 60)));
      setNum('s', pad(t % 60));
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (through) through.hidden = true;
      if (status) status.hidden = true;
      if (openTitle) openTitle.hidden = false;
      if (cal) cal.hidden = false;
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (openTitle) openTitle.hidden = true;
      if (cal) cal.hidden = true;
      if (through) {
        var d = state === 'open' && !isNaN(closes) ? fmt(closes, { month: 'long', day: 'numeric' }) : '';
        through.hidden = !d;
        if (d) through.textContent = 'Through ' + d;
      }
      if (status) { status.hidden = false; status.textContent = text; }
    }
  }
  if (live || status || msg) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* pause slow ambient loops while the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* scroll reveals, once */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* banner */
  var banner = $('[data-banner]');
  if (banner && NB.banner) {
    var bp = $('p', banner);
    if (bp) { bp.textContent = NB.banner; banner.hidden = false; }
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config (no prices shown) */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
    var mp = $('[data-map]'), mf = $('[data-map-frame]');
    if (mp && mf) { mf.src = 'https://www.google.com/maps?q=' + q + '&hl=en&z=16&output=embed'; mp.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]');
    if (ig) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  var ct = $('[data-contact]');
  if (ct && mail) { ct.href = 'mailto:' + NB.email; ct.hidden = false; }

  /* reserve buttons: same tab when NB.reserveUrl is set, else a quiet inline note */
  var url = NB.reserveUrl || '';
  function showMsg(a) {
    var box = a.closest('[data-msgbox]');
    var m = box ? $('[data-msg]', box) : null;
    if (m) m.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    if (!a.closest('[data-msgbox]')) return;
    a.addEventListener('click', function (e) { e.preventDefault(); showMsg(a); });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    a.addEventListener('click', function (e) { e.preventDefault(); showMsg(a); });
  });

  /* signature: the nine flags. Touch or hover one and it lifts, and its name appears. */
  var cap = $('[data-flag-cap]');
  var defaultCap = cap ? cap.textContent : '';
  var flags = $$('[data-flag]');
  var capTimer = 0;
  function clearFlags() {
    flags.forEach(function (f) { f.classList.remove('is-on'); });
    if (cap) { cap.textContent = defaultCap; }
  }
  function showFlag(btn) {
    var img = $('img', btn);
    var name = img ? img.getAttribute('alt') : '';
    flags.forEach(function (f) { f.classList.toggle('is-on', f === btn); });
    if (cap && name) {
      cap.textContent = name;
      cap.classList.remove('capin');
      if (!reduce) { void cap.offsetWidth; cap.classList.add('capin'); }
    }
    clearTimeout(capTimer);
    capTimer = setTimeout(clearFlags, 3200);
  }
  flags.forEach(function (btn) {
    btn.addEventListener('click', function () { showFlag(btn); });
    btn.addEventListener('focus', function () { showFlag(btn); });
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showFlag(btn); });
  });
})();
