/* Noche Buena x136: gold snowflakes. Shared by the entrance page and home. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- opening state + countdown ---------- */
  function state() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    if (isNaN(o) || now < o) { return 'before'; }
    if (!isNaN(c) && now >= c) { return 'after'; }
    return 'open';
  }
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function setText(sel, v) { var el = $(sel); if (el) { el.textContent = String(v); } }

  var cd = $('[data-cd]');
  var nowEl = $('[data-now]');
  var statusEls = $$('[data-status]');
  function tick() {
    var s = state();
    if (cd) { cd.hidden = (s !== 'before'); }
    if (s === 'before') {
      var t = Math.max(0, Math.floor((Date.parse(NB.openingDate) - Date.now()) / 1000));
      setText('[data-cd-d]', Math.floor(t / 86400));
      setText('[data-cd-h]', Math.floor((t % 86400) / 3600));
      setText('[data-cd-m]', Math.floor((t % 3600) / 60));
      setText('[data-cd-s]', t % 60);
    }
    if (nowEl) {
      nowEl.hidden = (s === 'before');
      nowEl.textContent = (s === 'open') ? 'Now Open' : 'See you next Navidad';
    }
    var txt = (s === 'before') ? ('Opening night, ' + fmtOpen()) : (s === 'open') ? 'Now Open' : 'See you next Navidad';
    statusEls.forEach(function (el) {
      if (el.closest && el.closest('.sp') && s !== 'before') { el.textContent = ''; return; }
      el.textContent = txt;
    });
  }
  tick();
  setInterval(function () { if (!doc.hidden) { tick(); } }, 1000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { tick(); } });

  /* ---------- the flake: arms grow one at a time ---------- */
  function rng(seed) {
    var s = seed * 9301 + 49297;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function armSvg(seed) {
    var r = rng(seed);
    var n = 2 + Math.floor(r() * 3);
    var d = '';
    for (var i = 0; i < n; i++) {
      var y = 60 - i * (46 / n);
      var len = 22 - i * 3.5 + r() * 4;
      var dx = len * 0.55, dy = len * 0.85;
      d += 'M30 ' + y.toFixed(1) + 'l' + (-dx).toFixed(1) + ' ' + (-dy).toFixed(1) +
           'M30 ' + y.toFixed(1) + 'l' + dx.toFixed(1) + ' ' + (-dy).toFixed(1);
    }
    return '<svg viewBox="0 0 60 100" aria-hidden="true" focusable="false">' +
      '<path d="M30 100V12"/>' +
      '<path class="tip" d="M30 0L34.5 7L30 14L25.5 7Z"/>' +
      '<g class="br"><path d="' + d + '"/></g></svg>';
  }
  function build(el, count, seed, step) {
    el.classList.add('flake');
    el.innerHTML = '';
    var html = armSvg(seed);
    for (var i = 0; i < count; i++) {
      var a = count === 1 ? 0 : (i * 360 / count);
      var arm = doc.createElement('div');
      arm.className = 'arm';
      arm.style.setProperty('--a', a + 'deg');
      arm.style.setProperty('--dl', (i * step).toFixed(2) + 's');
      arm.innerHTML = html;
      el.appendChild(arm);
    }
    var hub = doc.createElement('i');
    hub.className = 'hubhex';
    el.appendChild(hub);
  }
  function grow(el) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { el.classList.add('go'); });
    });
  }

  var pending = [];
  $$('[data-flake]').forEach(function (el, idx) {
    var kind = el.getAttribute('data-flake');
    var arms = parseInt(el.getAttribute('data-arms') || '6', 10) || 6;
    var seed = parseInt(el.getAttribute('data-seed') || String(7 + idx * 3), 10) || 7;
    build(el, arms, kind === 'main' ? 5 : seed, kind === 'main' ? 0.17 : 0.12);
    if (el.hasAttribute('data-spin')) { el.classList.add('spin'); }
    if (el.closest('.rv')) { pending.push(el); } else { grow(el); }
  });

  /* ---------- tap anywhere in the field to plant a crystal ---------- */
  function plant(host, x, y) {
    var field = $('[data-field]', host);
    if (!field) { return; }
    var rect = field.getBoundingClientRect();
    var S = 84 + Math.floor(Math.random() * 90);
    var f = doc.createElement('div');
    f.className = 'planted';
    f.style.setProperty('--S', S + 'px');
    f.style.left = (x - rect.left - S / 2).toFixed(0) + 'px';
    f.style.top = (y - rect.top - S / 2).toFixed(0) + 'px';
    f.style.transform = 'rotate(' + Math.floor(Math.random() * 60) + 'deg)';
    build(f, 6, 1 + Math.floor(Math.random() * 90), 0.09);
    while (field.children.length >= 10) { field.removeChild(field.firstChild); }
    field.appendChild(f);
    grow(f);
    setTimeout(function () { f.classList.add('fade'); }, 3800);
    setTimeout(function () { if (f.parentNode) { f.parentNode.removeChild(f); } }, 5300);
  }
  $$('[data-plant]').forEach(function (host) {
    var sx = 0, sy = 0, st = 0;
    host.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); });
    host.addEventListener('pointerup', function (e) {
      if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10 || Date.now() - st > 500) { return; }
      var t = e.target;
      if (t && t.closest && t.closest('a')) { return; }
      plant(host, e.clientX, e.clientY);
    });
  });

  /* ---------- flags: tap one to read its name ---------- */
  var cap = $('[data-cap]');
  var flags = $$('[data-flag]');
  var capDefault = cap ? cap.textContent : '';
  flags.forEach(function (f) {
    f.addEventListener('click', function () {
      var on = f.classList.contains('on');
      flags.forEach(function (x) { x.classList.remove('on'); });
      if (!on) { f.classList.add('on'); }
      if (cap) { cap.textContent = on ? capDefault : f.getAttribute('data-flag'); }
    });
  });

  /* ---------- splash: enter la casa ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      e.preventDefault();
      var href = enter.getAttribute('href');
      doc.body.classList.add('leaving');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 650);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showNote(btn) {
    var box = btn.parentNode;
    var note = box ? $('[data-rnote]', box) : null;
    if (note) { note.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.getAttribute('data-reserve') === 'card') {
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event'));
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showNote(a); });
    }
  });

  /* ---------- hours, location, social ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var isToday = (h.day === today);
      li.className = 'htile' + (isToday ? ' today' : '');
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      if (isToday) {
        var tn = doc.createElement('span'); tn.className = 'tn'; tn.textContent = 'Tonight';
        li.appendChild(tn);
      }
      hoursEl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine || '');
  var venue = $('[data-venue]');
  if (venue) { venue.textContent = (NB.venue ? NB.venue + ', ' : '') + (NB.area || 'New York City'); }
  var addr = $('[data-address]');
  if (addr && NB.address) { addr.textContent = NB.address; }
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    ig.hidden = false;
  }

  /* ---------- dock: mark the section you are in ---------- */
  var links = $$('[data-sec]');
  var secs = ['about', 'reserve', 'hours', 'location'].map(function (id) { return doc.getElementById(id); });
  var ticking = false;
  function mark() {
    ticking = false;
    var y = window.innerHeight * 0.4, cur = '';
    secs.forEach(function (s) { if (s && s.getBoundingClientRect().top <= y) { cur = s.id; } });
    links.forEach(function (a) {
      if (a.getAttribute('data-sec') === cur) { a.setAttribute('aria-current', 'true'); }
      else { a.removeAttribute('aria-current'); }
    });
  }
  if (links.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(mark); }
    }, { passive: true });
    mark();
  }

  /* ---------- reveals (and the crystals inside them grow as they arrive) ---------- */
  var rv = $$('.rv');
  function reveal(el) {
    el.classList.add('in');
    $$('.flake', el).forEach(function (f) { if (pending.indexOf(f) > -1) { grow(f); } });
  }
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(reveal);
  }
  /* failsafe: anything still pending after 6 s grows anyway */
  setTimeout(function () { pending.forEach(function (f) { if (!f.classList.contains('go')) { grow(f); } }); }, 6000);
})();
