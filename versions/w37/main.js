/* Noche Buena w37: botanical plates. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- sprite: every fruit drawn once, reused with <use> ---------- */
  var SEEDS_CENTER = [[50,52],[61,52],[55.5,61.5],[44.5,61.5],[39,52],[44.5,42.5],[55.5,42.5],
    [72,52],[67.8,64.9],[56.8,72.9],[43.2,72.9],[32.2,64.9],[28,52],[32.2,39.1],[43.2,31.1],[56.8,31.1],[67.8,39.1]];
  var splitSeeds = SEEDS_CENTER.map(function (p) { return '<use href="#sd" x="' + p[0] + '" y="' + p[1] + '"/>'; }).join('');
  var SPRITE =
    '<svg class="sprite" aria-hidden="true" focusable="false" width="0" height="0"><defs>' +
    '<radialGradient id="gPom" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#F0576A"/><stop offset=".35" stop-color="#C21B33"/><stop offset=".75" stop-color="#7E0C1F"/><stop offset="1" stop-color="#4A0510"/></radialGradient>' +
    '<radialGradient id="gApple" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#F57A68"/><stop offset=".4" stop-color="#CB2230"/><stop offset="1" stop-color="#6E0B19"/></radialGradient>' +
    '<radialGradient id="gCran" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F26376"/><stop offset=".5" stop-color="#B3122B"/><stop offset="1" stop-color="#5F0616"/></radialGradient>' +
    '<radialGradient id="gSeed" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#FF9AA8"/><stop offset=".45" stop-color="#D01E3C"/><stop offset="1" stop-color="#6E0A20"/></radialGradient>' +
    '<radialGradient id="gGoldR" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFF1BF"/><stop offset=".4" stop-color="#E5B650"/><stop offset="1" stop-color="#8A5A14"/></radialGradient>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E3A0"/><stop offset=".55" stop-color="#E2B24F"/><stop offset="1" stop-color="#9C6B1E"/></linearGradient>' +
    '<linearGradient id="gPetal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7A0A1C"/><stop offset=".6" stop-color="#C4162A"/><stop offset="1" stop-color="#F2495E"/></linearGradient>' +
    '<linearGradient id="gPith" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8E9CC"/><stop offset="1" stop-color="#E5C99A"/></linearGradient>' +
    '<circle id="sd" r="5.2" fill="url(#gSeed)"/>' +
    '<g id="nbpet"><path d="M0 0 C-22 -6 -26 -36 0 -44 C26 -36 22 -6 0 0Z" fill="url(#gPetal)" stroke="#6D0A1B" stroke-width=".7"/><path d="M0 -4 L0 -36 M0 -12 L-8 -26 M0 -12 L8 -26" stroke="#F8B5BF" stroke-width=".6" opacity=".5" fill="none"/></g>' +
    '<g id="nb-pomfull">' +
      '<path d="M50 22 C72 20 90 36 90 58 C90 80 72 92 50 92 C28 92 10 80 10 58 C10 36 28 20 50 22Z" fill="url(#gPom)"/>' +
      '<path d="M37 25 L38 11 L45 20 L50 8 L55 20 L62 11 L63 25 C57 28 43 28 37 25Z" fill="#7A0C1F" stroke="#E2B24F" stroke-width=".8" stroke-linejoin="round"/>' +
      '<ellipse cx="33" cy="43" rx="11" ry="6.5" transform="rotate(-32 33 43)" fill="#fff" opacity=".26"/>' +
      '<path d="M18 62 C22 78 36 88 52 89 M80 50 C83 62 80 72 72 80 M24 52 C27 66 38 76 50 78" fill="none" stroke="#F6DE9A" stroke-width=".7" opacity=".35"/>' +
    '</g>' +
    '</defs>' +
    '<symbol id="nb-pom" viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="32" ry="4" fill="#000" opacity=".3"/><use href="#nb-pomfull"/></symbol>' +
    '<symbol id="nb-gpom" viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="32" ry="4" fill="#000" opacity=".3"/>' +
      '<path d="M50 22 C72 20 90 36 90 58 C90 80 72 92 50 92 C28 92 10 80 10 58 C10 36 28 20 50 22Z" fill="url(#gGoldR)"/>' +
      '<path d="M37 25 L38 11 L45 20 L50 8 L55 20 L62 11 L63 25 C57 28 43 28 37 25Z" fill="#B8791F" stroke="#FFF1BF" stroke-width=".8" stroke-linejoin="round"/>' +
      '<ellipse cx="33" cy="43" rx="11" ry="6.5" transform="rotate(-32 33 43)" fill="#fff" opacity=".4"/>' +
      '<path d="M30 60 L36 56 L40 63Z M62 70 L68 66 L70 74Z M58 40 L63 38 L62 44Z" fill="#C4162A" opacity=".55"/></symbol>' +
    '<symbol id="nb-split" viewBox="0 0 100 100"><circle cx="50" cy="52" r="41" fill="url(#gPom)"/><circle cx="50" cy="52" r="35" fill="url(#gPith)"/>' +
      '<path d="M50 52 L80.3 34.5 M50 52 L50 87 M50 52 L19.7 34.5 M50 52 L19.7 69.5 M50 52 L50 17 M50 52 L80.3 69.5" stroke="#D6B07A" stroke-width="1" fill="none"/>' + splitSeeds +
      '<path d="M16 38 C20 24 32 15 46 13" fill="none" stroke="#fff" stroke-width="1.4" opacity=".3" stroke-linecap="round"/></symbol>' +
    '<symbol id="nb-hib" viewBox="0 0 100 100"><g transform="translate(50 54)"><use href="#nbpet"/><use href="#nbpet" transform="rotate(72)"/><use href="#nbpet" transform="rotate(144)"/><use href="#nbpet" transform="rotate(216)"/><use href="#nbpet" transform="rotate(288)"/>' +
      '<circle r="5.5" fill="#4E0511"/><path d="M0 0 L3 -30" stroke="#E2B24F" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="3" cy="-31" r="2.6" fill="#F6DE9A"/><circle cx="-4" cy="-26" r="1.4" fill="#E2B24F"/><circle cx="7" cy="-25" r="1.4" fill="#E2B24F"/></g></symbol>' +
    '<symbol id="nb-cran" viewBox="0 0 100 100"><path d="M50 40 C50 30 52 24 56 18" stroke="#8A5A14" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M54 22 C60 12 72 12 76 16 C70 24 60 26 54 22Z" fill="#2F5D34"/>' +
      '<circle cx="33" cy="64" r="18" fill="url(#gCran)"/><circle cx="68" cy="60" r="18" fill="url(#gCran)"/><circle cx="50" cy="42" r="16" fill="url(#gCran)"/>' +
      '<ellipse cx="27" cy="57" rx="5" ry="3" fill="#fff" opacity=".4" transform="rotate(-30 27 57)"/><ellipse cx="62" cy="53" rx="5" ry="3" fill="#fff" opacity=".4" transform="rotate(-30 62 53)"/><ellipse cx="44" cy="36" rx="4.5" ry="2.8" fill="#fff" opacity=".4" transform="rotate(-30 44 36)"/>' +
      '<circle cx="36" cy="72" r="2.4" fill="#3A0410"/><circle cx="71" cy="68" r="2.4" fill="#3A0410"/><circle cx="52" cy="49" r="2.2" fill="#3A0410"/></symbol>' +
    '<symbol id="nb-apple" viewBox="0 0 100 100"><ellipse cx="50" cy="93" rx="30" ry="4" fill="#000" opacity=".28"/>' +
      '<path d="M50 30 C40 20 16 26 16 54 C16 80 38 94 50 88 C62 94 84 80 84 54 C84 26 60 20 50 30Z" fill="url(#gApple)"/>' +
      '<path d="M50 30 C46 34 46 38 50 41" stroke="#4E0511" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 28 C50 20 53 14 58 9" stroke="#7A4A14" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M54 17 C62 6 74 10 76 14 C68 22 58 22 54 17Z" fill="#2F5D34" stroke="#E2B24F" stroke-width=".6"/>' +
      '<ellipse cx="30" cy="46" rx="9" ry="5.5" transform="rotate(-38 30 46)" fill="#fff" opacity=".3"/>' +
      '<path d="M22 66 C26 78 36 85 46 86 M78 56 C78 66 74 74 68 80" fill="none" stroke="#F6DE9A" stroke-width=".7" opacity=".35"/></symbol>' +
    '<symbol id="nb-cherry" viewBox="0 0 100 100"><path d="M32 56 C36 38 46 24 58 14 M68 52 C68 36 62 24 58 14" stroke="#7A4A14" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M58 14 C66 4 80 6 84 12 C76 20 64 20 58 14Z" fill="#2F5D34"/>' +
      '<circle cx="32" cy="72" r="19" fill="url(#gApple)"/><circle cx="68" cy="68" r="19" fill="url(#gApple)"/>' +
      '<ellipse cx="25" cy="64" rx="5.5" ry="3.2" transform="rotate(-35 25 64)" fill="#fff" opacity=".4"/><ellipse cx="61" cy="60" rx="5.5" ry="3.2" transform="rotate(-35 61 60)" fill="#fff" opacity=".4"/></symbol>' +
    '</svg>';
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* ---------- countdown / status ---------- */
  var cdEls = $$('[data-cd]'), stateEls = $$('[data-cd-state]'), dateEls = $$('[data-open-date]'), lineEls = $$('[data-status]');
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
  }
  tick();
  setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---------- falling seeds and fruit (rAF physics, transform + opacity only) ---------- */
  var layer = document.createElement('div');
  layer.className = 'fall';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  var items = [], raf = 0, last = 0;
  function add(o) {
    if (items.length > 90) { var old = items.shift(); if (old.el.parentNode) old.el.parentNode.removeChild(old.el); }
    items.push(o); layer.appendChild(o.el);
    o.el.style.transform = 'translate3d(' + o.x + 'px,' + o.y + 'px,0)';
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function step(t) {
    var dt = Math.min(0.034, (t - last) / 1000); last = t;
    var H = window.innerHeight, W = window.innerWidth;
    for (var i = items.length - 1; i >= 0; i--) {
      var o = items[i];
      o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
      var floor = H - o.h - 4 - o.fo;
      if (o.y >= floor) {
        o.y = floor;
        if (Math.abs(o.vy) > o.min) { o.vy = -o.vy * o.bounce; o.vx *= 0.8; o.vr *= 0.7; }
        else { o.vy = 0; o.vx *= 0.9; o.vr = 0; o.rest += dt; }
      }
      if (o.x < 0) { o.x = 0; o.vx = -o.vx * 0.5; }
      if (o.x > W - o.w) { o.x = W - o.w; o.vx = -o.vx * 0.5; }
      if (o.rest > o.stay) {
        o.fade += dt;
        o.el.style.opacity = Math.max(0, 1 - o.fade / 0.6);
        if (o.fade > 0.6) { if (o.el.parentNode) o.el.parentNode.removeChild(o.el); items.splice(i, 1); continue; }
      }
      o.el.style.transform = 'translate3d(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px,0) rotate(' + o.rot.toFixed(1) + 'deg)';
    }
    raf = items.length ? requestAnimationFrame(step) : 0;
  }
  function base(el, x, y, w, h) {
    return { el: el, x: x, y: y, w: w, h: h, vx: 0, vy: 0, g: 1900, bounce: 0.5, min: 140, rot: 0, vr: 0, rest: 0, stay: 2, fade: 0, fo: 0 };
  }
  function spill(x, y, n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var s = rnd(9, 14), el = document.createElement('div');
      el.className = 'seed'; el.style.width = el.style.height = s + 'px';
      var o = base(el, x - s / 2, y - s / 2, s, s);
      o.vx = rnd(-240, 240); o.vy = -rnd(220, 520); o.g = 1800; o.bounce = rnd(0.35, 0.5); o.min = 90;
      o.stay = rnd(1.8, 3); o.fo = rnd(0, 16);
      add(o);
    }
  }
  var FRUITS = ['nb-pom', 'nb-apple', 'nb-cran', 'nb-cherry', 'nb-gpom'];
  function dropFruit(x, y) {
    if (reduce) return;
    var el = document.createElement('div'), s = 46;
    el.className = 'fruit'; el.style.width = el.style.height = s + 'px';
    el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + FRUITS[Math.floor(Math.random() * FRUITS.length)] + '"/></svg>';
    var o = base(el, x - s / 2, y - s / 2, s, s);
    o.vx = rnd(-70, 70); o.vy = -140; o.vr = rnd(-160, 160); o.bounce = 0.55; o.min = 170; o.stay = 1.4;
    add(o);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('a,button,input,textarea,select,label,summary,.panel,.bar')) return;
    dropFruit(e.clientX, e.clientY);
  });
  $$('[data-spill]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.getBoundingClientRect();
      spill(r.left + r.width / 2, r.top + r.height * 0.5, 16);
    });
  });

  /* ---------- splash: halves open, seeds spill, enter link ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    var pomBtn = $('.pom');
    if (pomBtn && !reduce) {
      setTimeout(function () {
        var r = pomBtn.getBoundingClientRect();
        spill(r.left + r.width / 2, r.top + r.height * 0.55, 14);
      }, 1900);
    }
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      document.documentElement.classList.add('leaving');
      var r = enter.getBoundingClientRect();
      spill(r.left + r.width / 2, r.top, 22);
      setTimeout(function () { window.location.href = href; }, 800);
    });
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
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
      var card = a.closest('.card'), note = card && $('[data-soon]', card);
      if (note) note.hidden = false; else { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event')); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('.card'), note = card && $('[data-soon]', card);
      if (note) note.hidden = false;
      else { var t = $('#plate-large') || $('#reserve'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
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

  /* ---------- margin vines: grow with scroll ---------- */
  var vineHosts = $$('[data-vine]');
  var vines = [];
  function buildVine() {
    var H = 900, n = 9, seg = H / n, x = 10, d = 'M10 0', nodes = '';
    for (var i = 1; i <= n; i++) {
      var y1 = (i - 1) * seg, y2 = i * seg, nx = (i % 2) ? 18 : 7;
      d += ' C' + x + ' ' + (y1 + seg * 0.4).toFixed(1) + ' ' + nx + ' ' + (y2 - seg * 0.4).toFixed(1) + ' ' + nx + ' ' + y2;
      var at = Math.max(0, i / n - 0.05).toFixed(3), fx = nx + ((i % 2) ? -7 : 8), fy = y2 + 12;
      var rot = (i % 2) ? 24 : -12, fruit;
      if (i % 4 === 0) fruit = '<circle r="5.4" fill="url(#gPom)"/><path d="M-2 -5 L-1 -8 L0 -6 L1 -8 L2 -5Z" fill="#E2B24F"/><circle cx="-1.6" cy="-1.8" r="1.1" fill="#fff" opacity=".5"/>';
      else if (i % 2 === 0) fruit = '<circle r="4.2" fill="url(#gGold)" stroke="#9C6B1E" stroke-width=".4"/><circle cx="-1.2" cy="-1.4" r=".9" fill="#fff" opacity=".7"/>';
      else fruit = '<circle r="4.6" fill="url(#gCran)"/><circle cx="-1.4" cy="-1.6" r="1" fill="#fff" opacity=".55"/>';
      nodes += '<g transform="translate(' + nx + ' ' + y2 + ') rotate(' + rot + ')"><g class="n" data-at="' + at + '"><path class="lf" d="M0 0 C5 -5 12 -4 15 0 C11 5 4 5 0 0Z"/></g></g>' +
        '<g transform="translate(' + fx + ' ' + fy + ')"><g class="n" data-at="' + at + '"><path d="M' + (nx - fx) + ' ' + (y2 - fy) + ' L0 -3" stroke="#C99A3E" stroke-width=".8" fill="none"/>' + fruit + '</g></g>';
      x = nx;
    }
    return '<svg viewBox="0 0 26 900" preserveAspectRatio="xMinYMin meet" aria-hidden="true" focusable="false">' +
      '<path class="stem" pathLength="1" d="' + d + '"/><path class="stem2" pathLength="1" transform="translate(-.5 0)" d="' + d + '"/>' + nodes + '</svg>';
  }
  vineHosts.forEach(function (h) {
    h.innerHTML = buildVine();
    vines.push({ stems: $$('.stem,.stem2', h), nodes: $$('.n', h).map(function (n) { return { el: n, at: parseFloat(n.getAttribute('data-at')) || 0, on: false }; }) });
  });
  var cur = reduce ? 1 : 0, target = reduce ? 1 : 0, vraf = 0;
  function paintVine() {
    vines.forEach(function (v) {
      v.stems.forEach(function (s) { s.style.strokeDashoffset = (1 - cur).toFixed(4); });
      v.nodes.forEach(function (n) {
        var on = cur >= n.at;
        if (on !== n.on) { n.on = on; n.el.classList.toggle('on', on); }
      });
    });
  }
  function vloop() {
    cur += (target - cur) * 0.07;
    if (Math.abs(target - cur) < 0.002) cur = target;
    paintVine();
    vraf = cur !== target ? requestAnimationFrame(vloop) : 0;
  }
  function kick() { if (!vraf && vines.length) vraf = requestAnimationFrame(vloop); }
  if (vines.length) {
    if (reduce) paintVine();
    else if (enter) { setTimeout(function () { target = 1; kick(); }, 250); }
    else {
      var ticking = false;
      var upd = function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
        target = 0.14 + 0.86 * f; kick();
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
      window.addEventListener('resize', upd);
      upd();
    }
    paintVine();
  }
})();
