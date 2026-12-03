(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* main.js is running: cancel the "show everything" failsafe */
  if (window.__nbFs) { clearTimeout(window.__nbFs); }

  /* ---------- gold sunbursts (lines that draw themselves) ---------- */
  var uid = 0;
  function r2(v) { return Math.round(v * 100) / 100; }
  function buildSunburst(el) {
    var n = parseInt(el.getAttribute('data-n'), 10) || 28;
    var half = el.hasAttribute('data-half');
    var r0 = parseFloat(el.getAttribute('data-r0')) || 20;
    var r1 = parseFloat(el.getAttribute('data-r1')) || 160;
    var sw = parseFloat(el.getAttribute('data-sw')) || 1.2;
    var R = r1 + 6;
    var id = 'sbg' + (++uid);
    var vb = half ? [-R, -R, 2 * R, R + 8] : [-R, -R, 2 * R, 2 * R];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(' ') + '" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="' + R + '">' +
      '<stop offset="0" stop-color="#C98E2E"/><stop offset=".3" stop-color="#F7DC92"/><stop offset=".7" stop-color="#E2B24E"/>' +
      '<stop offset="1" stop-color="#A97A28" stop-opacity=".4"/></radialGradient></defs>' +
      '<g fill="none" stroke="url(#' + id + ')" stroke-width="' + sw + '" stroke-linecap="butt">';
    var count = half ? n + 1 : n;
    var i, a, len, c, sn;
    for (i = 0; i < count; i++) {
      a = half ? Math.PI + i * Math.PI / n : i * 2 * Math.PI / n;
      len = (i % 4 === 0) ? 1 : (i % 2 === 0 ? 0.82 : 0.58);
      c = Math.cos(a); sn = Math.sin(a);
      var rr = r0 + (r1 - r0) * len;
      s += '<line class="ray" pathLength="1" style="--i:' + i + '" x1="' + r2(c * r0) + '" y1="' + r2(sn * r0) +
        '" x2="' + r2(c * rr) + '" y2="' + r2(sn * rr) + '"/>';
    }
    var rings = [r0 - Math.min(5, r0 * 0.5), r0 + (r1 - r0) * 0.12];
    for (i = 0; i < rings.length; i++) {
      var rg = rings[i];
      if (rg <= 1) { continue; }
      if (half) {
        s += '<path class="ray" pathLength="1" style="--i:' + (count + i) + '" d="M' + r2(-rg) + ' 0A' + r2(rg) + ' ' + r2(rg) + ' 0 0 1 ' + r2(rg) + ' 0"/>';
      } else {
        s += '<circle class="ray" pathLength="1" style="--i:' + (count + i) + '" r="' + r2(rg) + '"/>';
      }
    }
    s += '</g>';
    if (half) {
      var d = Math.min(r0 * 0.7, 6);
      s += '<path d="M0 ' + (-d) + 'L' + d + ' 0L0 ' + d * 0.6 + 'L' + (-d) + ' 0Z" fill="#F7DC92"/>';
    }
    s += '</svg>';
    el.innerHTML = s;
  }
  var bursts = qsa('[data-sunburst]');
  bursts.forEach(function (el) { try { buildSunburst(el); el.classList.add('sb'); } catch (e) { /* art only */ } });

  /* ---------- reveals ---------- */
  var panels = qsa('.panel');
  var loose = qsa('.rv').filter(function (el) { return !el.closest('.panel'); });
  var reduced = reduce || !('IntersectionObserver' in window);
  if (reduced) {
    bursts.forEach(function (el) { el.classList.add('on'); });
    panels.forEach(function (el) { el.classList.add('open'); });
    loose.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var t = en.target;
        if (t.classList.contains('panel')) { t.classList.add('open'); }
        else if (t.classList.contains('rv')) { t.classList.add('in'); }
        else { t.classList.add('on'); }
        io.unobserve(t);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    bursts.forEach(function (el) { io.observe(el); });
    panels.forEach(function (el) { io.observe(el); });
    loose.forEach(function (el) { io.observe(el); });
  }

  /* ---------- countdown ---------- */
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(d);
    } catch (e) { return d.toString(); }
  }
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var openOk = !isNaN(openAt.getTime()), closeOk = !isNaN(closeAt.getTime());
  function phase() {
    var now = Date.now();
    if (!openOk || now < openAt.getTime()) { return 'before'; }
    if (!closeOk || now < closeAt.getTime()) { return 'open'; }
    return 'after';
  }
  var cd = qs('[data-cd]');
  var cdTimer = null;
  function tickCd() {
    if (!cd) { return; }
    var label = qs('[data-cd-label]', cd), date = qs('[data-cd-date]', cd), tiles = qs('[data-cd-tiles]', cd);
    var ph = phase();
    if (ph === 'before') {
      if (label) { label.textContent = 'Opening Night'; }
      if (date) { date.textContent = openOk ? fmtDate(openAt) : 'Opening night coming soon'; date.hidden = false; }
      if (tiles) { tiles.hidden = !openOk; }
      if (openOk) {
        var diff = Math.max(0, openAt.getTime() - Date.now());
        var map = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
        Object.keys(map).forEach(function (k) {
          var b = qs('[data-u="' + k + '"]', cd);
          if (b) { b.textContent = pad(map[k]); }
        });
      }
    } else {
      if (label) { label.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (date) { date.hidden = true; }
      if (tiles) { tiles.hidden = true; }
    }
  }
  function startCd() { if (!cd || cdTimer) { return; } tickCd(); cdTimer = setInterval(tickCd, 1000); }
  function stopCd() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  startCd();

  var note = qs('[data-open-note]');
  if (note) {
    var p = phase();
    note.textContent = p === 'before' ? (openOk ? 'Opening night: ' + fmtDate(openAt) : 'Opening night coming soon')
      : (p === 'open' ? 'Now Open' : 'See you next Navidad');
  }

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { root.classList.add('paused'); stopCd(); }
    else { root.classList.remove('paused'); startCd(); }
  });

  /* ---------- hours, package, location from config ---------- */
  var hoursEl = qs('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('i'); l.className = 'lead';
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      hoursEl.appendChild(li);
    });
  }
  var closedEl = qs('[data-closed]');
  if (closedEl && NB.closedLine) { closedEl.textContent = NB.closedLine; }

  var pkg = qs('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (x) {
      var li = document.createElement('li'); li.textContent = x; pkg.appendChild(li);
    });
  }

  var vEl = qs('[data-venue]'); if (vEl && NB.venue) { vEl.textContent = NB.venue; }
  var aEl = qs('[data-area]'); if (aEl && NB.area) { aEl.textContent = NB.area; }
  var adEl = qs('[data-address]'); if (adEl && NB.address) { adEl.textContent = NB.address; }
  var maps = qs('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = qs('[data-apple]', maps), gg = qs('[data-google]', maps);
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = qs('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---------- reserve + inquire buttons ---------- */
  var url = (NB.reserveUrl || '').trim();
  var email = (NB.email || '').trim();
  function showSoon(btn) {
    var box = btn.closest('.inv-in') || btn.closest('.pin');
    var s = box ? qs('[data-soon]', box) : null;
    if (s) { s.hidden = false; }
  }
  qsa('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    if (a.hasAttribute('data-package-btn')) { a.textContent = 'Notify Me'; }
    a.addEventListener('click', function (e) {
      if (a.closest('.inv-in')) { e.preventDefault(); showSoon(a); }
      /* hero button: default anchor scrolls to #reserve */
    });
  });
  qsa('[data-inquire]').forEach(function (a) {
    if (email) { a.setAttribute('href', 'mailto:' + email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
  });

  /* ---------- menu ---------- */
  var burger = qs('.burger'), menu = qs('#menu');
  function setMenu(open) {
    if (!burger || !menu) { return; }
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    qsa('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { setMenu(false); } });
  }

  /* ---------- elevator doors between the two pages ---------- */
  function makeGate() {
    var g = document.createElement('div');
    g.className = 'gate'; g.setAttribute('aria-hidden', 'true');
    g.appendChild(document.createElement('i')); g.appendChild(document.createElement('i'));
    document.body.appendChild(g);
    return g;
  }
  var enter = qs('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
      e.preventDefault();
      var href = enter.getAttribute('href');
      try { sessionStorage.setItem('nb-w14-gate', '1'); } catch (err) { /* ignore */ }
      var g = makeGate();
      void g.offsetWidth;
      g.classList.add('shut');
      setTimeout(function () { window.location.href = href; }, 680);
    });
  }
  var arrived = false;
  try { arrived = sessionStorage.getItem('nb-w14-gate') === '1'; sessionStorage.removeItem('nb-w14-gate'); } catch (err) { arrived = false; }
  if (arrived && !enter && !reduce) {
    var g2 = makeGate();
    g2.classList.add('instant', 'shut');
    void g2.offsetWidth;
    g2.classList.remove('instant');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { g2.classList.remove('shut'); });
    });
    setTimeout(function () { if (g2.parentNode) { g2.parentNode.removeChild(g2); } }, 1400);
  }
  /* back/forward cache: never leave a shut gate on screen */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { qsa('.gate').forEach(function (g) { g.parentNode.removeChild(g); }); }
  });
})();
