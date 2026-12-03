/* Noche Buena x041: striped awning. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = doc.body.getAttribute('data-assets') || '';
  window.__nbok = 1;

  /* ---------- flags: zigzag on the valance, tap to name ---------- */
  var flagBox = $('[data-flags]');
  var nameEl = $('[data-flagname]');
  var nameTimer = 0;
  function showName(btn, name) {
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    if (nameEl) {
      nameEl.textContent = name;
      clearTimeout(nameTimer);
      nameTimer = setTimeout(function () { nameEl.textContent = 'Nine flags, one Noche Buena'; }, 3200);
    }
  }
  if (flagBox && NB.flags && NB.flags.length) {
    flagBox.innerHTML = '';
    NB.flags.forEach(function (f, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'flag ' + (i % 2 ? 'b' : 'a');
      b.style.setProperty('--i', i);
      b.setAttribute('data-name', f.name);
      var im = doc.createElement('img');
      im.src = assets + 'flags/' + f.code + '.' + f.ext;
      im.alt = f.name; im.width = 60; im.height = 40;
      b.appendChild(im);
      flagBox.appendChild(b);
    });
  }
  if (flagBox) {
    flagBox.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.flag') : null;
      if (b) showName(b, b.getAttribute('data-name') || '');
    });
  }

  /* ---------- signature: the awning cord ---------- */
  var awning = $('[data-awning]');
  var cord = $('[data-cord]');
  var canopy = $('[data-canopy]');
  function setDown(d) {
    if (!awning) return;
    awning.classList.toggle('down', d);
    if (cord) cord.setAttribute('aria-pressed', d ? 'true' : 'false');
  }
  if (awning) {
    if (RM) { setDown(true); }
    else { setTimeout(function () { setDown(true); }, 250); }
    if (cord) {
      cord.addEventListener('click', function () {
        cord.classList.remove('pull'); void cord.offsetWidth; cord.classList.add('pull');
        setDown(!awning.classList.contains('down'));
      });
    }
    if (canopy) {
      canopy.addEventListener('click', function () { setDown(!awning.classList.contains('down')); });
    }
  }

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || 0).getTime();
  var closeAt = new Date(NB.closingDate || 0).getTime();
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { $$(sel).forEach(function (e) { e.textContent = v; }); }
  var dateStr = '';
  try {
    dateStr = new Date(openAt).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { dateStr = ''; }
  setText('[data-opendate]', dateStr ? '• ' + dateStr : '');
  var lastState = '';
  function tick() {
    var now = Date.now();
    var st = now < openAt ? 'before' : (now < closeAt ? 'open' : 'after');
    if (st !== lastState) {
      lastState = st;
      $$('[data-when]').forEach(function (e) { e.hidden = e.getAttribute('data-when') !== st; });
      root.setAttribute('data-state', st);
      updateNow();
    }
    var s = Math.max(0, Math.floor((openAt - now) / 1000));
    setText('[data-cd="d"]', pad(Math.floor(s / 86400)));
    setText('[data-cd="h"]', pad(Math.floor(s % 86400 / 3600)));
    setText('[data-cd="m"]', pad(Math.floor(s % 3600 / 60)));
    setText('[data-cd="s"]', pad(s % 60));
  }

  /* ---------- hours + open line ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nyNow() {
    var o = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    } catch (e) { return { day: '', min: 0 }; }
    return { day: o.weekday, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function parseRange(s) {
    var m = /(\d+)(?::(\d+))?\s*(AM|PM)\D+(\d+)(?::(\d+))?\s*(AM|PM)/i.exec(s || '');
    if (!m) return null;
    function mn(h, mi, ap) { var x = parseInt(h, 10) % 12; if (/p/i.test(ap)) x += 12; return x * 60 + (parseInt(mi, 10) || 0); }
    return { a: mn(m[1], m[2], m[3]), b: mn(m[4], m[5], m[6]) };
  }
  function isOpenNow() {
    var n = nyNow(), hrs = NB.hours || [], yest = DAYS[(DAYS.indexOf(n.day) + 6) % 7];
    for (var i = 0; i < hrs.length; i++) {
      var r = parseRange(hrs[i].time); if (!r) continue;
      var end = r.b <= r.a ? r.b + 1440 : r.b;
      if (hrs[i].day === n.day && n.min >= r.a && n.min < end) return true;
      if (hrs[i].day === yest && end > 1440 && n.min < end - 1440) return true;
    }
    return false;
  }
  var hoursEl = $('[data-hours]');
  if (hoursEl) {
    var today = nyNow().day;
    (NB.hours || []).forEach(function (h) {
      var li = doc.createElement('li');
      if (h.day === today) li.className = 'today';
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine || '');
  var nowEl = $('[data-now]');
  function updateNow() {
    if (!nowEl) return;
    var st = root.getAttribute('data-state');
    if (st === 'open' && isOpenNow()) nowEl.textContent = 'Abierto: come on in, we are open';
    else if (st === 'before') nowEl.textContent = dateStr ? 'Cerrado until opening night, ' + dateStr : 'Cerrado until opening night';
    else if (st === 'after') nowEl.textContent = 'Cerrado: see you next Navidad';
    else nowEl.textContent = 'Cerrado: back Thursday evening';
  }

  /* ---------- reserve + inquire + maps ---------- */
  function showSoon(a, e) {
    var card = a.closest('[data-card]');
    var n = card ? $('.soon', card) : null;
    if (n) { e.preventDefault(); n.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else { a.setAttribute('href', '#reserve'); if (a.closest('[data-card]')) a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'));
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  var pk = $('[data-package-list]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
  setText('[data-venue]', NB.venue || '');
  setText('[data-address]', NB.address || '');
  setText('[data-area]', NB.area || '');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]').forEach(function (a) {
      a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
      a.hidden = false;
    });
  }
  if (NB.instagram) {
    $$('[data-ig]').forEach(function (a) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; });
  }

  /* ---------- menu ---------- */
  var nav = $('.nav'), burger = $('#menuBtn');
  function setMenu(o) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveal ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (e) { io.observe(e); });
  } else { rv.forEach(function (e) { e.classList.add('in'); }); }

  tick();
  setInterval(tick, 1000);
  root.classList.add('ready');
})();
