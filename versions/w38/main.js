/* Noche Buena w38: the midnight rooster. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- sprite: feathers and painted eggs ---------- */
  var EGG = 'M50 6 C74 6 92 48 92 82 C92 110 74 126 50 126 C26 126 8 110 8 82 C8 48 26 6 50 6Z';
  var ZIG = 'M0 0 l10 -9 l10 9 l10 -9 l10 9 l10 -9 l10 9 l10 -9 l10 9 l10 -9 l10 9 l10 -9 l10 9 l10 -9 l10 9';
  var EGGTOP = '<path d="' + EGG + '" fill="none" stroke="#F7D98A" stroke-width="2.6"/><ellipse cx="35" cy="34" rx="8" ry="14" transform="rotate(18 35 34)" fill="#fff" opacity=".28"/>';
  var SPRITE =
    '<svg class="sprite" aria-hidden="true" focusable="false" width="0" height="0"><defs>' +
    '<linearGradient id="gGoldF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE5A6"/><stop offset=".5" stop-color="#E6B04A"/><stop offset="1" stop-color="#9C6B1E"/></linearGradient>' +
    '<linearGradient id="gRedF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EE3A48"/><stop offset=".55" stop-color="#B3121F"/><stop offset="1" stop-color="#620912"/></linearGradient>' +
    '<radialGradient id="gBody" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#EE4552"/><stop offset=".5" stop-color="#B3121F"/><stop offset="1" stop-color="#5A0710"/></radialGradient>' +
    '<radialGradient id="gEggR" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#F2505D"/><stop offset=".55" stop-color="#B3121F"/><stop offset="1" stop-color="#5E0710"/></radialGradient>' +
    '<radialGradient id="gEggG" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFF1BF"/><stop offset=".5" stop-color="#E6B04A"/><stop offset="1" stop-color="#9C6B1E"/></radialGradient>' +
    '<radialGradient id="gEggW" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#A5182A"/><stop offset=".6" stop-color="#6B0A15"/><stop offset="1" stop-color="#3A050A"/></radialGradient>' +
    '<clipPath id="eggClip"><path d="' + EGG + '"/></clipPath>' +
    '</defs>' +
    '<symbol id="ftG" viewBox="0 0 30 150" preserveAspectRatio="none">' +
      '<path d="M15 150 C3 112 -1 52 15 2 C31 52 27 112 15 150Z" fill="url(#gGoldF)" stroke="#7A4D10" stroke-width="1"/>' +
      '<path d="M15 148 L15 12" stroke="#8E101C" stroke-width="1.6"/>' +
      '<path d="M15 128 L5 108 M15 128 L25 108 M15 104 L6 84 M15 104 L24 84 M15 80 L8 62 M15 80 L22 62" stroke="#B3121F" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="15" cy="34" rx="6.5" ry="11" fill="#B3121F" stroke="#7A0A14" stroke-width=".8"/><ellipse cx="15" cy="34" rx="3" ry="6.5" fill="#F7D98A"/><circle cx="15" cy="34" r="1.7" fill="#1C0306"/></symbol>' +
    '<symbol id="ftR" viewBox="0 0 30 150" preserveAspectRatio="none">' +
      '<path d="M15 150 C3 112 -1 52 15 2 C31 52 27 112 15 150Z" fill="url(#gRedF)" stroke="#F7D98A" stroke-width="1.4"/>' +
      '<path d="M15 148 L15 12" stroke="#F7D98A" stroke-width="1.6"/>' +
      '<path d="M15 128 L5 108 M15 128 L25 108 M15 104 L6 84 M15 104 L24 84 M15 80 L8 62 M15 80 L22 62" stroke="#E6B04A" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="15" cy="34" rx="6.5" ry="11" fill="#E6B04A" stroke="#7A4D10" stroke-width=".8"/><ellipse cx="15" cy="34" rx="3" ry="6.5" fill="#B3121F"/><circle cx="15" cy="34" r="1.7" fill="#F7D98A"/></symbol>' +
    /* egg 1: red with gold zigzags and a pink flower */
    '<symbol id="egg1" viewBox="0 0 100 130"><g clip-path="url(#eggClip)"><rect width="100" height="130" fill="url(#gEggR)"/>' +
      '<path d="' + ZIG + '" transform="translate(-4 42)" stroke="#F7D98A" stroke-width="3.2" fill="none"/><path d="' + ZIG + '" transform="translate(-4 108)" stroke="#F7D98A" stroke-width="3.2" fill="none"/>' +
      '<g fill="#FBEED3"><circle cx="22" cy="54" r="1.8"/><circle cx="36" cy="54" r="1.8"/><circle cx="50" cy="54" r="1.8"/><circle cx="64" cy="54" r="1.8"/><circle cx="78" cy="54" r="1.8"/><circle cx="22" cy="96" r="1.8"/><circle cx="36" cy="96" r="1.8"/><circle cx="50" cy="96" r="1.8"/><circle cx="64" cy="96" r="1.8"/><circle cx="78" cy="96" r="1.8"/></g>' +
      '<g fill="#E4577F"><circle cx="50" cy="64" r="6"/><circle cx="58" cy="70" r="6"/><circle cx="55" cy="79" r="6"/><circle cx="45" cy="79" r="6"/><circle cx="42" cy="70" r="6"/></g><circle cx="50" cy="72" r="4.5" fill="#F7D98A"/></g>' + EGGTOP + '</symbol>' +
    /* egg 2: gold with red chevrons */
    '<symbol id="egg2" viewBox="0 0 100 130"><g clip-path="url(#eggClip)"><rect width="100" height="130" fill="url(#gEggG)"/>' +
      '<g stroke="#B3121F" stroke-width="5" fill="none"><path d="M-2 40 l26 14 l26 -14 l26 14 l26 -14"/><path d="M-2 70 l26 14 l26 -14 l26 14 l26 -14"/><path d="M-2 100 l26 14 l26 -14 l26 14 l26 -14"/></g>' +
      '<g fill="#FBEED3"><circle cx="24" cy="38" r="2.4"/><circle cx="76" cy="38" r="2.4"/><circle cx="50" cy="68" r="2.4"/><circle cx="24" cy="98" r="2.4"/><circle cx="76" cy="98" r="2.4"/></g>' +
      '<g fill="#E4577F"><path d="M50 22 l4 6 l-4 6 l-4 -6Z"/></g></g>' + EGGTOP + '</symbol>' +
    /* egg 3: deep wine with gold stripes and a star */
    '<symbol id="egg3" viewBox="0 0 100 130"><g clip-path="url(#eggClip)"><rect width="100" height="130" fill="url(#gEggW)"/>' +
      '<path d="M24 0 V130 M76 0 V130" stroke="#E6B04A" stroke-width="3.4"/><path d="M0 34 H100 M0 104 H100" stroke="#F7D98A" stroke-width="3"/>' +
      '<g fill="#E4577F"><circle cx="37" cy="52" r="2.6"/><circle cx="63" cy="52" r="2.6"/><circle cx="37" cy="86" r="2.6"/><circle cx="63" cy="86" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="118" r="2.6"/></g>' +
      '<path d="M50 48 L55 63 L70 68 L55 73 L50 90 L45 73 L30 68 L45 63Z" fill="#F7D98A" stroke="#A5701F" stroke-width="1"/><circle cx="50" cy="68" r="3" fill="#B3121F"/></g>' + EGGTOP + '</symbol>' +
    '</svg>';
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- the rooster (inline so its head and beak can move) ---------- */
  var ROOSTER =
    '<svg viewBox="-24 0 244 220" aria-hidden="true" focusable="false">' +
    '<ellipse cx="112" cy="214" rx="64" ry="5" fill="#000" opacity=".3"/>' +
    '<path d="M96 172 L92 204 M92 204 L76 208 M92 204 L90 213 M92 204 L106 210 M126 174 L129 204 M129 204 L113 208 M129 204 L128 213 M129 204 L142 210" stroke="#E6B04A" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
    '<path d="M54 112 C40 92 36 64 48 48 L78 52 C76 72 86 90 100 98Z" fill="url(#gBody)"/>' +
    '<path d="M52 108 C48 74 84 60 122 64 C160 68 186 92 180 128 C174 160 138 180 100 176 C70 172 55 142 52 108Z" fill="url(#gBody)" stroke="#F7D98A" stroke-width="1.6"/>' +
    '<path d="M60 62 q6 9 13 0 M63 74 q6 9 13 0 M70 86 q6 9 13 0" stroke="#F7D98A" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M92 100 C120 90 156 100 164 126 C150 150 116 154 96 136 C88 124 88 110 92 100Z" fill="url(#gGoldF)" stroke="#7A4D10" stroke-width="1.2"/>' +
    '<path d="M102 112 q8 10 16 0 q8 10 16 0 q8 10 16 0 M100 126 q8 10 16 0 q8 10 16 0 q8 10 16 0 M104 140 q8 8 16 0 q8 8 16 0" fill="none" stroke="#8E101C" stroke-width="2.2" stroke-linecap="round"/>' +
    '<g fill="#FBEED3"><circle cx="70" cy="128" r="2.4"/><circle cx="78" cy="146" r="2.4"/><circle cx="66" cy="114" r="2.4"/><circle cx="130" cy="72" r="2.4"/><circle cx="148" cy="78" r="2.4"/><circle cx="166" cy="92" r="2.4"/><circle cx="176" cy="112" r="2.4"/><circle cx="112" cy="164" r="2.4"/><circle cx="134" cy="160" r="2.4"/></g>' +
    '<circle cx="86" cy="150" r="4" fill="#E4577F"/>' +
    '<g class="head">' +
      '<circle cx="56" cy="40" r="18" fill="url(#gBody)" stroke="#F7D98A" stroke-width="1.2"/>' +
      '<path d="M44 28 C38 12 50 4 54 14 C56 2 70 2 70 14 C78 10 84 22 74 32Z" fill="#E3283A" stroke="#F7D98A" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M40 54 C34 68 44 74 50 62Z" fill="#E3283A" stroke="#F7D98A" stroke-width="1"/>' +
      '<path d="M39 36 L14 43 L39 47Z" fill="#F2C257" stroke="#7A4D10" stroke-width="1" stroke-linejoin="round"/>' +
      '<path class="jaw" d="M39 47 L17 51 L39 54Z" fill="#C48A2A" stroke="#7A4D10" stroke-width="1" stroke-linejoin="round"/>' +
      '<circle cx="51" cy="37" r="5" fill="#FBEED3" stroke="#1C0306" stroke-width="1"/><circle cx="50" cy="37" r="2.6" fill="#1C0306"/>' +
      '<circle cx="62" cy="46" r="3.4" fill="#E4577F"/>' +
    '</g>' +
    '<g class="snd" fill="none" stroke="#F7D98A" stroke-width="3.2" stroke-linecap="round"><path d="M4 36 q-6 7 0 14"/><path d="M-6 30 q-11 13 0 26"/><path d="M-16 24 q-16 19 0 38"/></g>' +
    '</svg>';
  $$('[data-rooster]').forEach(function (h) { h.innerHTML = ROOSTER; });

  /* ---------- countdown / status ---------- */
  var cdEls = $$('[data-cd]'), stateEls = $$('[data-cd-state]'), dateEls = $$('[data-open-date]'), lineEls = $$('[data-status]');
  var lastSec = -1;
  function fmt(ms, short) {
    try {
      var o = short ? { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/New_York' }
        : { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York', timeZoneName: 'short' };
      return new Intl.DateTimeFormat('en-US', o).format(new Date(ms));
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var now = Date.now(), open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
    var phase = (isNaN(open) || now < open) ? 'before' : ((isNaN(close) || now < close) ? 'open' : 'after');
    var diff = isNaN(open) ? 0 : Math.max(0, open - now);
    var d = Math.floor(diff / 864e5), h = Math.floor(diff % 864e5 / 36e5), m = Math.floor(diff % 36e5 / 6e4), s = Math.floor(diff % 6e4 / 1e3);
    cdEls.forEach(function (el) {
      el.hidden = phase !== 'before';
      var map = { d: d, h: h, m: m, s: s };
      Object.keys(map).forEach(function (k) { var n = $('[data-' + k + ']', el); if (n) n.textContent = pad(map[k]); });
    });
    stateEls.forEach(function (el) { el.hidden = phase === 'before'; el.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad'; });
    dateEls.forEach(function (el) { el.hidden = phase !== 'before' || isNaN(open); if (!el.hidden) el.textContent = fmt(open, false); });
    lineEls.forEach(function (el) {
      if (phase === 'before') el.textContent = isNaN(open) ? '' : 'Opening night · ' + fmt(open, true) + ' · ' + d + 'd ' + pad(h) + 'h';
      else el.textContent = phase === 'open' ? 'Now Open · Feliz Navidad' : 'See you next Navidad';
    });
    /* the rooster crows on the half minute and the minute */
    if (s !== lastSec) { lastSec = s; if (phase === 'before' && cdEls.length && (s === 0 || s === 30)) crow(); }
  }

  /* ---------- drifting feathers (time-based sway, transform + opacity only) ---------- */
  var air = document.createElement('div');
  air.className = 'air'; air.setAttribute('aria-hidden', 'true');
  document.body.appendChild(air);
  var fs = [], raf = 0, last = 0;
  function feather(x, y) {
    if (reduce) return;
    if (fs.length > 36) { var old = fs.shift(); if (old.el.parentNode) old.el.parentNode.removeChild(old.el); }
    var w = rnd(13, 21), el = document.createElement('div');
    el.style.width = w + 'px'; el.style.height = (w * 3.6) + 'px'; el.style.opacity = '0';
    el.innerHTML = '<svg viewBox="0 0 30 150" preserveAspectRatio="none" aria-hidden="true"><use href="#' + (Math.random() < 0.55 ? 'ftG' : 'ftR') + '"/></svg>';
    air.appendChild(el);
    fs.push({ el: el, x: x, y: y, t: 0, vy: rnd(60, 100), vx: rnd(-18, 18), amp: rnd(18, 42), om: rnd(1.3, 2.3), ph: rnd(0, 6.28), rot: rnd(-25, 25) });
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function step(t) {
    var dt = Math.min(0.034, (t - last) / 1000); last = t;
    var H = window.innerHeight;
    for (var i = fs.length - 1; i >= 0; i--) {
      var o = fs[i];
      o.t += dt; o.y += o.vy * dt; o.x += o.vx * dt;
      var s = Math.sin(o.om * o.t + o.ph);
      if (o.y > H + 40) { if (o.el.parentNode) o.el.parentNode.removeChild(o.el); fs.splice(i, 1); continue; }
      o.el.style.opacity = o.t < 0.25 ? (o.t / 0.25).toFixed(2) : '1';
      o.el.style.transform = 'translate3d(' + (o.x + o.amp * s).toFixed(1) + 'px,' + o.y.toFixed(1) + 'px,0) rotate(' + (o.rot + 38 * Math.cos(o.om * o.t + o.ph)).toFixed(1) + 'deg)';
    }
    raf = fs.length ? requestAnimationFrame(step) : 0;
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('a,button,input,textarea,select,label,summary,.panel,.bar')) return;
    for (var i = 0; i < 3; i++) feather(e.clientX + rnd(-24, 24), e.clientY + rnd(-30, 0));
  });

  /* ---------- the crow ---------- */
  var crowTimer = 0;
  function crow() {
    if (reduce) return;
    var hosts = $$('[data-crowhost]');
    hosts.forEach(function (h) { h.classList.add('crowing'); });
    clearTimeout(crowTimer);
    crowTimer = setTimeout(function () { hosts.forEach(function (h) { h.classList.remove('crowing'); }); }, 1100);
    var r = $('[data-rooster]');
    if (r) {
      var b = r.getBoundingClientRect();
      if (b.bottom > 0 && b.top < window.innerHeight) for (var i = 0; i < 5; i++) feather(b.left + b.width * rnd(0.2, 0.8), b.top + rnd(-10, b.height * 0.3));
    }
  }
  $$('[data-crow]').forEach(function (b) { b.addEventListener('click', crow); });
  if (!reduce) setTimeout(crow, 2500);

  /* flags: tap one to read its name */
  var nameEl = $('[data-flagname]');
  $$('[data-flag]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (nameEl) nameEl.textContent = b.getAttribute('data-flag');
      var r = b.getBoundingClientRect();
      feather(r.left + r.width / 2, r.top + r.height / 2);
      feather(r.left + r.width / 2, r.top + r.height / 2);
    });
  });

  tick();
  setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- entrance link ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      document.documentElement.classList.add('leaving');
      crow();
      var r = enter.getBoundingClientRect();
      for (var i = 0; i < 6; i++) feather(r.left + r.width * rnd(0.1, 0.9), r.top - 10);
      setTimeout(function () { window.location.href = href; }, 800);
    });
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- menu ---------- */
  var burger = $('[data-menu]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.classList.toggle('menu-open', open);
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- hours ---------- */
  var hl = $('[data-hours]');
  if (hl && Array.isArray(NB.hours) && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/New_York' }).format(new Date()); } catch (e) {}
    hl.innerHTML = NB.hours.map(function (h) {
      return '<li' + (h.day === today ? ' class="today"' : '') + '><span class="d">' + esc(h.day) + '</span><span class="l"></span><span class="t">' + esc(h.time) + '</span></li>';
    }).join('');
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('.niche'), note = card && $('[data-soon]', card);
      if (note) note.hidden = false; else { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event')); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('.niche'), note = card && $('[data-soon]', card);
      if (note) note.hidden = false;
      else { var t = $('#egg-large') || $('#reserve'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
    });
  });

  /* ---------- location ---------- */
  $$('[data-venue]').forEach(function (n) { if (NB.venue) n.textContent = NB.venue; });
  $$('[data-area]').forEach(function (n) { if (NB.area) n.textContent = NB.area; });
  $$('[data-address]').forEach(function (n) { if (NB.address) n.textContent = NB.address; });
  var maps = $('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var am = $('[data-apple]'), gm = $('[data-google]');
      if (am) am.href = 'https://maps.apple.com/?q=' + q;
      if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true; }
})();
