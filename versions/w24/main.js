(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  root.classList.add('rv-ok');

  /* pause ambient loops when the tab is hidden */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* scroll reveals, once */
  (function () {
    var items = $$('.rv');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
    items.forEach(function (e) { io.observe(e); });
  })();

  /* dates in New York time */
  function fmtDate(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    } catch (e) { return ''; }
  }
  function fmtShort(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(new Date(ms));
    } catch (e) { return ''; }
  }

  /* countdown (splash) + status chip (home) */
  (function () {
    var open = Date.parse(NB.openingDate);
    var close = Date.parse(NB.closingDate);
    var wrap = $('[data-cd]');
    var grid = $('[data-cd-grid]');
    var label = $('[data-cd-label]');
    var dateEl = $('[data-cd-date]');
    var status = $('[data-status]');
    var nd = $('[data-cd-d]'), nh = $('[data-cd-h]'), nm = $('[data-cd-m]'), ns = $('[data-cd-s]');
    if (!wrap && !status) return;

    function tick() {
      var now = Date.now();
      if (isNaN(open) || now < open) {
        if (grid) grid.hidden = false;
        if (label) label.textContent = 'Opening Night';
        if (dateEl) dateEl.textContent = isNaN(open) ? 'Date coming soon' : fmtDate(open);
        if (status) status.textContent = isNaN(open) ? 'Opening soon' : 'Opens ' + fmtShort(open);
        if (!isNaN(open)) {
          var s = Math.floor((open - now) / 1000);
          var d = Math.floor(s / 86400); s -= d * 86400;
          var h = Math.floor(s / 3600); s -= h * 3600;
          var m = Math.floor(s / 60); s -= m * 60;
          if (nd) nd.textContent = pad(d);
          if (nh) nh.textContent = pad(h);
          if (nm) nm.textContent = pad(m);
          if (ns) ns.textContent = pad(s);
        }
      } else if (isNaN(close) || now < close) {
        if (grid) grid.hidden = true;
        if (label) label.textContent = 'Now Open';
        if (dateEl) dateEl.textContent = 'La casa is open. Thursday to Sunday.';
        if (status) status.textContent = 'Now Open';
      } else {
        if (grid) grid.hidden = true;
        if (label) label.textContent = 'See you next Navidad';
        if (dateEl) dateEl.textContent = '';
        if (status) status.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  })();

  /* reserve + inquire buttons */
  (function () {
    var soon = $('[data-soon]');
    var soonQ = $('[data-soon-inquire]');
    var reserve = $('#reserve');
    function show(el) {
      if (soon) soon.hidden = true;
      if (soonQ) soonQ.hidden = true;
      if (el) el.hidden = false;
      if (reserve) reserve.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); show(soon); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); show(soonQ); });
      }
    });
  })();

  /* package list from config */
  (function () {
    var ul = $('[data-package]');
    if (!ul || !NB.packageIncludes || !NB.packageIncludes.length) return;
    ul.innerHTML = '';
    NB.packageIncludes.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
  })();

  /* hours board */
  (function () {
    var ul = $('[data-hours]');
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    if (!ul || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()).toLowerCase(); } catch (e) { }
    ul.innerHTML = '';
    NB.hours.forEach(function (row) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = row.day;
      var dots = document.createElement('span'); dots.className = 'lead-dots';
      var t = document.createElement('span'); t.className = 't'; t.textContent = row.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      if (today && String(row.day).toLowerCase() === today) li.className = 'today';
      ul.appendChild(li);
    });
  })();

  /* location */
  (function () {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), g = $('[data-google]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + String(NB.instagram).replace(/^@/, '');
      ig.hidden = false;
    }
  })();

  /* hamburger */
  (function () {
    var b = $('[data-burger]'), m = $('[data-menu]');
    if (!b || !m) return;
    function set(open) {
      m.hidden = !open;
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    b.addEventListener('click', function () { set(m.hidden); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820 && !m.hidden) set(false); });
  })();

  /* SIGNATURE: tent flaps part (splash) + stars juggle in an arc on tap */
  var STAR = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 1l3 7.3 7.9.7-6 5.2 1.8 7.8L12 17.7 5.3 22l1.8-7.8-6-5.2L9 8.3z" fill="#FFD875" stroke="#B9822B" stroke-width="1" stroke-linejoin="round"/></svg>';
  var juggling = false;

  function juggle(anchor) {
    if (reduce || juggling || !anchor) return;
    var layer = null;
    var p = anchor.parentNode;
    while (p && p.querySelector && !layer) { layer = p.querySelector('[data-juggle-layer]'); p = p.parentNode; }
    if (!layer || !layer.animate) return;
    juggling = true;
    var lr = layer.getBoundingClientRect();
    var ar = anchor.getBoundingClientRect();
    var cx = ar.left + ar.width / 2 - lr.left;
    var cy = ar.bottom - lr.top - 8;
    var span = Math.max(36, Math.min(95, ar.width / 3));
    var count = 5, done = 0;
    for (var i = 0; i < count; i++) {
      (function (i) {
        setTimeout(function () {
          var el = document.createElement('span');
          el.className = 'jstar';
          el.innerHTML = STAR;
          layer.appendChild(el);
          var dir = i % 2 ? 1 : -1;
          var x0 = cx - dir * span, x1 = cx + dir * span;
          var h = 90 + (i % 3) * 30;
          var frames = [], N = 14, k, t;
          for (k = 0; k <= N; k++) {
            t = k / N;
            frames.push({
              transform: 'translate(' + (x0 + (x1 - x0) * t).toFixed(1) + 'px,' + (cy - 4 * h * t * (1 - t)).toFixed(1) + 'px) rotate(' + (t * 540 * dir).toFixed(0) + 'deg)',
              opacity: (k === 0 || k === N) ? 0.9 : 1
            });
          }
          var a = el.animate(frames, { duration: 1300, iterations: 3, direction: 'alternate', easing: 'linear', fill: 'both' });
          a.onfinish = function () {
            if (el.parentNode) el.parentNode.removeChild(el);
            done++;
            if (done >= count) juggling = false;
          };
        }, i * 170);
      })(i);
    }
    setTimeout(function () { juggling = false; }, 6500);
  }

  $$('[data-juggle]').forEach(function (el) {
    el.addEventListener('click', function () {
      /* splash: replay the flaps parting */
      var tent = $('[data-tent]');
      if (tent && el.classList.contains('door') && !reduce) {
        tent.classList.remove('run');
        void tent.offsetWidth;
        tent.classList.add('run');
      }
      juggle(el);
    });
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); juggle(el); }
      });
    }
  });

  /* a little show on arrival: stars toss once after the tent opens */
  if (!reduce) {
    var firstAnchor = $('.ring-wrap[data-juggle]');
    if (firstAnchor) setTimeout(function () { if (!document.hidden) juggle(firstAnchor); }, 1500);
  }
})();
