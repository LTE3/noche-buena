/* Noche Buena v20 "Medianoche": shared by splash and home. Reads facts from window.NB. */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown + open status ---------- */
  var openAt = Date.parse(NB.openingDate);
  var closeAt = Date.parse(NB.closingDate);
  var wrap = $('#cdWrap');
  var statusEls = $$('[data-status]');
  var nums = { d: $('#cdDays'), h: $('#cdHours'), m: $('#cdMins'), s: $('#cdSecs') };
  var phase = '';

  function openText() {
    if (isNaN(openAt)) return 'Opening night coming soon';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openAt));
    } catch (e) { return ''; }
  }

  function setPhase(p) {
    if (p === phase) return;
    phase = p;
    var big = !!$('.is-splash');
    var text = p === 'before' ? (big ? openText() : 'Opening night: ' + openText())
      : p === 'open' ? 'Now Open' : 'See you next Navidad';
    statusEls.forEach(function (el) {
      el.textContent = text;
      el.classList.toggle('opendate--big', big && p !== 'before');
    });
    if (wrap) wrap.hidden = p !== 'before';
  }

  function tick() {
    var now = Date.now();
    if (isNaN(openAt) || now < openAt) {
      setPhase('before');
      if (!isNaN(openAt) && nums.d) {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        nums.d.textContent = pad(Math.floor(s / 86400));
        nums.h.textContent = pad(Math.floor(s % 86400 / 3600));
        nums.m.textContent = pad(Math.floor(s % 3600 / 60));
        nums.s.textContent = pad(s % 60);
      }
    } else if (isNaN(closeAt) || now < closeAt) {
      setPhase('open');
    } else {
      setPhase('closed');
    }
  }
  tick();
  var timer = setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });

  /* ---------- home only below ---------- */
  var menuBtn = $('#menuBtn');
  var menu = $('#menu');
  if (!menuBtn || !menu) return;

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 860 && !menu.hidden) setMenu(false); });

  /* flags from config */
  var flagsEl = $('#flags');
  if (flagsEl && NB.flags && NB.flags.length) {
    flagsEl.innerHTML = '';
    NB.flags.forEach(function (f, i) {
      var li = doc.createElement('li');
      li.className = 'flag st';
      li.style.setProperty('--i', 5 + i);
      var img = doc.createElement('img');
      img.src = '../../../assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 96; img.height = 64;
      li.appendChild(img);
      flagsEl.appendChild(li);
    });
    $$('.flag img', flagsEl).forEach(function (img, i) { img.style.setProperty('--i', i); });
  }

  /* hours */
  var list = $('#hoursList');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'hours__d'; d.textContent = h.day;
      var l = doc.createElement('span'); l.className = 'hours__l';
      var t = doc.createElement('span'); t.className = 'hours__t'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      list.appendChild(li);
    });
  }
  if (NB.closedLine && $('#closedLine')) $('#closedLine').textContent = NB.closedLine;

  /* location */
  if (NB.venue && $('#locVenue')) $('#locVenue').textContent = NB.venue;
  if ($('#locAddr')) $('#locAddr').textContent = NB.address || NB.area || '';
  if (NB.area && $('#locArea')) $('#locArea').textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a = $('#mapApple'), g = $('#mapGoogle');
    a.href = 'https://maps.apple.com/?q=' + q; a.hidden = false;
    g.href = 'https://www.google.com/maps/search/?api=1&query=' + q; g.hidden = false;
  }
  if (NB.instagram && $('#igLink')) {
    $('#igLink').href = 'https://instagram.com/' + NB.instagram;
    $('#igWrap').hidden = false;
  }

  /* reserve + inquire buttons */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.href = 'mailto:' + NB.email;
  });
  $$('[data-act="soon"]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
      var note = b.parentNode.querySelector('.soon');
      if (note) note.hidden = false;
    });
  });

  /* scroll reveals, once */
  var rv = $$('.rv');
  function show(el) {
    el.classList.add('in');
    setTimeout(function () { el.classList.remove('rv', 'in'); }, 1600);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(show);
  }
})();
