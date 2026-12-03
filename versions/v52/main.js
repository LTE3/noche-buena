/* Noche Buena v52: neon signage. Letters flicker on, signs switch on with scroll, tap toggles. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.__nbReady = true;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { root.classList.remove('js'); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function setLit(el, on) {
    if (!el) return;
    el.classList.toggle('lit', on);
    if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', on ? 'true' : 'false');
    var p = $('.pwr', el);
    if (p) p.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /* ---------- wordmark: letters flicker on one by one, one buzzes now and then ---------- */
  function buzz(el) {
    if (!el) return;
    el.classList.remove('buzz');
    void el.offsetWidth;
    el.classList.add('buzz');
    setTimeout(function () { el.classList.remove('buzz'); }, 800);
  }

  function wordmark(wrap, lazy) {
    var src = $('.wm-src', wrap);
    if (!src) return;
    $$('.wm-line', src).forEach(function (line) {
      var t = line.textContent;
      line.textContent = '';
      for (var i = 0; i < t.length; i++) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.textContent = t.charAt(i);
        line.appendChild(s);
      }
    });
    var chars = $$('.ch', src);
    var refs = [];
    var holder = $('[data-ref]', wrap) || (wrap.hasAttribute('data-ext-ref') ? $('[data-ref]') : null);
    if (holder) {
      var d = document.createElement('div');
      d.className = 'wm wm-ref';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = src.innerHTML;
      holder.appendChild(d);
      refs = $$('.ch', d);
    }
    function on(i, v) {
      chars[i].classList.toggle('on', v);
      if (refs[i]) refs[i].classList.toggle('on', v);
    }
    function run() {
      if (reduce) { chars.forEach(function (c, i) { on(i, true); }); return; }
      chars.forEach(function (c, i) {
        var t = 220 + i * 85;
        setTimeout(function () { on(i, true); }, t);
        setTimeout(function () { on(i, false); }, t + 70);
        setTimeout(function () { on(i, true); }, t + 130);
      });
      var timer;
      var sched = function () {
        timer = setTimeout(function () {
          if (!document.hidden) {
            var lit = chars.filter(function (c) { return c.classList.contains('on'); });
            if (lit.length) {
              var k = lit[Math.floor(Math.random() * lit.length)];
              buzz(k);
              buzz(refs[chars.indexOf(k)]);
            }
          }
          sched();
        }, 4500 + Math.random() * 5000);
      };
      setTimeout(sched, 2400);
    }
    src.addEventListener('click', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('.ch') : null;
      if (!c) return;
      var i = chars.indexOf(c);
      if (i > -1) on(i, !c.classList.contains('on'));
    });
    if (lazy && 'IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); run(); }
      }, { threshold: 0.3 });
      io.observe(wrap);
    } else {
      run();
    }
  }

  /* ---------- nav ---------- */
  function nav() {
    var b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    function set(o) {
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
      b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      m.classList.toggle('open', o);
    }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 800) set(false); });
  }

  /* ---------- flags in light-boxes ---------- */
  function flags() {
    var box = $('#flags');
    if (!box || !NB.flags) return;
    var base = box.getAttribute('data-base') || '../../../assets/flags/';
    var cap = $('#flagName');
    NB.flags.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lb';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('data-name', f.name);
      var fr = document.createElement('span');
      fr.className = 'lb-frame';
      var im = document.createElement('img');
      im.src = base + f.code + '.' + f.ext;
      im.alt = f.name;
      im.width = 60; im.height = 40;
      im.decoding = 'async';
      fr.appendChild(im);
      b.appendChild(fr);
      box.appendChild(b);
      b.addEventListener('click', function () {
        var on = !b.classList.contains('lit');
        setLit(b, on);
        if (cap) cap.textContent = f.name + (on ? '' : ' (light off)');
      });
    });
    var btns = $$('.lb', box);
    btns.forEach(function (b, i) {
      if (reduce) setLit(b, true);
      else setTimeout(function () { setLit(b, true); }, 1250 + i * 90);
    });
  }

  /* ---------- scroll reveals and signs switching on ---------- */
  function reveals() {
    var rv = $$('.rv'), sg = $$('[data-sign]');
    $$('.pwr').forEach(function (p) {
      p.addEventListener('click', function () {
        var s = p.closest('[data-sign]');
        if (s) setLit(s, !s.classList.contains('lit'));
      });
    });
    $$('[data-tap]').forEach(function (el) {
      el.addEventListener('click', function () { setLit(el, !el.classList.contains('lit')); });
    });
    if (reduce || !('IntersectionObserver' in window)) {
      rv.forEach(function (e) { e.classList.add('in'); });
      sg.forEach(function (e) { setLit(e, true); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      var n = 0;
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        if (el.classList.contains('rv')) el.classList.add('in');
        if (el.hasAttribute('data-sign')) {
          (function (el, d) { setTimeout(function () { setLit(el, true); }, d); })(el, 120 + n * 110);
        }
        n++;
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (e) { io.observe(e); });
    sg.forEach(function (e) { if (!e.classList.contains('rv')) io.observe(e); });
  }

  /* ---------- opening phase and countdown ---------- */
  function phase() {
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { fmt = null; }
    var dateText = (fmt && !isNaN(o)) ? fmt.format(new Date(o)) : '';
    var line = $('#openLine');
    var units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
    var last = '';
    function tick() {
      var n = Date.now();
      var ph = (isNaN(o) || n < o) ? 'before' : ((isNaN(c) || n < c) ? 'open' : 'after');
      if (ph !== last) {
        last = ph;
        root.setAttribute('data-phase', ph);
        if (line) {
          line.textContent = ph === 'before' ? (dateText ? 'Opening night: ' + dateText : 'Opening night soon')
            : ph === 'open' ? 'Now open, Thursday to Sunday' : 'See you next Navidad';
        }
      }
      if (ph === 'before' && !isNaN(o)) {
        var s = Math.max(0, Math.floor((o - n) / 1000));
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (units.d) units.d.textContent = pad(d);
        if (units.h) units.h.textContent = pad(h);
        if (units.m) units.m.textContent = pad(m);
        if (units.s) units.s.textContent = pad(s);
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  }

  /* ---------- reserve buttons ---------- */
  function reserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-note')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var n = document.getElementById(a.getAttribute('data-note'));
          if (n) n.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: ' + (a.getAttribute('data-subject') || 'Inquiry')));
      } else if (a.getAttribute('data-note')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var n = document.getElementById(a.getAttribute('data-note'));
          if (n) n.hidden = false;
        });
      }
    });
    var pk = $('#pkgList');
    if (pk) {
      var inc = NB.packageIncludes && NB.packageIncludes.length ? NB.packageIncludes : ['Details coming soon'];
      inc.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
  }

  /* ---------- hours and location ---------- */
  function info() {
    var ul = $('#hoursList');
    if (ul && NB.hours) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        if (h.day === today) li.className = 'today';
        var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        ul.appendChild(li);
      });
    }
    var cl = $('#closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('#venue'), a = $('#addr'), ar = $('#area');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var mb = $('#mapBtns');
    if (mb && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#mapApple'), go = $('#mapGoogle');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mb.hidden = false;
    }
    var ig = $('#ig');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + NB.instagram;
      ig.hidden = false;
    }
  }

  safe(function () { $$('[data-wm]').forEach(function (w) { wordmark(w, w.getAttribute('data-wm') === 'lazy'); }); });
  safe(nav);
  safe(flags);
  safe(reveals);
  safe(phase);
  safe(reserve);
  safe(info);
})();
