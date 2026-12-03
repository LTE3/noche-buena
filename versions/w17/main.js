/* Noche Buena w17: percussion. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function restart(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove(cls); }, ms);
  }

  /* ---------- sound (off until the visitor turns it on) ---------- */
  var ac = null;
  var soundOn = false;
  function ctx() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { ac = new C(); } catch (e) { ac = null; } }
    }
    if (ac && ac.state === 'suspended' && ac.resume) { ac.resume(); }
    return ac;
  }
  function thump(f) {
    if (!soundOn) return;
    var a = ctx(); if (!a) return;
    var t = a.currentTime;
    var o = a.createOscillator();
    var g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.9, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + 0.42);
  }
  function clack() {
    if (!soundOn) return;
    var a = ctx(); if (!a) return;
    var t = a.currentTime;
    var o = a.createOscillator();
    var g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1900, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + 0.09);
  }
  function initSound() {
    var b = $('[data-sound]');
    if (!b) return;
    b.addEventListener('click', function () {
      soundOn = !soundOn;
      b.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      b.textContent = soundOn ? 'Sound on' : 'Sound off';
      if (soundOn) { ctx(); thump(110); }
    });
  }

  /* ---------- clave: 3-2 son pattern lights across every strip ---------- */
  var HITS = [0, 3, 6, 10, 12];
  var claveTimers = [];
  function buildStrips() {
    $$('.clave').forEach(function (s) {
      if (s.children.length) return;
      for (var i = 0; i < 16; i++) {
        var d = document.createElement('i');
        if (HITS.indexOf(i) !== -1) d.className = 'h';
        s.appendChild(d);
      }
    });
  }
  function playClave() {
    var strips = $$('.clave');
    if (!strips.length) return;
    claveTimers.forEach(clearTimeout);
    claveTimers = [];
    HITS.forEach(function (step, k) {
      strips.forEach(function (st, j) {
        var delay = step * 55 + j * 35;
        claveTimers.push(setTimeout(function () {
          var el = st.children[step];
          if (!el) return;
          el.classList.add('on');
          setTimeout(function () { el.classList.remove('on'); }, 380);
          if (j === 0) clack();
        }, delay));
      });
    });
  }

  /* ---------- drums ---------- */
  var CAPS = ['suena', 'dale', 'otra vez', 'ahi esta', 'fuego', 'pa lante'];
  var capN = 0;
  function hitDrum(btn) {
    var root = btn.closest('.drum, .conga, .enter') || btn;
    restart(root, 'hit', 700);
    thump(parseFloat(btn.getAttribute('data-hz')) || 120);
    playClave();
    var cap = $('[data-cap]');
    var name = btn.getAttribute('data-name');
    if (cap && name) {
      cap.textContent = name + ': ' + CAPS[capN % CAPS.length] + '!';
      capN++;
    }
  }
  function initDrums() {
    $$('[data-drum]').forEach(function (b) {
      b.addEventListener('click', function () { hitDrum(b); });
    });
    $$('[data-inst]').forEach(function (b) {
      b.addEventListener('click', function () {
        restart(b, 'wig', 600);
        playClave();
      });
    });
    var enter = $('[data-enter]');
    if (enter) {
      enter.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        var href = enter.getAttribute('href');
        if (reduce || !href) return;
        e.preventDefault();
        var head = $('[data-drum]', enter);
        hitDrum(head || enter);
        setTimeout(function () { window.location.href = href; }, 330);
      });
    }
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var grid = $('[data-cd-grid]');
    if (!grid) return;
    var msg = $('[data-cd-msg]');
    var dateEl = $('[data-open-date]');
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var sCell = cells.s ? cells.s.parentNode : null;
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open)) + ' (New York time)';
      } catch (e) { /* keep fallback */ }
    }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { return; }
      if (now < open) {
        var diff = Math.floor((open - now) / 1000);
        var d = Math.floor(diff / 86400);
        var h = Math.floor((diff % 86400) / 3600);
        var m = Math.floor((diff % 3600) / 60);
        var s = diff % 60;
        if (cells.d) cells.d.textContent = pad(d);
        if (cells.h) cells.h.textContent = pad(h);
        if (cells.m) cells.m.textContent = pad(m);
        if (cells.s) cells.s.textContent = pad(s);
        if (sCell && !reduce) restart(sCell, 'beat', 400);
        grid.hidden = false;
        if (msg) msg.hidden = true;
        if (dateEl && dateEl.parentNode) dateEl.parentNode.hidden = false;
      } else {
        grid.hidden = true;
        if (dateEl && dateEl.parentNode) dateEl.parentNode.hidden = true;
        if (msg) {
          msg.hidden = false;
          msg.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
        }
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- hero opening line (home) ---------- */
  function initOpenLine() {
    var el = $('[data-open-line]');
    if (!el) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var now = Date.now();
    if (isNaN(open)) { el.hidden = true; return; }
    if (now < open) {
      try {
        el.textContent = 'Opening night: ' + new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open));
      } catch (e) { el.hidden = true; }
    } else if (!isNaN(close) && now >= close) {
      el.textContent = 'See you next Navidad';
    } else {
      el.textContent = 'Now Open';
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]');
    var panel = $('[data-panel]');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- reserve wiring ---------- */
  function showMsg(btn, text) {
    var box = btn.parentNode && $('[data-msg]', btn.parentNode);
    if (!box) return;
    box.textContent = text;
    box.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); }
      else if (a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          showMsg(a, 'Reservations open soon.');
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          showMsg(a, 'Inquiries by email open soon.');
        });
      }
    });
    var perks = $('[data-perks]');
    if (perks) {
      var inc = NB.packageIncludes;
      if (inc && inc.length) {
        perks.innerHTML = '';
        inc.forEach(function (t) {
          var li = document.createElement('li');
          li.textContent = t;
          perks.appendChild(li);
        });
      } else {
        perks.innerHTML = '<li>Perks to be announced</li>';
      }
    }
  }

  /* ---------- hours as a rhythm chart ---------- */
  function to24(h, ap) {
    h = parseInt(h, 10) % 12;
    return /pm/i.test(ap) ? h + 12 : h;
  }
  function initHours() {
    var host = $('[data-hours]');
    if (!host || !NB.hours) return;
    var re = /(\d+)(?::\d+)?\s*(AM|PM)\s*[–—-]\s*(\d+)(?::\d+)?\s*(AM|PM)/i;
    var labels = ['5p', '', '7', '', '9', '', '11', '', '1a'];
    var frag = document.createDocumentFragment();

    var head = document.createElement('div');
    head.className = 'score-row';
    head.setAttribute('aria-hidden', 'true');
    head.appendChild(document.createElement('span'));
    var ticks = document.createElement('div');
    ticks.className = 'ticks';
    labels.forEach(function (l) { var s = document.createElement('span'); s.textContent = l; ticks.appendChild(s); });
    head.appendChild(ticks);
    frag.appendChild(head);

    NB.hours.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'score-row beat-row';
      var day = document.createElement('div');
      day.className = 'beat-day';
      var st = document.createElement('strong');
      st.textContent = row.day;
      var sm = document.createElement('small');
      sm.textContent = row.time;
      day.appendChild(st); day.appendChild(sm);
      r.appendChild(day);
      var cells = document.createElement('div');
      cells.className = 'cells';
      cells.setAttribute('aria-hidden', 'true');
      var m = re.exec(row.time || '');
      var a = -1, b = -1;
      if (m) {
        a = to24(m[1], m[2]);
        b = to24(m[3], m[4]);
        if (a < 12) a += 24;
        if (b <= a % 24 || b < 12) b += 24;
        if (b <= a) b += 24;
        if (a >= 24) { a -= 24; b -= 24; }
      }
      var n = 0;
      for (var i = 0; i < 9; i++) {
        var c = document.createElement('i');
        var hr = 17 + i;
        if (m && hr >= a && hr < b) { c.className = 'lit'; c.style.setProperty('--i', n); n++; }
        cells.appendChild(c);
      }
      r.appendChild(cells);
      r.addEventListener('click', function () { restart(r, 'play', 1400); playClave(); });
      frag.appendChild(r);
    });
    host.innerHTML = '';
    host.appendChild(frag);

    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { restart(e.target, 'play', 1400); io.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      $$('.beat-row', host).forEach(function (r) { io.observe(r); });
    }
  }

  /* ---------- location ---------- */
  function initLocation() {
    var v = $('[data-venue]');
    if (v) v.textContent = NB.venue ? NB.venue : (NB.area || 'New York City');
    var ad = $('[data-address]');
    if (ad) ad.textContent = NB.address || 'Address coming soon';
    var ar = $('[data-area]');
    if (ar) ar.textContent = NB.area || 'New York City';
    var q = NB.mapsQuery;
    var maps = $('[data-maps]');
    if (maps && q) {
      var e = encodeURIComponent(q);
      var ap = $('[data-apple]'); var gg = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + e);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + e);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.setAttribute('href', 'https://instagram.com/' + NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('in'); }); }, 6000);
  }

  /* ---------- maracas shake with scroll ---------- */
  function initMaracas() {
    var box = $('[data-maracas]');
    if (!box || reduce) return;
    var ms = $$('svg', box);
    if (ms.length < 2) return;
    var last = window.pageYOffset || 0;
    var phase = 0, amp = 0, raf = 0;
    function frame() {
      amp *= 0.93;
      phase += 0.4;
      if (amp < 0.4) {
        amp = 0; raf = 0;
        box.classList.remove('live');
        ms[0].style.transform = ''; ms[1].style.transform = '';
        return;
      }
      var a = Math.sin(phase) * amp;
      ms[0].style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
      ms[1].style.transform = 'rotate(' + (-a).toFixed(2) + 'deg)';
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      var dy = Math.abs(y - last);
      last = y;
      if (!dy) return;
      amp = Math.min(26, amp + dy * 0.5 + 1);
      box.classList.add('live');
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* ---------- go ---------- */
  function init() {
    buildStrips();
    initSound();
    initDrums();
    initCountdown();
    initOpenLine();
    initNav();
    initReserve();
    initHours();
    initLocation();
    initReveal();
    initMaracas();
    setTimeout(playClave, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
