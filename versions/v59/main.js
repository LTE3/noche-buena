/* Noche Buena v59: the back bar. Shelves, bottles, countdown, nav, reveals, shaker. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (window.__nbFs) { clearTimeout(window.__nbFs); }

  /* ---------- shared SVG defs (bottle glass, paper, brass, stools) ---------- */
  function lq(id, a, b) {
    return '<linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".42" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient>';
  }
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    lq('lq0', '#5A2806', '#E0902A') + lq('lq1', '#4A0610', '#D01A32') + lq('lq2', '#8A5A10', '#F6D26A') +
    lq('lq3', '#9E8E74', '#F7EEDA') + lq('lq4', '#150808', '#5A3226') + lq('lq5', '#8A1A3A', '#E8506E') +
    '<linearGradient id="paper" x1="0" x2="1"><stop offset="0" stop-color="#E7D3AE"/><stop offset=".5" stop-color="#FBF0D8"/><stop offset="1" stop-color="#DCC59B"/></linearGradient>' +
    '<linearGradient id="gld" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".35" stop-color="#E6B34F"/><stop offset=".6" stop-color="#A8731E"/><stop offset="1" stop-color="#F3D27A"/></linearGradient>' +
    '<linearGradient id="brassH" x1="0" x2="1"><stop offset="0" stop-color="#7A4D12"/><stop offset=".3" stop-color="#F6D98A"/><stop offset=".5" stop-color="#FFF3C4"/><stop offset=".75" stop-color="#C28A2A"/><stop offset="1" stop-color="#6D4710"/></linearGradient>' +
    '<radialGradient id="lthT" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#E8283F"/><stop offset="1" stop-color="#7A0B18"/></radialGradient>' +
    '<linearGradient id="lthS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A30F20"/><stop offset="1" stop-color="#4A0812"/></linearGradient>' +
    '<pattern id="stoolp" width="72" height="78" patternUnits="userSpaceOnUse">' +
    '<ellipse cx="36" cy="75" rx="17" ry="3.5" fill="url(#brassH)"/>' +
    '<rect x="33.5" y="26" width="5" height="48" fill="url(#brassH)"/>' +
    '<ellipse cx="36" cy="52" rx="10" ry="2.6" fill="none" stroke="url(#brassH)" stroke-width="2"/>' +
    '<path d="M12 17V24Q36 34 60 24V17Z" fill="url(#lthS)"/>' +
    '<ellipse cx="36" cy="17" rx="24" ry="8" fill="url(#lthT)"/>' +
    '<ellipse cx="36" cy="17" rx="24" ry="8" fill="none" stroke="#F3D27A" stroke-width="1.2"/>' +
    '<path d="M21 15Q30 11 41 12" stroke="#fff" stroke-opacity=".38" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '</pattern></defs></svg>';
  var holder = doc.createElement('div');
  holder.innerHTML = DEFS;
  if (doc.body && holder.firstChild) { doc.body.insertBefore(holder.firstChild, doc.body.firstChild); }

  /* ---------- bottles ---------- */
  var TYPES = [
    { d: 'M16 6h8v38c0 8 10 10 10 22v50q0 2-2 2H8q-2 0-2-2V66c0-12 10-14 10-22z', cap: [15, 1, 10, 7], foil: [16, 12, 8, 10], l: [8, 70, 24, 28] },
    { d: 'M14 8h12v18l6 6v84q0 2-2 2H10q-2 0-2-2V32l6-6z', cap: [13, 3, 14, 6], foil: [14, 9, 12, 5], l: [9, 50, 22, 44] },
    { d: 'M15 10h10v22c0 10 8 14 8 26v58q0 2-2 2H9q-2 0-2-2V58c0-12 8-16 8-26z', cap: [14, 4, 12, 8], foil: [15, 12, 10, 6], l: [8, 66, 24, 30] },
    { d: 'M16 8h8v20c9 3 13 13 13 26v58q0 6-6 6H9q-6 0-6-6V54c0-13 4-23 13-26z', stopper: true, l: [7, 60, 26, 36] },
    { d: 'M17 4h6v52c4 3 6 6 6 12v48q0 2-2 2H13q-2 0-2-2V68c0-6 2-9 6-12z', cap: [16, 0, 8, 6], foil: [17, 8, 6, 8], l: [12, 74, 16, 30] },
    { d: 'M15 44h10v8c8 2 12 8 12 18v46q0 2-2 2H5q-2 0-2-2V70c0-10 4-16 12-18z', cap: [14, 39, 12, 6], foil: [15, 46, 10, 4], l: [7, 76, 26, 30] }
  ];
  var CAPS = ['#E6B34F', '#C8102E', '#F6E7CC', '#A8731E', '#7A0B18'];
  function rnd(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function bottle(r, idx) {
    var t = TYPES[Math.floor(r() * TYPES.length)];
    var q = Math.floor(r() * 6);
    var st = Math.floor(r() * 3);
    var hp = Math.round(74 + r() * 26);
    var cap = CAPS[Math.floor(r() * CAPS.length)];
    var L = t.l, cx = L[0] + L[2] / 2, cy = L[1] + L[3] / 2, i;
    var s = '<svg viewBox="0 0 40 120" style="height:' + hp + '%" aria-hidden="true" focusable="false">';
    s += '<path d="' + t.d + '" fill="url(#lq' + q + ')"/>';
    s += '<path d="' + t.d + '" fill="none" stroke="rgba(255,235,190,.4)" stroke-width="1"/>';
    if (t.foil) { s += '<rect x="' + t.foil[0] + '" y="' + t.foil[1] + '" width="' + t.foil[2] + '" height="' + t.foil[3] + '" fill="url(#gld)"/>'; }
    if (t.stopper) { s += '<ellipse cx="20" cy="6" rx="7" ry="5" fill="url(#gld)"/>'; }
    else { s += '<rect x="' + t.cap[0] + '" y="' + t.cap[1] + '" width="' + t.cap[2] + '" height="' + t.cap[3] + '" rx="1.5" fill="' + cap + '"/>'; }
    s += '<rect x="' + L[0] + '" y="' + L[1] + '" width="' + L[2] + '" height="' + L[3] + '" rx="1.5" fill="url(#paper)"/>';
    if (st === 0) {
      s += '<rect x="' + L[0] + '" y="' + L[1] + '" width="' + L[2] + '" height="3" fill="#C28A2A"/>';
      s += '<path d="M' + cx + ' ' + (cy - 5) + 'l4 5-4 5-4-5z" fill="#B3121F"/>';
    } else if (st === 1) {
      s += '<rect x="' + L[0] + '" y="' + (L[1] + L[3] * 0.5) + '" width="' + L[2] + '" height="' + (L[3] * 0.5) + '" rx="1.5" fill="#9B0F1E"/>';
      s += '<rect x="' + L[0] + '" y="' + (L[1] + L[3] * 0.5 - 1) + '" width="' + L[2] + '" height="1.6" fill="#C28A2A"/>';
    } else {
      for (i = 0; i < 3; i++) {
        s += '<rect x="' + (L[0] + L[2] * 0.15) + '" y="' + (L[1] + 5 + i * 5) + '" width="' + (L[2] * (i === 1 ? 0.5 : 0.7)) + '" height="1.3" fill="#2B0A0C" opacity=".6"/>';
      }
    }
    s += '<rect class="gl" x="' + (L[0] + 2) + '" y="' + L[1] + '" width="3" height="' + (L[3] + 10) + '" rx="1.5" fill="#fff" style="animation-delay:' + (idx * 0.28).toFixed(2) + 's"/>';
    s += '</svg>';
    return { s: s, hp: hp };
  }
  function fillShelf(shelf, seed) {
    var box = $('.shelf-bottles', shelf);
    if (!box) { return; }
    var W = shelf.clientWidth || window.innerWidth;
    var H = box.clientHeight || 70;
    var r = rnd(seed), html = '', used = 0, i = 0, b;
    while (used < W + 60 && i < 90) {
      b = bottle(r, i);
      html += b.s;
      used += (H * b.hp / 100) / 3 + 5;
      i++;
    }
    box.innerHTML = html;
    shelf.setAttribute('data-w', String(W));
  }
  function buildShelves() {
    $$('.shelf').forEach(function (sh, n) { fillShelf(sh, 1234 + n * 977); });
  }
  buildShelves();

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      $$('.shelf').forEach(function (sh, n) {
        var w = sh.clientWidth || window.innerWidth;
        var old = parseInt(sh.getAttribute('data-w') || '0', 10);
        if (Math.abs(w - old) > 40) { fillShelf(sh, 1234 + n * 977); }
      });
    }, 200);
  });

  /* lights come on row by row */
  $$('.shelf').forEach(function (sh) {
    var row = parseInt(sh.getAttribute('data-row') || '0', 10) || 0;
    if (reduce) { sh.classList.add('lit'); return; }
    setTimeout(function () { sh.classList.add('lit'); }, 160 + row * 230);
  });

  /* ---------- nav ---------- */
  var nav = $('.nav');
  var burger = $('.burger');
  function setNav(open) {
    if (!nav || !burger) { return; }
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
    $$('.panel a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
  }

  /* ---------- reserve wiring ---------- */
  function showSoon(a) {
    var box = a.closest('.card, .plaque');
    var p = box ? $('.soon', box) : null;
    if (p) { p.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
    } else {
      a.setAttribute('href', '#reserve');
      if (a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function () { showSoon(a); });
    }
  });
  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li');
      li.textContent = t;
      pk.appendChild(li);
    });
  }

  /* ---------- hours, location ---------- */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.setAttribute('data-day', h.day);
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var dots = doc.createElement('i'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
  $$('[data-venue]').forEach(function (e) { if (NB.venue) { e.textContent = NB.venue; } });
  $$('[data-address]').forEach(function (e) { if (NB.address) { e.textContent = NB.address; } });
  $$('[data-area]').forEach(function (e) { if (NB.area) { e.textContent = NB.area; } });
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]').forEach(function (e) { e.hidden = false; });
    var am = $('[data-apple]'); if (am) { am.setAttribute('href', 'https://maps.apple.com/?q=' + q); }
    var gm = $('[data-google]'); if (gm) { gm.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q); }
  }
  if (NB.instagram) {
    $$('[data-ig]').forEach(function (e) { e.hidden = false; e.setAttribute('href', 'https://instagram.com/' + NB.instagram); });
  }

  /* ---------- countdown + state ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  function two(n) { return n < 10 ? '0' + n : String(n); }
  function openingText() {
    if (isNaN(opens)) { return 'Opening night coming soon'; }
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(opens)) + ' ET';
    } catch (e) { return 'Opening night coming soon'; }
  }
  var todayName = '';
  try { todayName = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e2) { todayName = ''; }
  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) { state = (isNaN(closes) || now < closes) ? 'open' : 'closed'; }
    root.setAttribute('data-state', state);
    var txt = state === 'before' ? ('Opening night: ' + openingText()) : (state === 'open' ? 'Now Open. La casa is open.' : 'See you next Navidad');
    $$('[data-status]').forEach(function (e) { e.textContent = txt; });
    if (state === 'before' && !isNaN(opens)) {
      var s = Math.max(0, Math.floor((opens - now) / 1000));
      var map = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(map).forEach(function (k) {
        var el = $('[data-cd-' + k + ']');
        if (el) { el.textContent = k === 'd' ? String(map[k]) : two(map[k]); }
      });
    }
    $$('.hrs li').forEach(function (li) {
      li.classList.toggle('today', state === 'open' && li.getAttribute('data-day') === todayName);
    });
  }
  tick();
  var timer = setInterval(tick, 1000);
  doc.addEventListener('visibilitychange', function () {
    clearInterval(timer);
    if (!doc.hidden) { tick(); timer = setInterval(tick, 1000); }
  });

  /* ---------- reveals ---------- */
  var rv = $$('.rv, .tent');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* flip a reserved sign again on tap */
  $$('.flap').forEach(function (f) {
    f.addEventListener('click', function () {
      if (reduce) { return; }
      f.style.animation = 'none';
      void f.offsetWidth;
      f.style.animation = 'flip .85s cubic-bezier(.23,1,.32,1) both';
    });
  });

  /* ---------- the shaker ---------- */
  var shaker = $('.shaker');
  var say = $('[data-say]');
  var drops = $('.drops');
  var TOASTS = ['¡Salud!', '¡Feliz Navidad!', '¡Que viva la parranda!', '¡Pa\' arriba!', '¡Dale!'];
  var last = -1, busy = false;
  if (shaker) {
    shaker.addEventListener('click', function () {
      if (busy) { return; }
      busy = true;
      var n;
      do { n = Math.floor(Math.random() * TOASTS.length); } while (n === last);
      last = n;
      shaker.classList.remove('go');
      if (drops) { drops.classList.remove('go'); }
      void shaker.offsetWidth;
      shaker.classList.add('go');
      if (drops) { drops.classList.add('go'); }
      if (say) { say.textContent = '...'; }
      setTimeout(function () {
        if (say) { say.textContent = TOASTS[n]; }
        shaker.classList.remove('go');
        if (drops) { drops.classList.remove('go'); }
        busy = false;
      }, reduce ? 0 : 950);
    });
  }
})();
