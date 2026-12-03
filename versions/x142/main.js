/* Noche Buena, colibri concept. A hummingbird hovers and darts between poinsettia flowers. Vanilla JS. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- scroll reveals first, so a later error can never hide content ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  try { initReveal(); } catch (e) { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
  window.__nbOk = true;

  /* ---------- the hummingbird ---------- */
  var BIRD =
    '<svg viewBox="0 0 150 90" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="hbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d98a"/><stop offset=".55" stop-color="#d49a36"/><stop offset="1" stop-color="#8a5a14"/></linearGradient>' +
    '<linearGradient id="hbt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4a58"/><stop offset="1" stop-color="#a30f1f"/></linearGradient></defs>' +
    '<g class="hw b"><path d="M58 42C50 14 26 -2 6 4C24 10 42 26 54 48Z" fill="#fff4dc" opacity=".45"/></g>' +
    '<path d="M34 50L4 66L14 69L9 82L42 63Z" fill="#7a4a10"/>' +
    '<path d="M28 48C32 32 54 26 72 31C86 35 94 42 94 48C92 60 68 68 48 64C36 62 28 58 28 48Z" fill="url(#hbg)"/>' +
    '<path d="M44 62C60 68 82 62 92 50C90 62 70 72 48 67Z" fill="#fbe9c4"/>' +
    '<circle cx="94" cy="40" r="14" fill="url(#hbg)"/>' +
    '<path d="M83 45C87 56 101 58 107 47C100 51 91 50 83 45Z" fill="url(#hbt)"/>' +
    '<circle cx="99" cy="36" r="2.4" fill="#1a0508"/><circle cx="99.8" cy="35.2" r=".8" fill="#fff"/>' +
    '<path d="M107 38L148 44L107 43Z" fill="#2a1408"/>' +
    '<g class="hw"><path d="M60 44C52 14 30 0 10 6C28 14 44 30 56 50Z" fill="#fff4dc" opacity=".72" stroke="#e8b24c" stroke-width=".8"/></g>' +
    '</svg>';

  var birdApi = null;

  function initBird() {
    if (reduce) { return; }
    if (!$$('[data-flower]').length) { return; }

    var bird = document.createElement('div');
    bird.className = 'bird';
    bird.setAttribute('aria-hidden', 'true');
    bird.innerHTML = '<div class="bird-tip"></div><div class="bird-flip"><div class="bird-tilt"><div class="bird-bob">' + BIRD + '</div></div></div>';
    document.body.appendChild(bird);
    var flip = $('.bird-flip', bird);
    var tilt = $('.bird-tilt', bird);
    var tip = $('.bird-tip', bird);

    var vw = window.innerWidth, vh = window.innerHeight;
    var bw = vw < 600 ? 80 : 104;
    var bh = bw * 0.6;
    function size() {
      vw = window.innerWidth; vh = window.innerHeight;
      bw = vw < 600 ? 80 : 104; bh = bw * 0.6;
      bird.style.setProperty('--bw', bw + 'px');
    }
    size();

    var st = { x: vw + 80, y: vh * 0.25, face: -1 };
    var cur = null, point = null, pointUntil = 0, holdUntil = 0;
    var raf = 0, timer = 0, tipTimer = 0, last = 0, lastPick = 0;
    var phrases = ['Hola!', 'Feliz Navidad', 'Dale!', 'Salud!'];

    function flowers() { return $$('[data-flower]'); }
    function inView(el) {
      var r = el.getBoundingClientRect();
      return r.width > 20 && r.bottom > 76 && r.top < vh - 70 && r.right > 10 && r.left < vw - 10;
    }
    function pick() {
      var c = flowers().filter(function (f) { return f !== cur && inView(f); });
      if (!c.length) { return null; }
      return c[Math.floor(Math.random() * c.length)];
    }
    function say(text) {
      if (!text) { return; }
      tip.textContent = text;
      bird.classList.add('talk');
      window.clearTimeout(tipTimer);
      tipTimer = window.setTimeout(function () { bird.classList.remove('talk'); }, 1700);
    }
    function visit(el, hold) {
      if (!el) { return; }
      cur = el;
      point = null;
      holdUntil = Date.now() + (hold || 0);
      window.setTimeout(function () {
        if (cur !== el) { return; }
        el.classList.remove('sip');
        void el.offsetWidth;
        el.classList.add('sip');
        say(el.getAttribute('data-name'));
        window.setTimeout(function () { el.classList.remove('sip'); }, 950);
      }, 380);
    }

    function target(now) {
      if (point && now < pointUntil) {
        var f = point.x >= st.x ? 1 : -1;
        return { x: point.x - f * bw * 0.49, y: point.y, face: f };
      }
      if (cur) {
        var r = cur.getBoundingClientRect();
        if (r.width > 0 && inView(cur)) {
          var fx = r.left + r.width / 2;
          var fy = r.top + r.height / 2;
          var rad = Math.min(r.width, r.height) / 2 * 0.8;
          var face = fx < vw / 2 ? -1 : 1;
          var y = Math.max(84, Math.min(vh - 84, fy));
          return { x: fx - face * (rad + bw * 0.49), y: y, face: face };
        }
        cur = null;
      }
      if (now - lastPick > 450) {
        lastPick = now;
        var n = pick();
        if (n) { visit(n, 0); }
      }
      return { x: st.x, y: st.y, face: st.face };
    }

    function frame(t) {
      raf = window.requestAnimationFrame(frame);
      var now = Date.now();
      var dt = Math.min((t - last) || 16, 50) / 16.67;
      last = t;
      var tg = target(now);
      var k = 1 - Math.pow(1 - 0.13, dt);
      var dx = (tg.x - st.x) * k;
      var dy = (tg.y - st.y) * k;
      st.x += dx;
      st.y += dy;
      var vx = dx / dt;
      var face = Math.abs(vx) > 2.2 ? (vx > 0 ? 1 : -1) : tg.face;
      if (face !== st.face) {
        st.face = face;
        flip.style.transform = 'scaleX(' + face + ')';
      }
      var rot = -14 + Math.min(20, Math.abs(vx) * 1.4);
      tilt.style.transform = 'rotate(' + rot.toFixed(1) + 'deg)';
      bird.style.transform = 'translate3d(' + (st.x - bw / 2).toFixed(1) + 'px,' + (st.y - bh / 2).toFixed(1) + 'px,0)';
    }

    function schedule() {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        if (document.hidden) { return; }
        var now = Date.now();
        if (now >= holdUntil && now >= pointUntil) {
          var n = pick();
          if (n) { visit(n, 0); }
        }
        schedule();
      }, 2300 + Math.random() * 1500);
    }

    function start() {
      if (!raf) { last = 0; raf = window.requestAnimationFrame(frame); }
      schedule();
    }
    function stop() {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      window.clearTimeout(timer);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
    window.addEventListener('resize', size);

    /* tap a flower: the bird comes. tap empty space: the bird follows your finger. */
    document.addEventListener('click', function (e) {
      var f = e.target && e.target.closest ? e.target.closest('[data-flower]') : null;
      if (f) { visit(f, 5000); }
    });
    document.addEventListener('focusin', function (e) {
      var f = e.target && e.target.closest ? e.target.closest('[data-flower]') : null;
      if (f) { visit(f, 4000); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('a,button,input,textarea,select,[data-flower],.dock,.top')) { return; }
      point = { x: e.clientX, y: e.clientY };
      pointUntil = Date.now() + 1800;
      say(phrases[Math.floor(Math.random() * phrases.length)]);
    }, { passive: true });

    birdApi = { visit: visit };

    start();
    window.setTimeout(function () {
      bird.classList.add('on');
      visit(pick() || flowers()[0], 0);
    }, 500);
  }

  /* ---------- countdown ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    var msg = $('[data-cd-msg]');
    var dateEl = $('[data-open-date]');
    var statuses = $$('[data-status]');
    if (!wrap && !statuses.length) { return; }
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(open);
    } catch (e) { dateText = ''; }
    if (dateEl && dateText) { dateEl.textContent = dateText + ' ET'; }

    var nd = $('[data-d]'), nh = $('[data-h]'), nm = $('[data-m]'), ns = $('[data-s]');
    var timer = null;

    function tick() {
      var now = Date.now();
      var diff = open.getTime() - now;
      var phase = diff > 0 ? 'before' : (now < close.getTime() ? 'open' : 'after');
      if (wrap) { wrap.hidden = phase !== 'before'; }
      var text = phase === 'before' ? (dateText ? 'Opening night ' + dateText : 'Opening night soon')
        : (phase === 'open' ? 'Now Open' : 'See you next Navidad');
      if (msg) {
        msg.hidden = phase === 'before';
        msg.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      statuses.forEach(function (s) { s.textContent = text; });
      if (phase === 'before') {
        var t = Math.floor(diff / 1000);
        if (nd) { nd.textContent = pad(Math.floor(t / 86400)); }
        if (nh) { nh.textContent = pad(Math.floor((t % 86400) / 3600)); }
        if (nm) { nm.textContent = pad(Math.floor((t % 3600) / 60)); }
        if (ns) { ns.textContent = pad(t % 60); }
      }
    }
    function start() { if (!timer) { tick(); timer = window.setInterval(tick, 1000); } }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
    start();
  }

  /* ---------- dock: highlight the section in view ---------- */
  function initSpy() {
    var links = $$('[data-spy]');
    if (!links.length || !('IntersectionObserver' in window)) { return; }
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('data-spy')] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        links.forEach(function (l) { l.removeAttribute('aria-current'); });
        var l = map[en.target.id];
        if (l) { l.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['hero', 'about', 'reserve', 'hours', 'location'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) { io.observe(s); }
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(a) {
    var n = a.parentNode ? $('[data-soon]', a.parentNode) : null;
    if (n) { n.hidden = false; }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
      } else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else if (a.getAttribute('data-inquire') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'hr-day'; d.textContent = h.day;
        var dots = document.createElement('span'); dots.className = 'hr-dots';
        var t = document.createElement('span'); t.className = 'hr-time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var ad = $('[data-address]'); if (ad && NB.address) { ad.textContent = NB.address; }

    var q = NB.mapsQuery;
    var mw = $('[data-maps-wrap]');
    if (mw) {
      mw.hidden = !q;
      if (q) {
        var ap = $('[data-maps="apple"]', mw), go = $('[data-maps="google"]', mw);
        if (ap) { ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); }
        if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }
      }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.hidden = false;
    }
  }

  /* ---------- splash: the bird dives into the flower, then you are in ---------- */
  function initEnter() {
    var a = $('[data-enter]');
    if (!a) { return; }
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0 || reduce) { return; }
      e.preventDefault();
      document.body.classList.add('leaving');
      if (birdApi) { birdApi.visit(a, 9999); }
      var href = a.getAttribute('href');
      window.setTimeout(function () { window.location.href = href; }, 650);
    });
  }

  function safe(fn) { try { fn(); } catch (e) { /* keep the rest of the page alive */ } }
  safe(initBird);
  safe(initCountdown);
  safe(initSpy);
  safe(initReserve);
  safe(initFacts);
  safe(initEnter);
})();
