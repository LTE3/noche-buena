/* Noche Buena v54: Gran Baile. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  if (dateEl && !isNaN(opens)) {
    try {
      dateEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { dateEl.hidden = true; }
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.hidden = true;
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.hidden = false; status.textContent = text; }
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- the couple spins faster on tap ---------- */
  $$('[data-couple]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.classList.remove('whirl');
      void b.offsetWidth;
      b.classList.add('whirl');
    });
    b.addEventListener('animationend', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('duo')) b.classList.remove('whirl');
    }, true);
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

  /* scroll reveals (once) */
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

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead-dots';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    var tpl = $('li svg', pkg);
    var svgHtml = tpl ? tpl.outerHTML : '';
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.innerHTML = svgHtml;
      li.appendChild(document.createTextNode(p));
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
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });

  /* tickets tear along the perforation */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setTorn(tk, on) {
    tk.classList.toggle('torn', on);
    var btn = $('.tear', tk), lab = $('[data-tear-label]', tk);
    if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (lab) lab.textContent = on ? 'Tape it back' : 'Tear here';
  }
  $$('[data-ticket]').forEach(function (tk) {
    var btn = $('.tear', tk);
    if (btn) btn.addEventListener('click', function () { setTorn(tk, !tk.classList.contains('torn')); });
  });
  $$('[data-tear-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      var tk = a.closest('[data-ticket]');
      var isReserve = a.hasAttribute('data-reserve');
      var go = isReserve ? url : mail;
      if (tk) setTorn(tk, true);
      if (go) {
        if (a.getAttribute('href') !== go) return;
        e.preventDefault();
        setTimeout(function () { window.location.href = go; }, reduce ? 0 : 320);
      } else {
        e.preventDefault();
        var m = $('[data-msg]', tk || document);
        if (m) m.hidden = false;
      }
    });
  });
  /* private parties button (not on a ticket) */
  $$('[data-inquire]').forEach(function (a) {
    if (a.hasAttribute('data-tear-go')) return;
    a.addEventListener('click', function (e) {
      if (mail) return;
      e.preventDefault();
      var m = $('[data-msg]', a.parentNode);
      if (m) m.hidden = false;
    });
  });
})();
