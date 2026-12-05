/* Noche Buena y20: Grand hotel deco. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- entrance: the doors open, the needle climbs, then we go up ---------- */
  var enter = $('[data-enter]');
  var doors = $('[data-doors]');
  var indicator = $('[data-indicator]');
  var needleI = indicator ? $('[data-needle]', indicator) : null;
  var going = false;
  if (enter && doors) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      e.preventDefault();
      if (going) return;
      going = true;
      var href = enter.getAttribute('href');
      doors.classList.add('open');
      if (needleI) needleI.style.transform = 'rotate(72deg)';
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 600);
    });
    window.addEventListener('pageshow', function () {
      going = false;
      doors.classList.remove('open');
      if (needleI) needleI.style.transform = '';
    });
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

  /* the elevator dial: needle follows the section in view, floors are links */
  var angles = [-72, -36, 0, 36, 72];
  var labels = ['L', '1', '2', '3', '4'];
  var names = ['Lobby', 'About', 'Reserve', 'Hours', 'Location'];
  var needles = $$('[data-needle]');
  var floorBtns = $$('[data-floor]');
  var sections = $$('.floor');
  var readout = $('[data-readout]');
  var dial = $('[data-dial]');
  var dialBtn = $('[data-dial-btn]');
  var cur = 0;

  function say(i) { if (readout) readout.textContent = 'Floor ' + labels[i] + ', ' + names[i]; }
  function setFloor(i) {
    cur = i;
    needles.forEach(function (n) { n.style.transform = 'rotate(' + angles[i] + 'deg)'; });
    floorBtns.forEach(function (b, k) {
      b.classList.toggle('on', k === i);
      if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    say(i);
  }
  setFloor(0);

  if ('IntersectionObserver' in window) {
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var i = parseInt(en.target.getAttribute('data-idx'), 10);
          if (!isNaN(i)) setFloor(i);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { fio.observe(s); });
  }

  function setDial(open) {
    if (!dial || !dialBtn) return;
    dial.classList.toggle('open', open);
    dialBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (dial && dialBtn) {
    dialBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setDial(!dial.classList.contains('open'));
    });
    floorBtns.forEach(function (b, k) {
      b.addEventListener('click', function () { setDial(false); });
      b.addEventListener('mouseenter', function () { say(k); });
      b.addEventListener('focus', function () { say(k); });
      b.addEventListener('mouseleave', function () { say(cur); });
      b.addEventListener('blur', function () { say(cur); });
    });
    document.addEventListener('click', function (e) {
      if (dial.classList.contains('open') && !dial.contains(e.target)) setDial(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dial.classList.contains('open')) { setDial(false); dialBtn.focus(); }
    });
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

  /* hours from config, tonight highlighted */
  var today = '';
  try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      list.appendChild(li);
    });
  }
  if (list && today) {
    $$('li', list).forEach(function (li) {
      var d = $('.d', li);
      if (d && d.textContent === today) li.classList.add('today');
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
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else an inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  $$('[data-inquire]').forEach(function (a) { if (mail) a.setAttribute('href', mail); });
  function note(a) {
    var box = a.closest('[data-box]');
    var m = box ? $('[data-msg]', box) : null;
    if (m) m.hidden = false;
    return !!m;
  }
  $$('[data-reserve]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      // no booking link yet: show the note instead of jumping to the same section
      if (!url && a.closest('[data-box]') && note(a)) e.preventDefault();
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (mail) return;
      if (note(a)) e.preventDefault();
    });
  });
})();
