/* Noche Buena x042: newsstand. Shared by the entrance and home pages. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var assets = doc.body.getAttribute('data-assets') || '';
  window.__nbok = 1;

  /* ---------- flags: 3x3 rack, tap to name ---------- */
  var flagBox = $('[data-flags]');
  var nameEl = $('[data-flagname]');
  var nameTimer = 0;
  var DEFAULT_NAME = 'Nine flags, one Noche Buena';
  if (flagBox && NB.flags && NB.flags.length) {
    flagBox.innerHTML = '';
    NB.flags.forEach(function (f) {
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'pocket';
      b.setAttribute('data-name', f.name);
      var im = doc.createElement('img');
      im.src = assets + 'flags/' + f.code + '.' + f.ext;
      im.alt = f.name; im.width = 60; im.height = 40;
      b.appendChild(im); flagBox.appendChild(b);
    });
  }
  if (flagBox) {
    flagBox.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.pocket') : null;
      if (!b) return;
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (nameEl) {
        nameEl.textContent = b.getAttribute('data-name') || '';
        clearTimeout(nameTimer);
        nameTimer = setTimeout(function () { nameEl.textContent = DEFAULT_NAME; }, 3200);
      }
    });
  }

  /* ---------- signature: flip the stack of covers ---------- */
  var stack = $('[data-stack]');
  if (stack) {
    var covers = $$('.cover', stack);
    var order = covers.slice();
    var dots = $$('[data-dots] i');
    var busy = false;
    var layout = function () {
      order.forEach(function (c, i) {
        c.style.setProperty('--p', i);
        if (i === 0) { c.setAttribute('data-top', ''); c.removeAttribute('inert'); c.removeAttribute('aria-hidden'); }
        else { c.removeAttribute('data-top'); c.setAttribute('inert', ''); c.setAttribute('aria-hidden', 'true'); }
      });
      var idx = covers.indexOf(order[0]);
      dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    };
    var flip = function () {
      if (busy || order.length < 2) return;
      busy = true;
      var top = order[0];
      top.classList.add('fling');
      setTimeout(function () {
        order.push(order.shift());
        top.style.transition = 'none';
        layout();
        top.classList.remove('fling');
        void top.offsetWidth;
        top.style.transition = '';
        busy = false;
      }, 360);
    };
    layout();
    var fb = $('[data-flip]');
    if (fb) fb.addEventListener('click', flip);
    stack.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest && t.closest('a,button')) return;
      var c = t.closest ? t.closest('.cover') : null;
      if (c && c === order[0]) flip();
    });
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

  /* ---------- hours ---------- */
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
      var d = doc.createElement('span'); d.textContent = h.day;
      var t = doc.createElement('span'); t.textContent = h.time;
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
