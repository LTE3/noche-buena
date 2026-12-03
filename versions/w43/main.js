/* Noche Buena w43: the board game. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbReady = 1;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var wraps = $$('[data-cd-wrap]'), states = $$('[data-cd-state]'), dates = $$('[data-open-date]'), nums = $$('[data-cd]');
    if (!wraps.length && !states.length && !dates.length) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    var openText = '';
    try {
      openText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
    } catch (e) { openText = ''; }
    function tick() {
      var now = Date.now();
      var mode = isNaN(open) ? 'before' : (now < open ? 'before' : (now < close ? 'open' : 'after'));
      wraps.forEach(function (w) { w.hidden = mode !== 'before'; });
      states.forEach(function (s) { s.textContent = mode === 'before' ? 'Opening Night' : (mode === 'open' ? 'Now Open' : 'See you next Navidad'); });
      dates.forEach(function (d) { d.textContent = mode === 'before' ? openText : ''; d.hidden = mode !== 'before' || !openText; });
      if (mode === 'before' && !isNaN(open)) {
        var s = Math.max(0, Math.floor((open - now) / 1000));
        var p = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
        nums.forEach(function (el) {
          var k = el.getAttribute('data-cd');
          el.textContent = k === 'd' ? String(p.d) : pad(p[k]);
        });
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- facts from config ---------- */
  function showSoon(a, msg) {
    var host = a.closest('.face') || a.parentNode;
    var el = $('.soon', host);
    if (!el) { el = document.createElement('p'); el.className = 'soon'; el.setAttribute('role', 'status'); host.appendChild(el); }
    el.textContent = msg;
  }
  function initFacts() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (!a.hasAttribute('data-scroll')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon'); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
      else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, a.getAttribute('data-soon') || 'Inquiries open soon'); });
      }
    });
    if (NB.hours && NB.hours.length) {
      $$('[data-hours]').forEach(function (ul) {
        ul.innerHTML = NB.hours.map(function (h) {
          return '<li><span class="d">' + esc(h.day) + '</span><span class="lead" aria-hidden="true"></span><span class="t">' + esc(h.time) + '</span></li>';
        }).join('');
      });
    }
    $$('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
    $$('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
    $$('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
    $$('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $$('[data-map]', maps).forEach(function (a) {
        a.setAttribute('href', a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q);
      });
      maps.hidden = false;
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('#navBtn'), panel = $('#navPanel');
    if (!btn || !panel) return;
    function set(o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      panel.hidden = !o;
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- chance cards ---------- */
  function initCards() {
    $$('[data-card]').forEach(function (card) {
      $$('.flip', card).forEach(function (b) {
        b.addEventListener('click', function () { card.classList.toggle('flipped'); });
      });
    });
  }

  /* ---------- the board: trails, pawn, dice ---------- */
  function initBoard() {
    var board = $('#board'), pawn = $('#pawn');
    if (!board || !pawn) return;
    var inner = $('.pawn-in', pawn);
    var mq = window.matchMedia ? window.matchMedia('(min-width:900px)') : { matches: false };
    var seqs = [
      ['bell', 'q', 'tree', 'gift', 'star'],
      ['glass', 'note', 'candy', 'q', 'ornament'],
      ['snow', 'star', 'bell', 'gift', 'note'],
      ['q', 'tree', 'glass', 'candy', 'ornament']
    ];
    var tones = ['red', 'ivory', 'gold'];
    var stops = [], cur = -1, target = 0, moving = false, timer = null;

    function buildTrails() {
      var num = 10;
      $$('.trail', board).forEach(function (ul, k) {
        var seq = seqs[k % seqs.length], n = seq.length;
        var ltr = mq.matches ? (k % 2 === 0) : (k % 2 === 1);
        ul.innerHTML = seq.map(function (ic, i) {
          var col = ltr ? i + 1 : n - i;
          var tone = tones[(i + k) % 3];
          var body = ic === 'q' ? '<span class="q">?</span>' : '<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#i-' + ic + '"/></svg>';
          var cls = 'sq t tone-' + tone + (i === 0 ? ' first' : '') + (i === n - 1 ? ' last' : '') + (ltr ? ' ltr' : ' rtl');
          return '<li class="' + cls + '" data-stop style="grid-column:' + col + '"><b class="n">' + (num + k * 6 + i) + '</b>' + body + '</li>';
        }).join('');
      });
      stops = $$('[data-stop]', board);
      if (cur >= stops.length) cur = stops.length - 1;
    }

    function place(i) {
      var s = stops[i];
      if (!s) return;
      var b = board.getBoundingClientRect(), r = s.getBoundingClientRect();
      var x = r.left - b.left + r.width / 2;
      var y = r.top - b.top + r.height * 0.7;
      pawn.style.transform = 'translate3d(' + Math.round(x - 17) + 'px,' + Math.round(y - 44) + 'px,0)';
    }
    function hop() {
      if (!inner || reduce) return;
      inner.classList.remove('hop');
      void inner.offsetWidth;
      inner.classList.add('hop');
    }
    function step() {
      if (cur === target) { moving = false; return; }
      moving = true;
      if (reduce) { cur = target; place(cur); moving = false; return; }
      var d = target - cur;
      if (Math.abs(d) > 7) {
        cur = target - (d > 0 ? 7 : -7);
        pawn.classList.add('jump'); place(cur); void pawn.offsetWidth; pawn.classList.remove('jump');
        d = target - cur;
      }
      cur += d > 0 ? 1 : -1;
      place(cur);
      hop();
      timer = setTimeout(step, 150);
    }
    function update() {
      if (!stops.length) return;
      var fy = window.innerHeight * 0.55, best = 0, bd = 1e9;
      for (var i = 0; i < stops.length; i++) {
        var r = stops[i].getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - fy);
        if (d < bd) { bd = d; best = i; }
      }
      if ((window.pageYOffset || document.documentElement.scrollTop) < 60) best = 0;
      target = best;
      if (cur < 0) { cur = target; place(cur); pawn.classList.add('on'); }
      else if (!moving) step();
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    function relayout() { buildTrails(); if (cur >= 0) place(cur); update(); }

    buildTrails();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { if (cur >= 0) place(cur); onScroll(); });
    window.addEventListener('load', function () { if (cur >= 0) place(cur); update(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (cur >= 0) place(cur); update(); });
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { if (cur >= 0) place(cur); });
      ro.observe(board);
    }
    if (mq.addEventListener) mq.addEventListener('change', relayout);
    else if (mq.addListener) mq.addListener(relayout);

    /* dice */
    var dice = $('#dice'), die = dice ? $('.die', dice) : null, msg = $('#rollMsg');
    var rolling = false, msgTimer = null;
    function setFace(n) { if (die) die.setAttribute('data-f', String(n)); }
    function say(t) {
      if (!msg) return;
      msg.textContent = t; msg.classList.add('show');
      clearTimeout(msgTimer);
      msgTimer = setTimeout(function () { msg.classList.remove('show'); }, 2000);
    }
    function advance(n) {
      var t = cur >= stops.length - 1 ? 0 : Math.min(cur + n, stops.length - 1);
      var s = stops[t];
      if (!s) return;
      var y = s.getBoundingClientRect().top + (window.pageYOffset || 0) + s.offsetHeight / 2 - window.innerHeight * 0.55;
      if (t === 0) y = 0;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    }
    if (dice && die) {
      dice.addEventListener('click', function () {
        if (rolling) return;
        rolling = true;
        var n = 1 + Math.floor(Math.random() * 6);
        var iv = null;
        if (!reduce) {
          die.classList.remove('rolling'); void die.offsetWidth; die.classList.add('rolling');
          iv = setInterval(function () { setFace(1 + Math.floor(Math.random() * 6)); }, 80);
        }
        setTimeout(function () {
          if (iv) clearInterval(iv);
          die.classList.remove('rolling');
          setFace(n);
          var atEnd = cur >= stops.length - 1;
          say(atEnd ? 'Back to START' : 'You rolled ' + n + '. Move ahead!');
          advance(n);
          rolling = false;
        }, reduce ? 0 : 660);
      });
    }
  }

  /* ---------- entrance: the pawn walks the mini board, then in ---------- */
  function initSplash() {
    var en = $('#enter'), mini = $('.mini'), mp = $('#mpawn');
    if (!en || !mini || !mp) return;
    var cells = $$('[data-stop]', mini), idx = 0, going = false;
    function place(i) {
      var s = cells[i]; if (!s) return;
      var b = mini.getBoundingClientRect(), r = s.getBoundingClientRect();
      mp.style.transform = 'translate3d(' + Math.round(r.left - b.left + r.width / 2 - 17) + 'px,' + Math.round(r.top - b.top + r.height * 0.72 - 44) + 'px,0)';
    }
    place(0);
    mp.classList.add('on');
    window.addEventListener('resize', function () { place(idx); });
    window.addEventListener('load', function () { place(idx); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(idx); });
    en.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (going) return;
      going = true;
      var href = en.getAttribute('href');
      en.classList.add('go');
      var inner = $('.pawn-in', mp);
      if (inner) inner.classList.remove('bob');
      setTimeout(function () { location.href = href; }, 1800);
      (function walk() {
        if (idx >= cells.length - 1) { setTimeout(function () { location.href = href; }, 220); return; }
        idx++;
        place(idx);
        if (inner) { inner.classList.remove('hop'); void inner.offsetWidth; inner.classList.add('hop'); }
        setTimeout(walk, 95);
      })();
    });
  }

  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('NB init', e); } }
  function boot() {
    safe(initCountdown); safe(initFacts); safe(initNav); safe(initReveal); safe(initCards); safe(initBoard); safe(initSplash);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
