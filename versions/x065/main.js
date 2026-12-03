(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NY = 'America/New_York';
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  /* ---------- split-flap engine ---------- */
  var active = [], timer = 0, tickN = 0, sndOn = false, ac = null, noise = null;

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function show(c, ch) { c._s.textContent = ch === ' ' ? ' ' : ch; }
  function flip(c) {
    if (reduce || !c._s.animate) return;
    c._s.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.18)' }, { transform: 'scaleY(1)' }], { duration: 95, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  function build(el, text) {
    text = String(text);
    el._cells = [];
    el.textContent = '';
    if (el.hasAttribute('data-deco')) el.setAttribute('aria-hidden', 'true');
    else { el.setAttribute('role', 'img'); el.setAttribute('aria-label', text); }
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var c = document.createElement('span');
      c.className = 'f' + (ch === ' ' ? ' sp' : '') + (el.hasAttribute('data-cream') ? ' cr' : '');
      var s = document.createElement('span');
      c.appendChild(s); c._s = s; c._t = ch; c._i = i; c._n = 0; c._wait = 0;
      show(c, ch);
      el.appendChild(c); el._cells.push(c);
    }
    el._text = text;
  }
  function land(el) {
    if (!el._cells) return;
    el._cells.forEach(function (c) { c._n = 0; c._wait = 0; show(c, c._t); });
  }
  function blank(el) { if (el._cells) el._cells.forEach(function (c) { show(c, ' '); }); }
  function clatter(el, delay) {
    if (!el._cells) return;
    if (reduce) { land(el); return; }
    delay = delay || 0;
    el._cells.forEach(function (c, i) {
      if (c._t === ' ') return;
      c._wait = delay + ((i * 0.35) | 0);
      c._n = 4 + ((i * 0.55) | 0) + rnd(0, 3);
      if (active.indexOf(c) < 0) active.push(c);
      show(c, ' ');
    });
    if (!timer) timer = setInterval(tick, 48);
  }
  function tick() {
    if (document.hidden) return;
    tickN++;
    var moved = false;
    for (var i = active.length - 1; i >= 0; i--) {
      var c = active[i];
      if (c._wait > 0) { c._wait--; continue; }
      if (c._n > 0) {
        c._n--; show(c, CH.charAt(rnd(0, CH.length - 1)));
        if ((tickN + c._i) % 2 === 0) flip(c);
        moved = true;
      } else { show(c, c._t); flip(c); active.splice(i, 1); moved = true; }
    }
    if (moved && sndOn && tickN % 2 === 0) click();
    if (!active.length) { clearInterval(timer); timer = 0; }
  }
  function click() {
    try {
      if (!ac) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        var len = Math.floor(ac.sampleRate * 0.02);
        noise = ac.createBuffer(1, len, ac.sampleRate);
        var d = noise.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      var src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
      src.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 1800; g.gain.value = 0.16;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
    } catch (e) {}
  }
  function setText(el, text) {
    if (!el._cells || el._cells.length !== text.length) { build(el, text); clatter(el, 0); return; }
    el._cells.forEach(function (c, i) {
      var ch = text.charAt(i);
      if (c._t !== ch) { c._t = ch; show(c, ch); flip(c); }
    });
  }

  function initFlaps() {
    var els = $$('[data-flap]');
    var seen = false;
    els.forEach(function (el, i) {
      var t = el.getAttribute('data-flap') || el.textContent;
      build(el, t);
      el._idx = i;
    });
    var delayOf = function (el) { var d = parseInt(el.getAttribute('data-delay') || '0', 10); return isNaN(d) ? 0 : d; };
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { seen = true; io.unobserve(x.target); clatter(x.target, delayOf(x.target)); x.target._done = true; }
      });
    }, { threshold: 0.2 });
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) blank(el);
      io.observe(el);
    });
    setTimeout(function () { els.forEach(function (el) { if (!el._done) land(el); }); }, 6000);

    $$('[data-tap]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a,button')) return;
        e.stopPropagation();
        $$('[data-flap]', b).forEach(function (el, i) { clatter(el, i); });
      });
    });

    var cyc = $$('[data-cycle]');
    cyc.forEach(function (el) {
      var words = el.getAttribute('data-cycle').split('|'), k = 0;
      if (reduce) return;
      setInterval(function () {
        if (document.hidden) return;
        k = (k + 1) % words.length;
        build(el, words[k]); clatter(el, 0);
      }, 4200);
    });
  }

  function initSound() {
    var b = $('[data-snd]');
    if (!b) return;
    b.addEventListener('click', function () {
      sndOn = !sndOn;
      b.setAttribute('aria-pressed', sndOn ? 'true' : 'false');
      if (sndOn) click();
    });
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var cd = $('[data-cd]'), msg = $('[data-cd-msg]'), dateEl = $('[data-cd-date]'), label = $('[data-cd-label]');
    if (!cd) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var units = {};
    $$('[data-u]', cd).forEach(function (el) { units[el.getAttribute('data-u')] = el; });
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function set(k, v) { if (units[k]) setText(units[k], pad(v)); }
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = 'Doors open ' + new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ' ET';
      } catch (e) {}
    }
    function tick2() {
      var now = Date.now();
      if (!isNaN(open) && now < open) {
        var d = Math.floor((open - now) / 1000);
        set('d', Math.floor(d / 86400)); set('h', Math.floor(d % 86400 / 3600)); set('m', Math.floor(d % 3600 / 60)); set('s', d % 60);
        cd.hidden = false; if (msg) msg.hidden = true;
      } else {
        cd.hidden = true;
        if (label) label.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open'; }
      }
    }
    tick2();
    setInterval(function () { if (!document.hidden) tick2(); }, 1000);
  }

  /* ---------- hours (runs before flaps are built) ---------- */
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h, i) {
      var row = document.createElement('div'); row.className = 'hr' + (h.day === today ? ' today' : '');
      var a = document.createElement('span'); a.className = 'fl hh'; a.setAttribute('data-flap', h.day.toUpperCase()); a.setAttribute('data-delay', String(i * 2)); a.textContent = h.day.toUpperCase();
      var b = document.createElement('span'); b.className = 'fl hh'; b.setAttribute('data-flap', h.time.toUpperCase()); b.setAttribute('data-delay', String(i * 2 + 2)); b.textContent = h.time.toUpperCase();
      row.appendChild(a); row.appendChild(b);
      if (h.day === today) { var t = document.createElement('span'); t.className = 'hoy'; t.textContent = 'Hoy'; row.appendChild(t); }
      list.appendChild(row);
    });
    var c = $('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;
  }

  /* ---------- fill config text into flaps ---------- */
  function initFacts() {
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) { v = String(v).toUpperCase(); el.setAttribute('data-flap', v); el.textContent = v; }
    });
  }

  function initActions() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      a.setAttribute('href', url ? url : '#reserve');
      if (!url && a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var box = a.parentNode.querySelector('.soon');
          if (box) box.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      a.setAttribute('href', NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '#reserve');
    });
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true; }
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; pk.appendChild(li); });
    }
  }

  function initMenu() {
    var b = $('.burger'), m = $('.menu');
    if (!b || !m) return;
    function set(o) { b.setAttribute('aria-expanded', o ? 'true' : 'false'); m.classList.toggle('open', o); }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    els.forEach(function (el, i) { el.style.setProperty('--d', ((i % 3) * 70) + 'ms'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  }

  initHours();
  initFacts();
  initCountdown();
  initFlaps();
  initSound();
  initActions();
  initMenu();
  initReveal();
})();
