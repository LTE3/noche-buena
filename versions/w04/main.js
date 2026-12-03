/* Noche Buena w04: marquee letters, reader board, countdown, box office shutter. */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- marquee letters slot in one by one ---------- */
  function buildRow(row) {
    var txt = row.getAttribute('data-letters') || row.textContent || '';
    var base = parseInt(row.getAttribute('data-delay') || '0', 10) || 0;
    row.textContent = '';
    for (var i = 0; i < txt.length; i++) {
      var t = el('span', 'tile', txt.charAt(i));
      t.style.setProperty('--i', String(i + base));
      row.appendChild(t);
    }
    row.classList.add('built');
  }
  $$('.row[data-letters]').forEach(buildRow);

  // now and then one letter pops out and slots back in
  var wmTiles = $$('.wordmark .tile');
  var reTimer = null;
  function reslot() {
    if (document.hidden || !wmTiles.length) return;
    var t = wmTiles[Math.floor(Math.random() * wmTiles.length)];
    t.classList.remove('re');
    void t.offsetWidth;
    t.classList.add('re');
  }
  function startReslot() {
    if (RM || reTimer || !wmTiles.length) return;
    reTimer = setInterval(reslot, 5200);
  }
  function stopReslot() { if (reTimer) { clearInterval(reTimer); reTimer = null; } }

  /* ---------- reader board: changeable letters ---------- */
  var board = $('[data-board]');
  var boardRow = board ? $('[data-board-row]', board) : null;
  var boardTimer = null;
  var boardMsgs = board ? (board.getAttribute('data-board') || '').split('|').filter(Boolean) : [];
  var boardIdx = 0;

  function renderBoard(text) {
    if (!boardRow) return;
    boardRow.textContent = '';
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      var t = el('span', c === ' ' ? 'tile sp' : 'tile ti', c === ' ' ? '' : c);
      t.style.setProperty('--i', String(i));
      boardRow.appendChild(t);
    }
  }
  function nextBoard() {
    if (document.hidden || !boardRow || boardMsgs.length < 2) return;
    var tiles = $$('.tile', boardRow);
    tiles.forEach(function (t, i) {
      t.classList.remove('ti');
      t.style.setProperty('--o', String(i));
      t.classList.add('out');
    });
    setTimeout(function () {
      boardIdx = (boardIdx + 1) % boardMsgs.length;
      renderBoard(boardMsgs[boardIdx]);
    }, 16 * tiles.length + 300);
  }
  function startBoard() {
    if (boardTimer || RM || boardMsgs.length < 2) return;
    boardTimer = setInterval(nextBoard, 4200);
  }
  function stopBoard() { if (boardTimer) { clearInterval(boardTimer); boardTimer = null; } }
  if (boardRow && boardMsgs.length) renderBoard(boardMsgs[0]);

  /* ---------- opening status + countdown ---------- */
  var cdGrid = $('[data-cd-grid]');
  var statusEls = $$('[data-status]');
  var cdNums = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cdNums[k] = $('[data-cd="' + k + '"]'); });
  var openMs = Date.parse(NB.openingDate || '');
  var closeMs = Date.parse(NB.closingDate || '');
  var cdTimer = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openMs));
    } catch (e) { return ''; }
  }
  function setStatus(txt) { statusEls.forEach(function (s) { s.textContent = txt; }); }
  function tick() {
    var now = Date.now();
    if (isNaN(openMs)) {
      if (cdGrid) cdGrid.hidden = true;
      return;
    }
    if (now < openMs) {
      var diff = Math.floor((openMs - now) / 1000);
      var d = Math.floor(diff / 86400);
      var h = Math.floor((diff % 86400) / 3600);
      var m = Math.floor((diff % 3600) / 60);
      var s = diff % 60;
      if (cdNums.d) cdNums.d.textContent = pad(d);
      if (cdNums.h) cdNums.h.textContent = pad(h);
      if (cdNums.m) cdNums.m.textContent = pad(m);
      if (cdNums.s) cdNums.s.textContent = pad(s);
      if (cdGrid) cdGrid.hidden = false;
      var f = fmtOpen();
      setStatus(f ? 'Opening night: ' + f : 'Opening night');
    } else if (isNaN(closeMs) || now < closeMs) {
      if (cdGrid) cdGrid.hidden = true;
      setStatus('Now Open');
    } else {
      if (cdGrid) cdGrid.hidden = true;
      setStatus('See you next Navidad');
    }
  }
  function startCd() {
    if (cdTimer) return;
    tick();
    cdTimer = setInterval(tick, 1000);
  }
  function stopCd() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  if (statusEls.length || cdGrid) startCd();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stopReslot(); stopBoard(); stopCd(); }
    else { startReslot(); startBoard(); if (statusEls.length || cdGrid) startCd(); }
  });
  startReslot();
  startBoard();

  /* ---------- config-driven content ---------- */
  var hoursList = $('[data-hours]');
  if (hoursList && Array.isArray(NB.hours) && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    hoursList.textContent = '';
    NB.hours.forEach(function (row) {
      var li = el('li');
      var d = el('span', 'd', row.day);
      li.appendChild(d);
      if (row.day === today) li.appendChild(el('span', 'tonight', 'Tonight'));
      li.appendChild(el('span', 'lead'));
      li.appendChild(el('span', 't', row.time));
      hoursList.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  var pkg = $('[data-pkg]');
  if (pkg && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pkg.textContent = '';
    NB.packageIncludes.forEach(function (x) { pkg.appendChild(el('li', null, x)); });
  }

  var vEl = $('[data-venue]'), aEl = $('[data-address]'), arEl = $('[data-area]');
  if (vEl && NB.venue) vEl.textContent = NB.venue;
  if (aEl && NB.address) aEl.textContent = NB.address;
  if (arEl && NB.area) arEl.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), gg = $('[data-google]');
    if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.setAttribute('href', 'https://instagram.com/' + String(NB.instagram).replace(/^@/, ''));
    ig.hidden = false;
  }

  /* ---------- reserve + inquire buttons ---------- */
  function showState(a, msg) {
    var tk = a.closest('.tk');
    var st = tk ? $('.state', tk) : null;
    if (!st) return;
    if (msg) st.textContent = msg;
    st.hidden = false;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.closest('.tk')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showState(a); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else if (a.closest('.tk')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showState(a); });
    }
  });

  /* ---------- menu ---------- */
  var menuBtn = $('[data-menu-btn]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    $$('[data-menu-link]', menu).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (menu.contains(e.target) || menuBtn.contains(e.target)) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rvs = $$('.rv');
  function showAll() { rvs.forEach(function (n) { n.classList.add('shown'); }); }
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      rvs.forEach(function (n) { io.observe(n); });
    } else { showAll(); }
  }

  /* ---------- box office shutter ---------- */
  var booth = $('[data-booth]');
  var shutter = $('[data-shutter]');
  function lift() {
    if (shutter) {
      shutter.classList.add('up');
      shutter.setAttribute('aria-hidden', 'true');
      shutter.setAttribute('tabindex', '-1');
    }
  }
  if (booth && shutter) {
    if (RM || !('IntersectionObserver' in window)) {
      lift();
    } else {
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { setTimeout(lift, 300); so.disconnect(); }
        });
      }, { threshold: 0.2 });
      so.observe(booth);
    }
    shutter.addEventListener('click', lift);
    shutter.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lift(); }
    });
    booth.addEventListener('focusin', lift);
  }
})();
