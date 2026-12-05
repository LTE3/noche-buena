/* Noche Buena z32: chalkboard. Shared by the entrance and the home page. */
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
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  var longDate = '', shortDate = '';
  if (!isNaN(opens)) {
    try {
      longDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { longDate = ''; shortDate = ''; }
  }
  if (dateEl) { if (longDate) dateEl.textContent = longDate; else dateEl.hidden = true; }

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
      if (status) status.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) status.textContent = text;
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

  /* ---------- letters hop when tapped ---------- */
  $$('.mark .l').forEach(function (l) {
    l.addEventListener('click', function () {
      l.classList.remove('hop');
      void l.offsetWidth;
      l.classList.add('hop');
      setTimeout(function () { l.classList.remove('hop'); }, 460);
    });
  });

  /* ---------- signature: chalk dust wipe ----------
     An eraser sweeps the board clean (transform only), the page changes
     underneath, then the board reveals the new place. */
  var wipe = $('.wipe');
  function canWipe() { return !!wipe && !reduce && root.classList.contains('js') && !root.classList.contains('fail'); }
  function cover(cb) {
    if (!canWipe()) { cb(); return; }
    wipe.classList.remove('leave', 'reset');
    wipe.classList.add('cover');
    setTimeout(cb, 380);
  }
  function uncover() {
    if (!wipe) return;
    wipe.classList.remove('cover');
    wipe.classList.add('leave');
    setTimeout(function () {
      wipe.classList.add('reset');
      wipe.classList.remove('leave');
      void wipe.offsetWidth;
      wipe.classList.remove('reset');
    }, 440);
  }
  function plain(e) { return !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey); }

  /* arriving from the entrance: the board starts wiped, then reveals */
  if (root.classList.contains('arrive')) {
    setTimeout(function () {
      if (wipe && !reduce) {
        wipe.classList.add('leave');
        root.classList.remove('arrive');
        setTimeout(function () {
          wipe.classList.add('reset');
          wipe.classList.remove('leave');
          void wipe.offsetWidth;
          wipe.classList.remove('reset');
        }, 440);
      } else { root.classList.remove('arrive'); }
    }, 90);
  }
  /* back button restores a covered page from cache */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && wipe) {
      wipe.classList.add('reset');
      wipe.classList.remove('cover', 'leave');
      void wipe.offsetWidth;
      wipe.classList.remove('reset');
    }
  });

  /* entrance: enter the home page through the wipe */
  $$('[data-enter]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!plain(e) || !canWipe()) return;
      e.preventDefault();
      var href = a.getAttribute('href');
      try { sessionStorage.setItem('nbz32', '1'); } catch (err) { /* ignore */ }
      cover(function () { window.location.href = href; });
    });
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
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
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
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'dots';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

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
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else a quiet inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    var box = a.closest('[data-box]');
    if (!box) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box);
      if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var box = a.closest('[data-box]');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box || document);
      if (m) m.hidden = false;
    });
  });

  /* in-page links go through the wipe (after reserve wiring above) */
  $$('a[href^="#"]').forEach(function (a) {
    if (a.closest('[data-box]')) return;
    var id = (a.getAttribute('href') || '').slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) return;
    a.addEventListener('click', function (e) {
      if (panel && panel.contains(a)) setMenu(false);
      if (!plain(e) || !canWipe()) return;
      e.preventDefault();
      cover(function () {
        target.scrollIntoView();
        try { history.replaceState(null, '', '#' + id); } catch (err) { /* ignore */ }
        uncover();
      });
    });
  });
})();
