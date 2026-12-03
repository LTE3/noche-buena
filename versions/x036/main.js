/* Noche Buena x036: fire escape. Shared by splash and home */
(function () {
  'use strict';
  document.documentElement.setAttribute('data-ok', '1');
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---- string lights: build bulbs, then switch them on one by one ---- */
  var strings = $$('[data-bulbs]');
  strings.forEach(function (ul) {
    var n = parseInt(ul.getAttribute('data-bulbs'), 10) || 9;
    for (var i = 0; i < n; i++) {
      var li = document.createElement('li');
      var t = i / (n - 1);
      li.style.setProperty('--i', i);
      li.style.setProperty('--y', Math.round(Math.sin(t * Math.PI) * 18) + 'px');
      ul.appendChild(li);
    }
  });
  function lightUp(ul) { ul.classList.add('on'); }
  if ('IntersectionObserver' in window) {
    var bo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { lightUp(e.target); bo.unobserve(e.target); } });
    }, { threshold: 0.2 });
    strings.forEach(function (ul) { bo.observe(ul); });
  } else { strings.forEach(lightUp); }
  setTimeout(function () { strings.forEach(function (ul) { if (!ul.classList.contains('on')) { var r = ul.getBoundingClientRect(); if (r.top < window.innerHeight) lightUp(ul); } }); }, 600);

  /* ---- signature: tap the lights, the whole escape goes party mode ---- */
  var lights = $('[data-lights]');
  if (lights) {
    lights.addEventListener('click', function () {
      var on = document.body.classList.toggle('party');
      lights.setAttribute('aria-pressed', on ? 'true' : 'false');
      lightUp(lights);
      $$('[data-bulbs]').forEach(lightUp);
    });
  }

  /* ---- zigzag stairs between landings ---- */
  $$('[data-flight]').forEach(function (el) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 88');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    function line(d, w, c) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d); p.setAttribute('stroke', c); p.setAttribute('stroke-width', w);
      svg.appendChild(p);
    }
    line('M8 0 L8 6 L92 82 L92 88', 5, '#0b0305');
    line('M18 0 L18 6 L102 82', 5, '#0b0305');
    var d = '';
    for (var i = 1; i < 9; i++) {
      var x = 8 + i * 10.4, y = 6 + i * 8.4;
      d += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' l10 0 ';
    }
    line(d, 3, '#3a1a1e');
    el.appendChild(svg);
  });

  /* ---- reserve and inquire buttons ---- */
  function showSoon(a, e) {
    var c = a.closest('[data-card]');
    var n = c ? $('[data-soon]', c) : null;
    if (n) { e.preventDefault(); n.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena private event')); }
    else { a.setAttribute('href', '#reserve'); a.addEventListener('click', function (e) { showSoon(a, e); }); }
  });

  /* ---- countdown ---- */
  var open = new Date(NB.openingDate).getTime();
  var close = new Date(NB.closingDate).getTime();
  var wrap = $('[data-cd-wrap]');
  var st = $('[data-cd-status]');
  var cells = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
  function dateLabel() {
    try {
      return 'Opening night: ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ' ET';
    } catch (e) { return ''; }
  }
  function tick() {
    if (!wrap && !st) return;
    var now = Date.now();
    if (isNaN(open)) { if (wrap) wrap.hidden = true; if (st) st.textContent = 'Opening night coming soon'; return; }
    if (now < open) {
      var t = Math.floor((open - now) / 1000);
      var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(v).forEach(function (k) { if (cells[k]) cells[k].textContent = pad(v[k]); });
      if (wrap) wrap.hidden = false;
      if (st) st.textContent = dateLabel();
    } else if (!isNaN(close) && now >= close) {
      if (wrap) wrap.hidden = true;
      if (st) st.textContent = 'See you next Navidad';
    } else {
      if (wrap) wrap.hidden = true;
      if (st) st.textContent = 'Now Open';
    }
  }
  var timer = null;
  function startTimer() { if (!timer) timer = setInterval(tick, 1000); }
  function stopTimer() { clearInterval(timer); timer = null; }
  if (wrap || st) {
    tick(); startTimer();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopTimer(); else { tick(); startTimer(); } });
  }

  /* ---- splash: climb the ladder, rungs light up, then enter ---- */
  var enter = $('[data-enter]');
  if (enter && !reduce) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      document.body.classList.add('go');
      setTimeout(function () { window.location.href = enter.getAttribute('href'); }, 900);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('go'); });
  }

  /* ---- menu ---- */
  var btn = $('[data-menu-btn]');
  var menu = $('[data-menu]');
  if (btn && menu) {
    var setMenu = function (o) {
      menu.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- hours ---- */
  var hb = $('[data-hours]');
  if (hb && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hb.innerHTML = '';
    NB.hours.forEach(function (h) {
      var r = document.createElement('div');
      r.className = 'hrow' + (today === h.day ? ' today' : '');
      var a = document.createElement('span'); a.className = 'hday'; a.textContent = h.day;
      var b = document.createElement('span'); b.className = 'htime'; b.textContent = h.time;
      r.appendChild(a); r.appendChild(b); hb.appendChild(r);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---- reveals ---- */
  var rv = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---- location ---- */
  function setText(sel, v) { if (!v) return; $$(sel).forEach(function (e) { e.textContent = v; }); }
  setText('[data-venue]', NB.venue);
  setText('[data-address]', NB.address);
  setText('[data-area]', NB.area);
  var maps = $('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'); var gg = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    } else { maps.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
})();
