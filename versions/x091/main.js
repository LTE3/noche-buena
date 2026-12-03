/* Noche Buena x091 : sewing pattern. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var nums = $('[data-cd-nums]'), msg = $('[data-cd-msg]');
    var eD = $('[data-cd-d]'), eH = $('[data-cd-h]'), eM = $('[data-cd-m]'), eS = $('[data-cd-s]');
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
    var dateStr = '';
    try {
      dateStr = new Date(open).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' });
    } catch (e) { dateStr = ''; }
    function tick() {
      if (document.hidden) return;
      var now = Date.now();
      if (isNaN(open)) { if (nums) nums.hidden = true; if (msg) msg.textContent = 'Opening night, coming soon'; return; }
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (nums) nums.hidden = false;
        if (eD) eD.textContent = pad(d);
        if (eH) eH.textContent = pad(h);
        if (eM) eM.textContent = pad(m);
        if (eS) eS.textContent = pad(s);
        if (msg) msg.textContent = dateStr ? 'Opening night: ' + dateStr : 'Opening night, coming soon';
      } else if (isNaN(close) || now < close) {
        if (nums) nums.hidden = true;
        if (msg) msg.textContent = 'Now Open';
      } else {
        if (nums) nums.hidden = true;
        if (msg) msg.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

  /* ---------- entrance: the scissors cut ---------- */
  function initCut() {
    var link = $('#enter'), track = $('#track'), sc = $('#scissors'), gap = $('#gap'), stage = $('#stage');
    if (!link || !track || !sc || !gap) return;
    var SW = 60;
    var x = 0, maxX = 1, busy = false, dragging = false, moved = 0, startX = 0, startPos = 0, raf = 0;

    function measure() { maxX = Math.max(1, track.clientWidth - SW); }
    function render() {
      sc.style.transform = 'translate3d(' + x + 'px,0,0)';
      var w = track.clientWidth || 1;
      gap.style.transform = 'scaleX(' + Math.min(1, (x + 48) / w) + ')';
    }
    function go() {
      if (stage) stage.classList.add('going');
      window.setTimeout(function () { window.location.href = link.getAttribute('href'); }, reduce ? 0 : 320);
    }
    function glide(to, dur, done) {
      cancelAnimationFrame(raf);
      var from = x, t0 = performance.now();
      if (reduce) { x = to; render(); if (done) done(); return; }
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        x = from + (to - from) * e;
        render();
        if (p < 1) raf = requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    function finish() {
      if (busy) return;
      busy = true;
      measure();
      sc.classList.add('fast');
      glide(maxX, 650, go);
    }
    measure(); render();
    window.addEventListener('resize', function () { measure(); if (!busy) { x = Math.min(x, maxX); render(); } });

    sc.addEventListener('pointerdown', function (e) {
      if (busy) return;
      dragging = true; moved = 0; startX = e.clientX; startPos = x;
      measure();
      cancelAnimationFrame(raf);
      sc.classList.add('fast');
      try { sc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    sc.addEventListener('pointermove', function (e) {
      if (!dragging || busy) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      x = Math.max(0, Math.min(maxX, startPos + dx));
      render();
      if (x >= maxX * 0.92) { dragging = false; finish(); }
    });
    function release() {
      if (!dragging) return;
      dragging = false;
      if (busy) return;
      sc.classList.remove('fast');
      if (x > maxX * 0.7) finish(); else glide(0, 380);
    }
    sc.addEventListener('pointerup', release);
    sc.addEventListener('pointercancel', release);

    link.addEventListener('click', function (e) {
      e.preventDefault();
      if (moved > 6) { moved = 0; return; }
      finish();
    });
  }

  /* ---------- home: reserve + inquire wiring ---------- */
  function showState(id, text) {
    var card = id ? document.getElementById(id) : null;
    var st = card ? $('.rstate', card) : null;
    if (!st) return;
    st.textContent = text;
    st.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('.js-reserve').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-soon')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          showState(a.getAttribute('data-soon'), 'Reservations open soon. Check back, la casa is almost ready.');
        });
      }
    });
    $$('.js-inq').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        var soon = a.getAttribute('data-soon');
        if (soon) {
          a.addEventListener('click', function (e) {
            e.preventDefault();
            showState(soon, 'Email inquiries open soon. Check back shortly.');
          });
        }
      }
    });
  }

  function initFacts() {
    var list = $('#hoursList');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    var cl = $('#closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('#venueLine');
    if (v && NB.venue) v.textContent = 'Hosted at ' + NB.venue + ', ' + (NB.area || 'New York City') + '.';
    var a = $('#addrLine');
    if (a && NB.address) a.textContent = NB.address;
    var maps = $('#maps');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('#mapApple'), go = $('#mapGoogle');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('#igLink');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------- home: menu ---------- */
  function initMenu() {
    var btn = $('#menuBtn'), panel = $('#panel');
    if (!btn || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) set(false); });
  }

  /* ---------- home: flags caption ---------- */
  function initFlags() {
    var note = $('#flagNote'), sw = $$('.sw');
    if (!note || !sw.length) return;
    sw.forEach(function (b, i) {
      b.addEventListener('click', function () {
        sw.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        note.textContent = 'Nº ' + pad(i + 1) + ' / ' + b.getAttribute('data-name') + ' / cut 1, pin in place';
      });
    });
  }

  /* ---------- home: reveals and the travelling scissors ---------- */
  function initReveal() {
    var items = $$('.rv'), cuts = $$('.cutline');
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      cuts.forEach(function (c) { c.classList.add('done'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });

    function replay(c) {
      c.classList.remove('go', 'done');
      void c.offsetWidth;
      c.classList.add('go');
    }
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var c = e.target;
          io2.unobserve(c);
          c.classList.add('go');
          window.setTimeout(function () { c.classList.add('done'); }, 1350);
        }
      });
    }, { threshold: 0.6 });
    cuts.forEach(function (c) {
      io2.observe(c);
      c.addEventListener('click', function () { replay(c); window.setTimeout(function () { c.classList.add('done'); }, 1350); });
    });
  }

  function init() {
    initCountdown();
    initCut();
    initReserve();
    initFacts();
    initMenu();
    initFlags();
    initReveal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
