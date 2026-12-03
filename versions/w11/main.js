/* Noche Buena: Rascacielos. Windows light up; the city answers. */
(function () {
  'use strict';
  try { clearTimeout(window.__nbF); } catch (e) {}

  var NB = window.NB || {};
  var doc = document;
  var NS = 'http://www.w3.org/2000/svg';
  var TZ = 'America/New_York';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- date helpers ---------- */
  function fmtDay(d) {
    try { return d.toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' }); }
    catch (e) { return ''; }
  }
  function fmtTime(d) {
    try { return d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return ''; }
  }
  function nyWeekday() {
    try { return new Date().toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long' }).toLowerCase(); }
    catch (e) { return ''; }
  }

  /* ---------- countdown + status (both pages) ---------- */
  var opening = new Date(NB.openingDate);
  var closing = new Date(NB.closingDate);
  var cdWrap = $('[data-count]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdState = $('[data-cd-state]');
  var statusEls = $$('[data-status]');
  var cdNums = {};
  $$('[data-cd]').forEach(function (el) { cdNums[el.getAttribute('data-cd')] = el; });
  var phaseNow = 'before';

  function phase() {
    var now = Date.now();
    if (!isNaN(closing.getTime()) && now >= closing.getTime()) return 'after';
    if (!isNaN(opening.getTime()) && now >= opening.getTime()) return 'open';
    return 'before';
  }

  function tick() {
    var p = phase();
    phaseNow = p;
    var now = Date.now();
    if (p === 'before') {
      var diff = isNaN(opening.getTime()) ? 0 : Math.max(0, opening.getTime() - now);
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (cdNums.d) cdNums.d.textContent = pad(d);
      if (cdNums.h) cdNums.h.textContent = pad(h);
      if (cdNums.m) cdNums.m.textContent = pad(m);
      if (cdNums.s) cdNums.s.textContent = pad(s);
      if (cdWrap) cdWrap.hidden = false;
      if (cdLabel) cdLabel.hidden = false;
      if (cdState) cdState.hidden = true;
      if (cdDate) {
        cdDate.hidden = isNaN(opening.getTime());
        cdDate.textContent = fmtDay(opening) + ' at ' + fmtTime(opening);
      }
      statusEls.forEach(function (el) {
        el.textContent = isNaN(opening.getTime()) ? 'Opening night coming soon' : 'Opening night: ' + fmtDay(opening);
      });
    } else {
      var txt = p === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdWrap) cdWrap.hidden = true;
      if (cdLabel) cdLabel.hidden = true;
      if (cdDate) cdDate.hidden = true;
      if (cdState) { cdState.hidden = false; cdState.textContent = txt; }
      statusEls.forEach(function (el) {
        el.textContent = p === 'open' ? 'Now Open • Thursday to Sunday • New York City' : txt;
      });
    }
  }
  tick();
  setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });

  /* ---------- lit-window star (hero + splash) ---------- */
  var STAR = [
    '.....#.....', '.....#.....', '....###....', '....###....', '...#####...', '###########',
    '...#####...', '....###....', '....###....', '.....#.....', '.....#.....'
  ];
  var starWins = [];

  function buildStar(g) {
    var cols = 11, rows = 21, x0 = 137, y0 = 64, step = 11;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var isStar = r < STAR.length && STAR[r].charAt(c) === '#';
        var rect = doc.createElementNS(NS, 'rect');
        rect.setAttribute('x', x0 + c * step);
        rect.setAttribute('y', y0 + r * step);
        rect.setAttribute('width', 7);
        rect.setAttribute('height', 8);
        rect.setAttribute('rx', 1.2);
        rect.setAttribute('class', 'w');
        var kind = isStar ? 'star' : (Math.random() < (r < 11 ? 0.26 : 0.55) ? 'warm' : '');
        var delay = (rows - 1 - r) * 50 + Math.random() * 240 + (isStar ? 260 : 0);
        if (!reduce) rect.style.transitionDelay = Math.round(delay) + 'ms';
        g.appendChild(rect);
        starWins.push({ el: rect, kind: kind, star: isStar });
      }
    }
    setTimeout(function () {
      starWins.forEach(function (w) { if (w.kind) w.el.classList.add(w.kind); });
    }, 80);
    setTimeout(function () {
      starWins.forEach(function (w) { w.el.style.transitionDelay = ''; });
    }, 3200);
  }

  var starG = $('#starWin');
  if (starG) buildStar(starG);

  if (starWins.length && !reduce) {
    setInterval(function () {
      if (doc.hidden) return;
      for (var k = 0; k < 3; k++) {
        var w = starWins[Math.floor(Math.random() * starWins.length)];
        if (!w || w.star) continue;
        w.el.classList.toggle('warm');
      }
    }, 800);
  }

  /* ---------- windows that spell (footer) ---------- */
  var FONT = {
    F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
    I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
    Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
    N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
    D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.']
  };
  var spellRects = [];

  function buildSpell(svg) {
    var lines = ['FELIZ', 'NAVIDAD'];
    var cols = 43;
    svg.innerHTML = '<defs><pattern id="spD" width="8" height="9" patternUnits="userSpaceOnUse"><rect x="1.4" y="1.4" width="5.2" height="6.2" rx="1" fill="#F8DE92" opacity=".13"/></pattern></defs><rect width="344" height="153" fill="url(#spD)"/>';
    lines.forEach(function (word, li) {
      var width = word.length * 6 - 1;
      var startCol = Math.floor((cols - width) / 2);
      var startRow = 1 + li * 8;
      for (var ci = 0; ci < word.length; ci++) {
        var glyph = FONT[word.charAt(ci)];
        if (!glyph) continue;
        for (var r = 0; r < 7; r++) {
          for (var c = 0; c < 5; c++) {
            if (glyph[r].charAt(c) !== '#') continue;
            var col = startCol + ci * 6 + c;
            var rect = doc.createElementNS(NS, 'rect');
            rect.setAttribute('x', col * 8 + 1.4);
            rect.setAttribute('y', (startRow + r) * 9 + 1.4);
            rect.setAttribute('width', 5.2);
            rect.setAttribute('height', 6.2);
            rect.setAttribute('rx', 1);
            rect.setAttribute('class', 'w');
            rect.style.transitionDelay = Math.round(col * 16 + r * 6 + li * 160) + 'ms';
            svg.appendChild(rect);
            spellRects.push(rect);
          }
        }
      }
    });
  }
  function lightSpell() {
    spellRects.forEach(function (r) { r.classList.add('star'); });
  }
  var spellSvg = $('#spell');
  if (spellSvg) buildSpell(spellSvg);

  /* ---------- reserve wiring (home) ---------- */
  function showSoon(btn) {
    var box = btn.closest ? btn.closest('.win, .balc') : null;
    var s = box ? $('.soon', box) : null;
    if (s) s.hidden = false;
  }
  function scrollToReserve() {
    var r = $('#reserve');
    if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-act="table"],[data-act="package"]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-act="large"],[data-act="inquire"]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        scrollToReserve();
        var lw = $('#largeWin');
        var s = lw ? $('.soon', lw) : null;
        if (s) s.hidden = false;
        showSoon(a);
      });
    }
  });

  /* package list from config (no prices shown) */
  var pkg = $('#pkgList');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = doc.createElement('li');
      li.textContent = t;
      pkg.appendChild(li);
    });
  }

  /* ---------- hours from config ---------- */
  var floors = $('#floors');
  if (floors && NB.hours && NB.hours.length) {
    floors.innerHTML = '';
    var today = phaseNow === 'open' ? nyWeekday() : '';
    NB.hours.forEach(function (row, i) {
      var li = doc.createElement('li');
      li.className = 'floor open' + (today && today === String(row.day).toLowerCase() ? ' today' : '');
      li.setAttribute('data-day', String(row.day).toLowerCase());
      li.style.setProperty('--i', i);
      var lamp = doc.createElement('span'); lamp.className = 'lamp'; lamp.setAttribute('aria-hidden', 'true');
      var day = doc.createElement('span'); day.className = 'f-day'; day.appendChild(doc.createTextNode(row.day));
      var tn = doc.createElement('span'); tn.className = 'tonight'; tn.textContent = 'Today'; day.appendChild(tn);
      var time = doc.createElement('span'); time.className = 'f-time'; time.textContent = row.time;
      li.appendChild(lamp); li.appendChild(day); li.appendChild(time);
      floors.appendChild(li);
    });
    if (NB.closedLine) {
      var cl = doc.createElement('li');
      cl.className = 'floor dark';
      var l2 = doc.createElement('span'); l2.className = 'lamp'; l2.setAttribute('aria-hidden', 'true');
      var d2 = doc.createElement('span'); d2.className = 'f-day'; d2.textContent = NB.closedLine;
      cl.appendChild(l2); cl.appendChild(d2);
      floors.appendChild(cl);
    }
  }

  /* ---------- location from config ---------- */
  var venueEl = $('#venue'), addrEl = $('#addr');
  if (venueEl && NB.venue) venueEl.textContent = NB.venue;
  if (addrEl && NB.address) addrEl.textContent = NB.address;
  var locH = $('.loc-plate h3');
  if (locH && NB.area) locH.textContent = NB.area;
  var maps = $('#maps');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ma = $('#mapApple'), mg = $('#mapGoogle');
    if (ma) ma.setAttribute('href', 'https://maps.apple.com/?q=' + q);
    if (mg) mg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
    maps.hidden = false;
  }
  var igLine = $('#igLine'), igLink = $('#igLink');
  if (igLine && igLink && NB.instagram) {
    igLink.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
    igLine.hidden = false;
  }

  /* ---------- menu (elevator panel) ---------- */
  var burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close the elevator menu' : 'Open the elevator menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (!panel.classList.contains('open')) return;
      if (panel.contains(e.target) || burger.contains(e.target)) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- reveals + lights-on (home) ---------- */
  var rv = $$('.rv');
  var lights = $$('[data-light], .win');
  var spellWrap = $('.spell-wrap');

  function showAll() {
    rv.forEach(function (el) { el.classList.add('in'); });
    lights.forEach(function (el) { el.classList.add('on'); });
    lightSpell();
  }

  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        if (el.matches('[data-light], .win')) el.classList.add('on');
        if (el === spellWrap) lightSpell();
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });

    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('on');
        io2.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    lights.forEach(function (el) { io2.observe(el); });
  }

  /* ---------- facades light in waves as you scroll ---------- */
  var facades = $$('.facade');
  var ticking = false;
  var last = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;

  function setVars(f) {
    var vh = window.innerHeight || 800;
    var r = f.getBoundingClientRect();
    var h = r.height || 1;
    var a = clamp((vh * 0.94 - r.top) / h, 0, 1);
    var b = clamp((vh * 0.76 - r.top) / h, 0, 1);
    var c = clamp((vh * 0.58 - r.top) / h, 0, 1);
    var key = a.toFixed(3) + b.toFixed(3) + c.toFixed(3);
    if (last) {
      if (last.get(f) === key) return;
      last.set(f, key);
    }
    var g = $('.glass', f);
    if (!g) return;
    g.style.setProperty('--a', a.toFixed(3));
    g.style.setProperty('--b', b.toFixed(3));
    g.style.setProperty('--c', c.toFixed(3));
  }
  function frame() {
    ticking = false;
    facades.forEach(setVars);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(frame);
  }
  if (facades.length && !reduce) {
    frame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }
})();
