/* Noche Buena w33: a jeweller's window. Shared by the entrance and the home page. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var doc = document, html = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- gems ---------------- */
  var uid = 0;
  var FILL = { ruby: 'url(#gRuby)', garnet: 'url(#gGarnet)', diamond: 'url(#gDiamond)' };

  function pts(a) {
    return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  }
  function ringPts(n, r, rot, sx) {
    var out = [], i, t;
    for (i = 0; i < n; i++) {
      t = rot + i * 2 * Math.PI / n;
      out.push([50 + Math.cos(t) * r * sx, 50 + Math.sin(t) * r]);
    }
    return out;
  }
  function scalePts(a, k) {
    return a.map(function (p) { return [50 + (p[0] - 50) * k, 50 + (p[1] - 50) * k]; });
  }
  function poly(a, fill, op) {
    return '<polygon points="' + pts(a) + '" fill="' + fill + '" opacity="' + op + '"/>';
  }

  function gemInner(kind, mat, delay) {
    var id = 'gc' + (++uid), fill = FILL[mat] || FILL.ruby, s = '', i, j, O, T, L1, L2;
    if (kind === 'emerald') {
      var c = 14;
      O = [[18 + c, 7], [82 - c, 7], [82, 7 + c], [82, 93 - c], [82 - c, 93], [18 + c, 93], [18, 93 - c], [18, 7 + c]];
      L1 = scalePts(O, 0.74); L2 = scalePts(O, 0.48);
      s += '<polygon points="' + pts(O) + '" fill="' + fill + '"/>';
      for (i = 0; i < 8; i++) {
        j = (i + 1) % 8;
        s += poly([O[i], O[j], L1[j], L1[i]], i % 2 ? '#000' : '#fff', i % 2 ? 0.22 : 0.2);
        s += poly([L1[i], L1[j], L2[j], L2[i]], i % 2 ? '#fff' : '#000', i % 2 ? 0.22 : 0.16);
      }
      s += poly(L2, '#fff', 0.2);
      s += '<polygon points="' + pts(O) + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>';
    } else {
      var sx = kind === 'oval' ? 0.8 : 1;
      O = ringPts(8, 47, Math.PI / 8, sx);
      T = ringPts(8, 23, Math.PI / 8, sx);
      s += '<polygon points="' + pts(O) + '" fill="' + fill + '"/>';
      for (i = 0; i < 8; i++) {
        j = (i + 1) % 8;
        s += poly([O[i], O[j], T[i]], i % 2 ? '#000' : '#fff', i % 2 ? 0.2 : 0.2);
        s += poly([T[i], T[j], O[j]], i % 2 ? '#fff' : '#000', i % 2 ? 0.14 : 0.16);
      }
      s += poly(T, '#fff', 0.24);
      s += '<polygon points="' + pts(T) + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>';
      s += '<polygon points="' + pts(O) + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>';
    }
    s += '<clipPath id="' + id + '"><polygon points="' + pts(O) + '"/></clipPath>';
    s += '<g clip-path="url(#' + id + ')"><polygon class="sw" points="0,-5 18,-5 -2,105 -20,105" fill="#fff" opacity=".6"' +
      ' style="animation-delay:' + delay + 's"/></g>';
    return s;
  }

  function gemSVG(kind, mat, delay) {
    return '<svg class="gem" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + gemInner(kind, mat, delay) + '</svg>';
  }

  var GLINT = '<svg viewBox="-10 -10 20 20"><path d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10Z" fill="#fff"/></svg>';

  function buildGems() {
    $$('[data-gem]').forEach(function (el) {
      var kind = el.getAttribute('data-gem') || 'round';
      var mat = el.getAttribute('data-mat') || 'ruby';
      var delay = -(Math.random() * 5).toFixed(1);
      el.innerHTML = gemSVG(kind, mat, delay);
      var size = el.offsetWidth || 40;
      var n = size > 26 ? 2 : 1, k, g;
      for (k = 0; k < n; k++) {
        g = doc.createElement('span');
        g.className = 'glint';
        g.innerHTML = GLINT;
        g.style.left = (14 + Math.random() * 46).toFixed(0) + '%';
        g.style.top = (10 + Math.random() * 46).toFixed(0) + '%';
        g.style.width = g.style.height = Math.max(10, Math.min(20, size * 0.4)) + 'px';
        g.style.animationDelay = (-(Math.random() * 3.4)).toFixed(1) + 's';
        el.appendChild(g);
      }
    });
  }

  function buildRings() {
    $$('[data-ring]').forEach(function (el) {
      var mat = el.getAttribute('data-mat') || 'ruby';
      el.innerHTML =
        '<svg viewBox="0 0 60 70" aria-hidden="true" focusable="false">' +
        '<circle cx="30" cy="47" r="17.5" fill="none" stroke="#5a3a0c" stroke-width="7.5"/>' +
        '<circle cx="30" cy="47" r="17.5" fill="none" stroke="url(#gGold)" stroke-width="6"/>' +
        '<circle cx="30" cy="47" r="15.2" fill="none" stroke="#fff6cc" stroke-opacity=".5" stroke-width="1"/>' +
        '<path d="M19 27 L22 17 L26 22 L30 15 L34 22 L38 17 L41 27 Z" fill="url(#gGold)" stroke="#8f6320" stroke-width=".8" stroke-linejoin="round"/>' +
        '<svg x="14" y="1" width="32" height="32" viewBox="0 0 100 100" class="gemn">' + gemInner('round', mat, -1) + '</svg>' +
        '</svg>';
    });
  }

  /* ---------------- swing with weight ---------------- */
  function swing(el, amp) {
    if (reduce || !el || !el.animate) return;
    var f = [{ transform: 'rotate(0deg)' }], a = amp, i;
    for (i = 0; i < 7; i++) {
      f.push({ transform: 'rotate(' + (i % 2 ? -a : a).toFixed(2) + 'deg)', easing: 'ease-in-out' });
      a *= 0.55;
    }
    f.push({ transform: 'rotate(0deg)' });
    el.animate(f, { duration: 2200, easing: 'linear' });
  }

  function initPendants() {
    var names = $('[data-pd-name]');
    $$('.pendants').forEach(function (wrap) {
      var all = $$('.pd', wrap);
      all.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = all.indexOf(btn);
          swing(btn, 15);
          if (all[i - 1]) setTimeout(function () { swing(all[i - 1], 7); }, 90);
          if (all[i + 1]) setTimeout(function () { swing(all[i + 1], 7); }, 90);
          if (names) names.textContent = btn.getAttribute('data-flag') || '';
        });
      });
    });
    // scroll gives the chains a nudge: a quick flick swings them
    var lastY = window.pageYOffset, lastT = performance.now(), lastSw = 0;
    function inView(el) {
      var r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    }
    window.addEventListener('scroll', function () {
      var now = performance.now(), y = window.pageYOffset;
      var v = Math.abs(y - lastY) / Math.max(1, now - lastT) * 1000;
      lastY = y; lastT = now;
      if (v < 900 || now - lastSw < 900) return;
      lastSw = now;
      var amp = Math.min(7, v / 350);
      $$('.pd').forEach(function (p, i) {
        if (inView(p)) setTimeout(function () { swing(p, amp); }, i * 35);
      });
      $$('.swingy').forEach(function (s) {
        if (inView(s)) swing(s, parseFloat(s.getAttribute('data-amp')) || 6);
      });
    }, { passive: true });
  }

  /* ---------------- ring boxes ---------------- */
  function initBoxes() {
    var boxes = $$('[data-box]');
    if (!boxes.length) return;
    boxes.forEach(function (box) {
      var btn = $('.rb-art', box);
      if (!btn) return;
      btn.addEventListener('click', function () {
        box.setAttribute('data-touched', '1');
        var o = box.classList.toggle('open');
        btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
    });
    if (!('IntersectionObserver' in window)) return;
    var n = 0;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var box = e.target, d = (n++) * 420 + 350;
        setTimeout(function () {
          if (box.getAttribute('data-touched')) return;
          box.classList.add('open');
          var b = $('.rb-art', box);
          if (b) b.setAttribute('aria-expanded', 'true');
        }, d);
      });
    }, { threshold: 0.55 });
    boxes.forEach(function (b) { io.observe(b); });
  }

  /* ---------------- reveals ---------------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- countdown ---------------- */
  function initCountdown() {
    var grid = $('[data-cd-grid]');
    if (!grid) return;
    var label = $('[data-cd-label]'), dateEl = $('[data-cd-date]'), stateEl = $('[data-cd-state]');
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]', grid); });

    var nice = '';
    try {
      nice = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(open) +
        ' at ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(open) + ' ET';
    } catch (e) { nice = ''; }

    function tick() {
      var now = new Date();
      if (isNaN(open.getTime())) return;
      if (now < open) {
        grid.hidden = false;
        if (stateEl) stateEl.hidden = true;
        if (label) label.textContent = 'Opening Night';
        if (dateEl) dateEl.textContent = nice;
        var t = Math.floor((open - now) / 1000);
        var d = Math.floor(t / 86400); t -= d * 86400;
        var h = Math.floor(t / 3600); t -= h * 3600;
        var m = Math.floor(t / 60), s = t - m * 60;
        if (cells.d) cells.d.textContent = pad2(d);
        if (cells.h) cells.h.textContent = pad2(h);
        if (cells.m) cells.m.textContent = pad2(m);
        if (cells.s) cells.s.textContent = pad2(s);
      } else {
        grid.hidden = true;
        if (dateEl) dateEl.textContent = '';
        var over = !isNaN(close.getTime()) && now >= close;
        if (label) label.textContent = over ? 'The window is closed' : 'The window is open';
        if (stateEl) { stateEl.hidden = false; stateEl.textContent = over ? 'See you next Navidad' : 'Now Open'; }
      }
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      html.classList.toggle('paused', doc.hidden);
      if (doc.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------------- menu ---------------- */
  function initMenu() {
    var bar = $('.bar'), burger = $('.burger'), menu = $('#menu');
    if (!bar || !burger || !menu) return;
    function set(o) {
      bar.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    doc.addEventListener('click', function (e) { if (!bar.contains(e.target)) set(false); });
  }

  /* ---------------- reserve, inquire, hours, location ---------------- */
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        if (a.getAttribute('data-act') === 'package') a.textContent = 'Reserve the Package';
      } else if (a.hasAttribute('data-act')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = a.closest('[data-card]'), s = card && $('[data-soon]', card);
          if (s) s.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var card = $('[data-card="large"]'), s = card && $('[data-soon]', card);
          if (s) s.hidden = false;
          if (card) {
            card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
            var b = $('.rb-art', card);
            if (b && !card.classList.contains('open')) b.click();
          }
        });
      }
    });
  }

  function initHours() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '', live = false;
      try {
        today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()).toLowerCase();
        var now = new Date();
        live = now >= new Date(NB.openingDate) && now < new Date(NB.closingDate);
      } catch (e) { today = ''; }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        if (live && today && String(h.day).toLowerCase() === today) li.className = 'today';
        var a = doc.createElement('span'); a.className = 'day'; a.textContent = h.day;
        var b = doc.createElement('span'); b.className = 'dots';
        var c = doc.createElement('span'); c.className = 'time'; c.textContent = h.time;
        li.appendChild(a); li.appendChild(b); li.appendChild(c);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  }

  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-area]'), ad = $('[data-address]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.area) a.textContent = NB.area;
    if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]'), soon = $('[data-mapsoon]');
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      if (maps) maps.hidden = false;
      if (soon) soon.hidden = true;
    }
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (NB.instagram && igw && ig) {
      ig.setAttribute('href', 'https://www.instagram.com/' + encodeURIComponent(NB.instagram));
      igw.hidden = false;
    }
  }

  /* ---------------- entrance: open the jewel box, then walk in ---------------- */
  function initEnter() {
    var en = $('[data-enter]');
    if (!en) return;
    var going = false;
    en.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault();
      if (going) return;
      going = true;
      en.classList.add('open');
      setTimeout(function () { window.location.href = en.getAttribute('href'); }, reduce ? 0 : 900);
    });
  }

  function start() {
    [buildGems, buildRings, initReveal, initCountdown, initMenu, initReserve, initHours, initLocation, initPendants, initBoxes, initEnter].forEach(function (fn) {
      try { fn(); } catch (err) { if (window.console) console.warn('nb', err); }
    });
    if (window.__nbFail) clearTimeout(window.__nbFail);
    doc.addEventListener('visibilitychange', function () { html.classList.toggle('paused', doc.hidden); });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
