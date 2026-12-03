/* Noche Buena v37: tiles that flip. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  window.__nb = true;

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;
  var page = document.body ? document.body.getAttribute('data-page') : '';
  var EASE = 'cubic-bezier(.23,1,.32,1)';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('tab-hidden', document.hidden);
  });

  /* ---------- tap a tile: it spins ---------- */
  function spin(el) {
    if (reduce || !el || !el.animate || el._spinning) return;
    el._spinning = true;
    var a = el.animate(
      [{ transform: 'perspective(500px) rotateY(0deg)' }, { transform: 'perspective(500px) rotateY(360deg)' }],
      { duration: 700, easing: EASE }
    );
    a.onfinish = a.oncancel = function () { el._spinning = false; };
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.lt, .tb, .band i, .day') : null;
    if (t) spin(t);
  });

  /* ---------- opening / closing state ---------- */
  function phase() {
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate), n = Date.now();
    if (isNaN(o) || n < o) return 'before';
    if (!isNaN(c) && n >= c) return 'after';
    return 'open';
  }
  function openText() {
    var o = Date.parse(NB.openingDate);
    if (isNaN(o)) return '';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).format(new Date(o));
    } catch (err) { return ''; }
  }

  /* ---------- entrance page ---------- */
  function initSplash() {
    var cd = $('#cd'), stateEl = $('#cdState'), dateEl = $('#openDate'), label = $('#cdLabel');
    var cells = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    var last = {};
    var dateText = openText();
    if (dateEl && dateText) dateEl.textContent = dateText;

    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function flip(el) {
      if (reduce || !el.animate) return;
      el.animate(
        [{ transform: 'perspective(300px) rotateX(-80deg)', opacity: 0.1 }, { transform: 'perspective(300px) rotateX(0deg)', opacity: 1 }],
        { duration: 380, easing: EASE }
      );
    }
    function setCell(k, v) {
      var el = cells[k];
      if (!el || last[k] === v) return;
      var first = last[k] === undefined;
      last[k] = v;
      el.textContent = v;
      if (!first) flip(el);
    }
    function tick() {
      var p = phase();
      var o = Date.parse(NB.openingDate);
      if (p === 'before' && !isNaN(o)) {
        if (cd) cd.hidden = false;
        if (label) label.hidden = false;
        if (dateEl) dateEl.hidden = !dateText;
        if (stateEl) stateEl.hidden = true;
        var diff = Math.max(0, Math.floor((o - Date.now()) / 1000));
        setCell('d', pad(Math.floor(diff / 86400)));
        setCell('h', pad(Math.floor(diff % 86400 / 3600)));
        setCell('m', pad(Math.floor(diff % 3600 / 60)));
        setCell('s', pad(diff % 60));
      } else {
        if (cd) cd.hidden = true;
        if (label) label.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (stateEl) {
          stateEl.hidden = false;
          stateEl.textContent = p === 'open' ? 'Now Open' : (p === 'after' ? 'See you next Navidad' : 'Opening night coming soon');
        }
      }
    }
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('pagehide', function () { clearInterval(timer); });
  }

  /* ---------- home: nav ---------- */
  function initNav() {
    var burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function setMenu(o) {
      menu.classList.toggle('open', o);
      burger.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!menu.classList.contains('open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !(e.target.closest && e.target.closest('.nav'))) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------- home: flag tiles ---------- */
  function initFlags() {
    $$('.flags li').forEach(function (li) {
      var btn = $('.ft', li), cap = $('.ft-name', li);
      if (!btn || !cap) return;
      var name = cap.textContent;
      var greet = li.getAttribute('data-greet') || 'Feliz Navidad';
      function set(on) {
        btn.classList.toggle('flipped', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        cap.textContent = on ? greet : name;
      }
      btn.addEventListener('click', function () {
        var on = !btn.classList.contains('flipped');
        set(on);
        clearTimeout(btn._t);
        if (on) btn._t = setTimeout(function () { set(false); }, 3400);
      });
    });
  }

  /* ---------- home: hours, location, footer, open line ---------- */
  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function initFacts() {
    var days = $('#days');
    if (days && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (err) {}
      days.textContent = '';
      NB.hours.forEach(function (h) {
        var d = mk('div', 'day' + (h.day === today ? ' is-today' : ''));
        if (h.day === today) d.appendChild(mk('span', 'day-flag', 'Today'));
        d.appendChild(mk('span', 'day-n', h.day));
        d.appendChild(mk('span', 'day-t', h.time));
        days.appendChild(d);
      });
    }
    var cl = $('#closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;

    var v = $('#venue'), a = $('#area'), ad = $('#addr');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.area) a.textContent = NB.area;
    if (ad && NB.address) ad.textContent = NB.address;
    var mb = $('#mapBtns');
    if (mb && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#apple'), go = $('#google');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mb.hidden = false;
    }
    var ig = $('#ig');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }

    var ol = $('#openLine');
    if (ol) {
      var p = phase();
      if (p === 'open') ol.textContent = 'Now Open';
      else if (p === 'after') ol.textContent = 'See you next Navidad';
      else {
        var t = openText();
        ol.textContent = t ? 'Opening night: ' + t : 'Opening night coming soon';
      }
    }
  }

  /* ---------- home: reserve buttons ---------- */
  function initReserve() {
    $$('[data-act]').forEach(function (b) {
      var act = b.getAttribute('data-act');
      if ((act === 'table' || act === 'package') && NB.reserveUrl) {
        b.href = NB.reserveUrl; b.setAttribute('data-live', '1');
      }
      if (act === 'inquire' && NB.email) {
        b.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
        b.setAttribute('data-live', '1');
      }
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b || b.getAttribute('data-live') === '1') return;
      e.preventDefault();
      var act = b.getAttribute('data-act');
      var card = act === 'inquire' ? $('.card-c') : b.closest('.card');
      var note = card ? $('.soon', card) : null;
      if (note) {
        note.textContent = act === 'inquire' ? 'Inquiries open soon.' : 'Reservations open soon.';
        note.hidden = false;
      }
      if (act === 'inquire' && !b.closest('.card')) {
        var r = $('#reserve');
        if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
    $$('.pic').forEach(function (p) {
      p.addEventListener('click', function () {
        var on = !p.classList.contains('flipped');
        p.classList.toggle('flipped', on);
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  /* ---------- home: tiled bands ---------- */
  function initBands() {
    var bands = $$('[data-band]');
    var n = Math.ceil(Math.max(window.innerWidth || 390, (window.screen && window.screen.width) || 0) / 46) + 1;
    var io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 }) : null;
    bands.forEach(function (b) {
      for (var i = 0; i < n; i++) {
        var t = document.createElement('i');
        t.className = 't' + (i % 4 + 1);
        t.style.setProperty('--i', i);
        b.appendChild(t);
      }
      if (io) io.observe(b); else b.classList.add('in');
    });
  }

  /* ---------- home: tiles flip in a diagonal wave to form each panel ---------- */
  function fill(el, ov) {
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    var cols = ov._cols, size = w / cols;
    var rowsNeed = Math.ceil(h / size) + 1;
    var have = ov._rows;
    if (rowsNeed <= have) return;
    var f = document.createDocumentFragment();
    for (var r = have; r < rowsNeed; r++) {
      for (var c = 0; c < cols; c++) {
        var t = document.createElement('i');
        t.className = 'fo k' + ((c + 2 * (r & 1)) % 4);
        t.style.animationDelay = Math.min((c + r) * 48, 760) + 'ms';
        f.appendChild(t);
      }
    }
    ov.appendChild(f);
    ov._rows = rowsNeed;
  }
  function initFlips() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = $$('[data-flip]');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var ov = e.target._ov;
        if (!ov) return;
        fill(e.target, ov);
        ov.classList.add('go');
        setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 760 + 700 + 100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) {
      var w = el.clientWidth;
      if (!w) return;
      var cols = Math.max(3, Math.round(w / (w < 520 ? 66 : 88)));
      var ov = document.createElement('div');
      ov.className = 'flipov';
      ov.setAttribute('aria-hidden', 'true');
      ov.style.setProperty('--cols', cols);
      ov._cols = cols; ov._rows = 0;
      el.appendChild(ov);
      fill(el, ov);
      el._ov = ov;
      io.observe(el);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        $$('[data-flip]').forEach(function (el) { if (el._ov && el._ov.parentNode) fill(el, el._ov); });
      });
    }
  }

  function boot() {
    if (page === 'splash') initSplash();
    if (page === 'home') {
      initNav(); initFlags(); initFacts(); initReserve(); initBands(); initFlips();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
