/* Noche Buena w29: the script writes itself */
(function () {
  'use strict';
  window.__nbReady = true;

  var root = document.documentElement;
  var NB = window.NB || {};
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var STEP = 70;   // ms between letters, must match the CSS (--i * 70ms)
  var DUR = 550;   // ms one letter takes to be written

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) {
    try { fn(); } catch (err) { root.classList.add('fs'); }
  }

  /* ---------- split a heading into letters that can be written one by one ---------- */
  function splitWrite(el) {
    if (el.__split) return;
    el.__split = true;
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
    el.setAttribute('aria-label', text);
    el.style.setProperty('--d', delay + 'ms');
    el.textContent = '';
    var idx = 0;
    var words = text.split(' ');
    words.forEach(function (word, wi) {
      var w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < word.length; i++) {
        var l = document.createElement('span');
        l.className = 'l';
        l.textContent = word.charAt(i);
        l.setAttribute('data-c', word.charAt(i));
        l.style.setProperty('--i', String(idx++));
        w.appendChild(l);
      }
      el.appendChild(w);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------- the nib follows the hand across the wordmark ---------- */
  function nibFollow(h) {
    if (reduce || !h || !h.animate) return;
    var wrap = h.parentNode;
    var nib = $('.nib', wrap);
    var letters = $$('.l', h);
    if (!nib || !letters.length) return;
    if (nib.__anim) { try { nib.__anim.cancel(); } catch (e) {} }
    var base = parseInt(h.getAttribute('data-delay') || '0', 10);
    var wr = wrap.getBoundingClientRect();
    var fs = parseFloat(getComputedStyle(h).fontSize) || 60;
    var padX = fs * 0.3;
    var nw = nib.offsetWidth || 30, nh = nib.offsetHeight || 68;
    function pt(i, f) {
      var r = letters[i].getBoundingClientRect();
      var x = r.left - wr.left + padX + (r.width - 2 * padX) * f;
      var y = r.top - wr.top + r.height * 0.6 - Math.sin(i * 1.7) * fs * 0.1;
      return 'translate(' + (x - nw / 2).toFixed(1) + 'px,' + (y - nh).toFixed(1) + 'px) rotate(26deg)';
    }
    var total = base + (letters.length - 1) * STEP + DUR + 500;
    var frames = [];
    var first = pt(0, 0);
    frames.push({ offset: 0, opacity: 0, transform: first });
    var t0 = Math.max(base - 120, 1) / total;
    frames.push({ offset: t0, opacity: 1, transform: first });
    var last = t0;
    for (var i = 0; i < letters.length; i++) {
      var o = (base + i * STEP + DUR * 0.55) / total;
      if (o <= last) o = last + 0.0005;
      frames.push({ offset: o, opacity: 1, transform: pt(i, 0.85) });
      last = o;
    }
    var lastPt = pt(letters.length - 1, 1);
    var oEnd = (total - 220) / total;
    if (oEnd <= last) oEnd = last + 0.001;
    frames.push({ offset: oEnd, opacity: 1, transform: lastPt });
    frames.push({ offset: 1, opacity: 0, transform: lastPt.replace(/rotate\(26deg\)/, 'rotate(40deg)') });
    try {
      nib.__anim = nib.animate(frames, { duration: total, easing: 'linear', fill: 'forwards' });
    } catch (e) {}
  }

  function replay(h) {
    h.classList.remove('in');
    void h.offsetWidth;
    h.classList.add('in');
    nibFollow(h);
  }

  /* ---------- reveal on scroll ---------- */
  var io = null;
  function initReveal() {
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    $$('.write').forEach(function (el) { splitWrite(el); });
    $$('.reveal,.sweep,.write').forEach(function (el) {
      if (el.hasAttribute('data-now')) return;
      if (io) io.observe(el); else el.classList.add('in');
    });
    $$('.sweep').forEach(function (el, i) { el.style.setProperty('--rd', (i % 4) * 0.12 + 's'); });
  }

  /* ---------- the wordmark writes first, once the fonts are in ---------- */
  function startWordmark() {
    var wm = $('[data-wm]');
    if (!wm) return;
    var started = false;
    function go() {
      if (started) return;
      started = true;
      wm.classList.add('in');
      nibFollow(wm);
    }
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('100px "Pinyon Script"'), document.fonts.load('40px "Italianno"')]).then(go, go);
    } else { go(); }
    setTimeout(go, 900);
    wm.addEventListener('click', function () { replay(wm); });
  }

  /* ---------- gold glints: wet ink catching the light ---------- */
  var visibleSet = [];
  function initGlints() {
    if (reduce) return;
    setInterval(function () {
      if (document.hidden) return;
      var vh = window.innerHeight;
      var cands = $$('.write.in:not(.ink)').filter(function (el) {
        var r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      });
      if (!cands.length) return;
      var el = cands[Math.floor(Math.random() * cands.length)];
      var ls = $$('.l', el);
      if (!ls.length) return;
      var l = ls[Math.floor(Math.random() * ls.length)];
      l.classList.remove('gl');
      void l.offsetWidth;
      l.classList.add('gl');
    }, 2200);
  }

  /* ---------- flourishes that extend as you scroll ---------- */
  var FLO = '<svg viewBox="0 0 400 70" aria-hidden="true" focusable="false">' +
    '<path pathLength="1" d="M196 35 C182 35 176 22 160 22 C142 22 132 40 146 48 C158 54 168 42 158 36 C150 32 136 36 122 40 C100 46 84 26 62 30 C46 33 38 44 24 42 C16 41 10 36 8 32"/>' +
    '<path pathLength="1" transform="translate(400 0) scale(-1 1)" d="M196 35 C182 35 176 22 160 22 C142 22 132 40 146 48 C158 54 168 42 158 36 C150 32 136 36 122 40 C100 46 84 26 62 30 C46 33 38 44 24 42 C16 41 10 36 8 32"/>' +
    '<path d="M200 27 L207 35 L200 43 L193 35 Z" fill="url(#g-gold)" stroke="none" style="stroke-dasharray:none;stroke-dashoffset:0"/>' +
    '</svg>';
  var floItems = [];
  function floUpdate() {
    var vh = window.innerHeight || 800;
    floItems.forEach(function (f) {
      var r = f.el.getBoundingClientRect();
      var p = (vh * 0.94 - r.top) / (vh * 0.45);
      p = Math.max(0, Math.min(1, p));
      if (Math.abs(p - f.p) > 0.004) {
        f.p = p;
        for (var i = 0; i < f.paths.length; i++) f.paths[i].style.strokeDashoffset = String(1 - p);
      }
    });
    var pg = $('[data-prog]');
    if (pg) {
      var max = document.documentElement.scrollHeight - vh;
      var sp = max > 0 ? Math.max(0, Math.min(1, (window.pageYOffset || 0) / max)) : 0;
      pg.style.transform = 'scaleY(' + sp.toFixed(3) + ')';
    }
  }
  function initFlourishes() {
    $$('[data-flo]').forEach(function (el) {
      el.innerHTML = FLO;
      var paths = $$('path:not([fill])', el);
      floItems.push({ el: el, paths: paths, p: -1 });
    });
    if (reduce) {
      floItems.forEach(function (f) { f.paths.forEach(function (p) { p.style.strokeDashoffset = '0'; }); });
      return;
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; floUpdate(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    floUpdate();
  }

  /* ---------- opening-night state ---------- */
  function openState() {
    var now = Date.now();
    var o = new Date(NB.openingDate).getTime();
    var c = new Date(NB.closingDate).getTime();
    if (isNaN(o) || now < o) return 'before';
    if (isNaN(c) || now < c) return 'open';
    return 'closed';
  }
  function openingText() {
    var o = new Date(NB.openingDate);
    if (isNaN(o.getTime())) return 'Opening night to be announced';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(o);
    } catch (e) { return ''; }
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var grid = $('[data-cd-grid]', box), msg = $('[data-cd-msg]', box), dateEl = $('[data-cd-date]', box), label = $('[data-cd-label]', box);
    var nd = $('[data-d]', box), nh = $('[data-h]', box), nm = $('[data-m]', box), ns = $('[data-s]', box);
    var timer = null;
    function tick() {
      var st = openState();
      if (st === 'before') {
        var diff = Math.max(0, new Date(NB.openingDate).getTime() - Date.now());
        if (isNaN(diff)) diff = 0;
        var s = Math.floor(diff / 1000);
        if (nd) nd.textContent = pad(Math.floor(s / 86400));
        if (nh) nh.textContent = pad(Math.floor(s % 86400 / 3600));
        if (nm) nm.textContent = pad(Math.floor(s % 3600 / 60));
        if (ns) ns.textContent = pad(s % 60);
        if (grid) grid.hidden = false;
        if (msg) msg.hidden = true;
        if (label) label.hidden = false;
        if (dateEl) { dateEl.hidden = false; dateEl.textContent = openingText(); }
      } else {
        if (grid) grid.hidden = true;
        if (label) label.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  }

  function initStatus() {
    var el = $('[data-status]');
    if (!el) return;
    var st = openState();
    if (st === 'before') el.textContent = 'Opening night: ' + openingText();
    else if (st === 'open') el.textContent = 'Now Open';
    else el.textContent = 'See you next Navidad';
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'sweep';
        var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var l = document.createElement('span'); l.className = 'lead-dots';
        var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(l); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var a = $('[data-address]'); if (a && NB.address) a.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;

    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), go = $('[data-google]', maps);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
  }

  /* ---------- reserve and inquire buttons ---------- */
  function showSoon(btn) {
    var scope = btn.closest('[data-card]');
    var note = scope ? $('[data-soon]', scope) : null;
    if (note) { note.hidden = false; return true; }
    return false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.setAttribute('href', '#reserve');
        if (a.hasAttribute('data-pkg')) a.textContent = 'Notify Me';
        a.addEventListener('click', function (e) {
          if (showSoon(a)) e.preventDefault();
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          if (showSoon(a)) e.preventDefault();
        });
      }
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]');
    var panel = $('[data-menu]');
    if (!burger || !panel) return;
    function set(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.classList.toggle('open', open);
    }
    burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- flags: tap one and the name is written beneath ---------- */
  function initFlags() {
    var out = $('[data-fname]');
    if (!out) return;
    $$('[data-flag]').forEach(function (b) {
      b.addEventListener('click', function () {
        out.textContent = b.getAttribute('data-flag');
        out.classList.remove('pop');
        void out.offsetWidth;
        out.classList.add('pop');
      });
    });
  }

  safe(initFacts);
  safe(initReveal);
  safe(startWordmark);
  safe(initFlourishes);
  safe(initGlints);
  safe(initCountdown);
  safe(initStatus);
  safe(initReserve);
  safe(initNav);
  safe(initFlags);
})();
