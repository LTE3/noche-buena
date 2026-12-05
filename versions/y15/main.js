/* Noche Buena y15: walk into the bar. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown and status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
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
  var shortDate = '';
  if (!isNaN(opens)) {
    try {
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { shortDate = ''; }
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
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) {
        if (shortDate) { status.textContent = 'Opening night: ' + shortDate; status.hidden = false; }
        else status.hidden = true;
      }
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

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- entrance: push the door, then go in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      if (enter.classList.contains('go')) { e.preventDefault(); return; }
      e.preventDefault();
      var href = enter.getAttribute('href');
      enter.classList.add('go');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 520);
    });
    /* coming back with the back button: close the door again */
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) enter.classList.remove('go');
    });
  }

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

  /* the door opens as it scrolls into view */
  var door = $('[data-door]');
  var frame = door ? $('.doorway', door) : null;
  if (door && frame) {
    if (reduce) {
      door.style.setProperty('--p', '1');
    } else {
      var queued = false, lastP = -1;
      var update = function () {
        queued = false;
        var r = frame.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var from = vh * 0.94, to = vh * 0.24;
        var p = (from - r.top) / (from - to);
        p = Math.max(0, Math.min(1, p));
        p = 1 - Math.pow(1 - p, 2);
        if (Math.abs(p - lastP) > 0.002) {
          lastP = p;
          door.style.setProperty('--p', p.toFixed(3));
        }
      };
      var queue = function () { if (!queued) { queued = true; window.requestAnimationFrame(update); } };
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      update();
    }
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li'); li.className = 'hrow';
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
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

  /* reserve buttons: same tab when NB.reserveUrl is set, otherwise an inline note */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) a.setAttribute('href', url);
    if (!url && a.hasAttribute('data-soon')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-mesa]');
        var m = card ? $('[data-msg]', card) : null;
        if (m) m.hidden = false;
      });
    }
  });

  /* inquire buttons: email when set, otherwise an inline note on the card or a scroll to reserve */
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var card = a.closest('[data-mesa]');
    var m = card ? $('[data-msg]', card) : null;
    if (m) {
      a.addEventListener('click', function (e) { e.preventDefault(); m.hidden = false; });
    }
  });
})();
