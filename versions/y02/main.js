/* Noche Buena y02: velvet and foil. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  var dateText = '';
  if (!isNaN(opens)) {
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { dateText = ''; }
  }
  if (dateEl) {
    if (dateText) dateEl.textContent = dateText; else dateEl.hidden = true;
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (dateEl && dateText) dateEl.hidden = false;
    } else {
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (dateEl) dateEl.hidden = true;
    }
  }
  if (live || msg) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- the foil light: one point of light shared by every gold surface ----------
     It glides in on arrival, then follows the pointer (mouse) and the scroll position. */
  var foils = $$('.foil, .btn-gold');
  var vis = [];
  var cur = -25, target = 55, ptr = 50, raf = 0;

  function paint() {
    var v = cur.toFixed(1) + '%';
    for (var i = 0; i < vis.length; i++) vis[i].style.setProperty('--lx', v);
  }
  function aim() {
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var s = Math.min(1, Math.max(0, (window.pageYOffset || 0) / max));
    target = Math.max(-15, Math.min(115, ptr + (s * 70 - 10)));
  }
  function step() {
    cur += (target - cur) * 0.08;
    if (Math.abs(target - cur) < 0.15) { cur = target; raf = 0; } else { raf = requestAnimationFrame(step); }
    paint();
  }
  function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(step); }

  if (foils.length) {
    if (reduce) {
      cur = 45;
      vis = foils;
      paint();
    } else {
      if ('IntersectionObserver' in window) {
        var fio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            var i = vis.indexOf(en.target);
            if (en.isIntersecting) { if (i < 0) vis.push(en.target); }
            else if (i >= 0) vis.splice(i, 1);
          });
          paint();
        }, { rootMargin: '60px 0px' });
        foils.forEach(function (f) { fio.observe(f); });
      } else {
        vis = foils;
      }
      paint();
      aim();
      window.addEventListener('scroll', function () { aim(); kick(); }, { passive: true });
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        ptr = Math.max(0, Math.min(100, e.clientX / Math.max(1, window.innerWidth) * 100));
        aim(); kick();
      }, { passive: true });
      setTimeout(kick, 350);
    }
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('is-open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* scroll reveals (once) */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hr-d'; d.textContent = h.day;
      var l = document.createElement('i'); l.className = 'hr-l'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 'hr-t'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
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
    var ap = $('[data-apple]'), go = $('[data-google]'), soon = $('[data-soon]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
    if (soon) soon.hidden = true;
  }
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  if (NB.instagram) {
    var ig = $('[data-ig]');
    if (ig) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }
  var ct = $('[data-contact]');
  if (ct && mail) { ct.href = mail; ct.hidden = false; }

  /* reserve links: same tab when NB.reserveUrl is set */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });

  /* with no booking link or email yet, show a quiet inline note instead of going nowhere */
  $$('[data-gate]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var ready = a.hasAttribute('data-reserve') ? url : mail;
      if (ready) return;
      e.preventDefault();
      var box = a.closest('[data-box]');
      var m = box ? $('[data-msg]', box) : null;
      if (m) m.hidden = false;
    });
  });
})();
