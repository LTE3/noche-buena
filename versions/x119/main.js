/* Noche Buena x119: chess. Countdown clock, knight's tour, piece cards. */
(function () {
  'use strict';
  window.clearTimeout(window.__nbT);
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = doc.body.hasAttribute('data-home');
  var assets = isHome ? '../../../assets/' : '../../assets/';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  /* countdown, status line */
  function initCountdown() {
    var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
    var clock = $('[data-clock]'), openDate = $('[data-open-date]'), stateEl = $('[data-state]'), badge = $('[data-badge]');
    var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    if (!clock && !badge) return;
    var openTxt = isNaN(openAt.getTime()) ? '' : fmtOpen(openAt);
    function tick() {
      var now = Date.now(), o = openAt.getTime(), c = closeAt.getTime(), state;
      if (isNaN(o)) state = 'before'; else if (now < o) state = 'before'; else if (isNaN(c) || now < c) state = 'open'; else state = 'closed';
      if (clock) {
        clock.hidden = state !== 'before';
        clock.setAttribute('data-turn', String(Math.floor(now / 1000) % 2));
        if (state === 'before' && !isNaN(o)) {
          var t = Math.max(0, Math.floor((o - now) / 1000));
          if (cd.d) cd.d.textContent = pad(Math.floor(t / 86400));
          if (cd.h) cd.h.textContent = pad(Math.floor(t % 86400 / 3600));
          if (cd.m) cd.m.textContent = pad(Math.floor(t % 3600 / 60));
          if (cd.s) cd.s.textContent = pad(t % 60);
        }
      }
      if (openDate) {
        openDate.hidden = state !== 'before' || !openTxt;
        openDate.textContent = openTxt ? 'Opening night: ' + openTxt : '';
      }
      if (stateEl) {
        stateEl.hidden = state === 'before';
        stateEl.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      if (badge) {
        badge.textContent = state === 'before' ? (openTxt ? 'Opens ' + openTxt : 'Opening night soon') : state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  /* splash: pieces hop when tapped */
  function initHop() {
    $$('[data-hop]').forEach(function (t) {
      t.addEventListener('click', function () {
        t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop');
      });
    });
  }

  /* nav */
  function initNav() {
    var b = $('[data-burger]'), p = $('[data-panel]');
    if (!b || !p) return;
    function set(o) { p.classList.toggle('open', o); b.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!p.classList.contains('open')); });
    $$('a', p).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    doc.addEventListener('click', function (e) { if (p.classList.contains('open') && !p.contains(e.target)) set(false); });
  }

  /* scroll reveals */
  function flashCard(el) {
    if (!el.hasAttribute('data-card') || reduce) return;
    el.classList.add('lit');
    setTimeout(function () { el.classList.remove('lit'); }, 2400);
  }
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); flashCard(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* reserve / inquire buttons */
  function showSoon(a) {
    var host = a.closest('[data-card]'), s = host && $('[data-soon]', host);
    if (s) s.hidden = false;
  }
  function initReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else a.addEventListener('click', function () { showSoon(a); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'));
      else a.addEventListener('click', function () { showSoon(a); });
    });
  }

  /* facts from config */
  function initFacts() {
    var ol = $('[data-hours]');
    if (ol && NB.hours) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      NB.hours.forEach(function (h, i) {
        var li = doc.createElement('li');
        var n = doc.createElement('span'); n.className = 'n'; n.textContent = (i + 1) + '.';
        var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(n); li.appendChild(d); li.appendChild(t);
        if (h.day === today) { var tn = doc.createElement('span'); tn.className = 'tn'; tn.textContent = 'Tonight'; li.appendChild(tn); }
        ol.appendChild(li);
      });
    }
    var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var q = NB.mapsQuery, row = $('[data-maps-row]');
    if (q && row) {
      var ap = $('[data-maps="apple"]'), go = $('[data-maps="google"]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q);
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
      row.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }

  /* piece cards: little boards showing how each piece moves */
  function initMini() {
    var NS = 'http://www.w3.org/2000/svg';
    $$('[data-mini]').forEach(function (el) {
      var p = el.getAttribute('data-mini'), me = p === 'pawn' ? [2, 3] : [2, 2], mv = {}, caps = {};
      function add(c, r, cap) { if (c < 0 || c > 4 || r < 0 || r > 4) return; var k = r * 5 + c; mv[k] = Math.max(Math.abs(c - me[0]), Math.abs(r - me[1])); if (cap) caps[k] = 1; }
      if (p === 'pawn') { add(2, 2); add(2, 1); add(1, 2, 1); add(3, 2, 1); }
      else {
        var dirs = p === 'rook' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
        dirs.forEach(function (d) { for (var s = 1; s < 5; s++) add(me[0] + d[0] * s, me[1] + d[1] * s); });
      }
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        var k = r * 5 + c, cell = doc.createElement('span'); cell.className = 'm';
        if (c === me[0] && r === me[1]) {
          var svg = doc.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 45 45'); svg.setAttribute('class', 'pc ' + (p === 'queen' ? 'pc-gold' : 'pc-red'));
          var u = doc.createElementNS(NS, 'use'); u.setAttribute('href', '#' + p); svg.appendChild(u); cell.appendChild(svg);
        } else if (mv[k]) {
          var dot = doc.createElement('i'); dot.className = 'dot' + (caps[k] ? ' cap' : ''); dot.style.setProperty('--d', mv[k]); cell.appendChild(dot);
        }
        el.appendChild(cell);
      }
    });
  }

  /* signature: the knight's tour. Nine new squares turn up nine flags. */
  var FILES = 'abcdefgh';
  var FALLBACK = [
    { code: 'do', name: 'Dominican Republic', ext: 'webp' }, { code: 'pr', name: 'Puerto Rico', ext: 'svg' },
    { code: 'cu', name: 'Cuba', ext: 'svg' }, { code: 'jm', name: 'Jamaica', ext: 'svg' }, { code: 'co', name: 'Colombia', ext: 'svg' },
    { code: 'mx', name: 'Mexico', ext: 'webp' }, { code: 've', name: 'Venezuela', ext: 'svg' }, { code: 'hn', name: 'Honduras', ext: 'svg' },
    { code: 'sv', name: 'El Salvador', ext: 'webp' }
  ];
  function initTour() {
    var root = $('[data-tour]'); if (!root) return;
    var board = $('[data-board]', root); if (!board) return;
    var flags = (NB.flags && NB.flags.length >= 9 ? NB.flags : FALLBACK).slice(0, 9);
    var foundEl = $('[data-found]', root), movesEl = $('[data-moves]', root), live = $('[data-live]', root);
    var win = $('[data-win]', root), pips = $$('[data-pips] li', root), reset = $('[data-reset]', root);
    var D = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    var sqs = [], pos = { c: 3, r: 4 }, seen = {}, found = 0, moves = 0, won = false, legalSet = {};

    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'sq ' + (((r + c) % 2) ? 'dk' : 'lt');
      b.setAttribute('aria-label', FILES.charAt(c) + (8 - r)); b.tabIndex = -1;
      b.setAttribute('data-c', c); b.setAttribute('data-r', r);
      board.appendChild(b); sqs.push(b);
    }
    var kn = doc.createElement('div'); kn.className = 'knight'; kn.setAttribute('aria-hidden', 'true');
    kn.innerHTML = '<span class="k-in"><svg class="pc pc-red" viewBox="0 0 45 45"><use href="#knight"/></svg></span>';
    board.appendChild(kn);
    var kin = $('.k-in', kn);

    function place() { kn.style.setProperty('--c', pos.c); kn.style.setProperty('--r', pos.r); }
    function setLegal() {
      legalSet = {};
      sqs.forEach(function (s) { s.classList.remove('legal'); s.tabIndex = -1; });
      D.forEach(function (d) {
        var c = pos.c + d[0], r = pos.r + d[1];
        if (c < 0 || c > 7 || r < 0 || r > 7) return;
        var s = sqs[r * 8 + c]; s.classList.add('legal'); s.tabIndex = 0; legalSet[r * 8 + c] = 1;
      });
    }
    function counters() {
      if (foundEl) foundEl.textContent = found;
      if (movesEl) movesEl.textContent = moves;
    }
    function hop() {
      if (reduce || !kin) return;
      kin.classList.remove('hop'); void kin.offsetWidth; kin.classList.add('hop');
    }
    function go(c, r) {
      pos = { c: c, r: r }; moves++; place(); hop();
      var key = r * 8 + c, sq = sqs[key];
      if (!seen[key]) {
        seen[key] = 1; sq.classList.add('seen');
        if (found < 9) {
          var f = flags[found], img = new Image();
          img.src = assets + 'flags/' + f.code + '.' + f.ext; img.alt = f.name; img.className = 'sq-flag';
          sq.appendChild(img);
          if (pips[found]) pips[found].classList.add('on');
          if (live) live.textContent = 'Flag found: ' + f.name + '. ' + (found + 1) + ' of 9.';
          found++;
        }
      }
      counters(); setLegal();
      if (found === 9 && !won) {
        won = true;
        setTimeout(celebrate, reduce ? 0 : 520);
      }
    }
    function celebrate() {
      sqs.forEach(function (s) {
        var d = Math.abs(+s.getAttribute('data-c') - pos.c) + Math.abs(+s.getAttribute('data-r') - pos.r);
        s.style.setProperty('--wd', (d * 45) + 'ms');
      });
      board.classList.add('won');
      if (win) { win.hidden = false; if (win.scrollIntoView) win.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
    }
    function doReset() {
      sqs.forEach(function (s) {
        s.classList.remove('seen', 'nope'); s.style.removeProperty('--wd');
        var im = $('.sq-flag', s); if (im) s.removeChild(im);
      });
      pips.forEach(function (p) { p.classList.remove('on'); });
      seen = {}; found = 0; moves = 0; won = false; pos = { c: 3, r: 4 };
      board.classList.remove('won'); if (win) win.hidden = true;
      place(); counters(); setLegal();
    }
    board.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.sq') : null;
      if (!t) return;
      var c = +t.getAttribute('data-c'), r = +t.getAttribute('data-r');
      if (legalSet[r * 8 + c]) go(c, r);
      else { t.classList.remove('nope'); void t.offsetWidth; t.classList.add('nope'); }
    });
    if (reset) reset.addEventListener('click', doReset);
    place(); counters(); setLegal();
  }

  initCountdown();
  initHop();
  initNav();
  initFacts();
  initReserve();
  initMini();
  initTour();
  initReveal();
})();
