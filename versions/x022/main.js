/* Noche Buena x022 */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = document.body.getAttribute('data-assets') || '../../assets';
  var pour = 0;

  /* flags */
  $$('[data-flags]').forEach(function (ul) {
    (NB.flags || []).forEach(function (f, i) {
      var li = document.createElement('li');
      li.style.setProperty('--i', i);
      var img = document.createElement('img');
      img.src = assets + '/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.title = f.name;
      img.width = 72;
      img.height = 48;
      li.appendChild(img);
      ul.appendChild(li);
    });
  });

  /* countdown + state */
  var cd = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cd[k] = $$('[data-cd="' + k + '"]'); });
  var whenEls = $$('[data-when]');
  var statusEls = $$('[data-status]');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setAll(list, txt) { list.forEach(function (el) { el.textContent = txt; }); }
  function openText() {
    var d = new Date(NB.openingDate);
    if (isNaN(d.getTime())) { return 'Opening night coming soon'; }
    try {
      return d.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  $$('[data-open-date]').forEach(function (el) { el.textContent = openText(); });
  function tick() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    var st = (isNaN(o) || now < o) ? 'before' : ((isNaN(c) || now < c) ? 'open' : 'closed');
    var diff = isNaN(o) ? 0 : Math.max(0, Math.floor((o - now) / 1000));
    setAll(cd.d, pad(Math.floor(diff / 86400)));
    setAll(cd.h, pad(Math.floor(diff % 86400 / 3600)));
    setAll(cd.m, pad(Math.floor(diff % 3600 / 60)));
    setAll(cd.s, pad(diff % 60));
    whenEls.forEach(function (el) { el.hidden = el.getAttribute('data-when').split(' ').indexOf(st) < 0; });
    setAll(statusEls, st === 'open' ? 'Now Open' : 'See you next Navidad');
  }
  tick();
  setInterval(tick, 1000);

  /* hours + location */
  $$('[data-hours]').forEach(function (ul) {
    (NB.hours || []).forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var l = document.createElement('i'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var b = document.createElement('span'); b.className = 'ht'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(l); li.appendChild(b);
      ul.appendChild(li);
    });
  });
  setAll($$('[data-closed]'), NB.closedLine || '');
  setAll($$('[data-venue]'), NB.venue || '');
  setAll($$('[data-address]'), NB.address || '');
  setAll($$('[data-area]'), NB.area || '');
  var q = NB.mapsQuery;
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    var apple = a.getAttribute('data-maps') === 'apple';
    a.href = apple ? 'https://maps.apple.com/?q=' + encodeURIComponent(q) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-maps-wrap]').forEach(function (w) { w.hidden = !q; });
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
  });

  /* reserve wiring */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) { a.setAttribute('href', url || '#reserve'); });
  function soonNote(a) {
    var card = a.closest ? a.closest('[data-card]') : null;
    return card ? card.querySelector('[data-soon]') : null;
  }
  $$('[data-book]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    a.addEventListener('click', function (e) {
      var n = soonNote(a);
      if (n) { e.preventDefault(); n.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function (e) {
      var n = soonNote(a);
      if (n) { e.preventDefault(); n.hidden = false; }
    });
  });

  /* nav */
  var tg = $('[data-nav-toggle]');
  var panel = $('[data-nav-panel]');
  function setNav(o) {
    if (!tg || !panel) { return; }
    tg.setAttribute('aria-expanded', o ? 'true' : 'false');
    panel.classList.toggle('open', o);
    root.classList.toggle('nav-open', o);
  }
  if (tg && panel) {
    tg.addEventListener('click', function () { setNav(tg.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
  }

  /* reveals */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* flan tap: jiggle + pour */
  $$('[data-flan]').forEach(function (b) {
    b.addEventListener('animationend', function (e) { if (e.target === b) { b.classList.remove('jig'); } });
    b.addEventListener('click', function () {
      b.classList.remove('jig');
      void b.offsetWidth;
      b.classList.add('jig');
      pour = 1;
    });
  });

  /* signature: caramel rail. Drips lengthen with scroll, slowly, and run on tap */
  var rail = $('[data-rail]');
  if (rail) {
    var auto = rail.getAttribute('data-rail') === 'auto';
    var specs = [[3, 190], [9, 110], [27, 60], [52, 40], [73, 80], [90, 130], [96, 210]];
    var drips = specs.map(function (s, i) {
      var d = document.createElement('i');
      d.className = 'dp';
      d.style.left = s[0] + '%';
      var st = document.createElement('b'); st.className = 'st';
      var bb = document.createElement('u'); bb.className = 'bb';
      d.appendChild(st); d.appendChild(bb);
      rail.appendChild(d);
      return { st: st, bb: bb, max: s[1], len: 8, i: i };
    });
    var prog = 0, vis = !document.hidden, raf = 0, t0 = performance.now();
    var calcProg = function () {
      var h = root.scrollHeight - window.innerHeight;
      prog = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    };
    var paint = function (d, len) {
      d.st.style.transform = 'scaleY(' + (len / 100).toFixed(3) + ')';
      d.bb.style.transform = 'translateY(' + (len - 3).toFixed(1) + 'px)';
    };
    var staticPaint = function () {
      drips.forEach(function (d) { d.len = 8 + d.max * (0.16 + 0.84 * (auto ? 0.5 : prog)); paint(d, d.len); });
    };
    var frame = function (now) {
      raf = 0;
      var t = now - t0;
      if (auto) { prog = 0.4 + 0.35 * Math.sin(t / 7000); }
      pour *= 0.985;
      drips.forEach(function (d) {
        var tg = 8 + d.max * (0.16 + 0.84 * prog) + pour * 40 + 4 * (1 + Math.sin(t / 1700 + d.i * 1.9));
        d.len += (tg - d.len) * 0.045;
        paint(d, d.len);
      });
      if (vis && !reduce) { raf = requestAnimationFrame(frame); }
    };
    var start = function () { if (!raf && vis && !reduce) { raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', function () {
      vis = !document.hidden;
      if (vis) { start(); } else { cancelAnimationFrame(raf); raf = 0; }
    });
    window.addEventListener('scroll', function () { calcProg(); if (reduce) { staticPaint(); } }, { passive: true });
    window.addEventListener('resize', function () { calcProg(); if (reduce) { staticPaint(); } });
    calcProg();
    if (reduce) { staticPaint(); } else { start(); }
  }
})();
