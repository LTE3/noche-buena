/* Noche Buena, roulette concept. A wheel spins, the ball drops. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var NYC = 'America/New_York';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function closest(el, sel) {
    while (el && el.nodeType === 1) {
      if (el.matches ? el.matches(sel) : el.msMatchesSelector(sel)) return el;
      el = el.parentNode;
    }
    return null;
  }

  /* ---------- dates and phases ---------- */
  var openAt = new Date(NB.openingDate);
  var closeAt = new Date(NB.closingDate);
  function phase(now) {
    if (isNaN(openAt.getTime()) || now < openAt) return 'before';
    if (!isNaN(closeAt.getTime()) && now >= closeAt) return 'after';
    return 'open';
  }
  function fmtDate(d) {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: NYC, weekday: 'long', month: 'long', day: 'numeric' }).format(d); }
    catch (e) { return ''; }
  }
  function fmtTime(d) {
    try { return new Intl.DateTimeFormat('en-US', { timeZone: NYC, hour: 'numeric', minute: '2-digit' }).format(d) + ' ET'; }
    catch (e) { return ''; }
  }

  /* ---------- the wheel ---------- */
  var IDLE = 12;          /* degrees per second when resting */
  var BR_OUT = 0.425;     /* ball radius while it runs the track */
  var BR_IN = 0.375;      /* ball radius once it sits in a pocket */
  var onResult = null;
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
  function mod360(a) { return ((a % 360) + 360) % 360; }

  function makeWheel(el) {
    var ball = $('[data-ball]', el);
    var st = { rot: rnd(360), ba: 0, br: BR_OUT, pa: 0, pocket: -1, spinning: false, t0: 0, D: 0, rot0: 0, extra: 0, ba0: 0, baEnd: 0, last: 0, raf: 0, vis: true };

    function draw() {
      el.style.setProperty('--rot', st.rot.toFixed(2) + 'deg');
      el.style.setProperty('--ba', st.ba.toFixed(2) + 'deg');
      el.style.setProperty('--br', st.br.toFixed(4));
    }
    function running() { return st.vis && !document.hidden; }

    function finish() {
      st.spinning = false;
      st.br = BR_IN;
      if (onResult && el.hasAttribute('data-home')) onResult(st.pocket);
    }

    function frame(now) {
      st.raf = 0;
      if (!running()) return;
      var dt = Math.min(now - st.last, 50) / 1000;
      st.last = now;
      if (st.spinning) {
        var t = now - st.t0;
        var k = Math.min(1, t / st.D);
        st.rot = st.rot0 + IDLE * t / 1000 + st.extra * easeOut(k);
        st.ba = st.ba0 + (st.baEnd - st.ba0) * easeOut(k);
        if (k < 0.55) {
          st.br = BR_OUT;
        } else {
          var u = (k - 0.55) / 0.45;
          st.br = BR_OUT - (BR_OUT - BR_IN) * easeOut(u) + Math.sin(u * Math.PI * 3) * 0.01 * (1 - u);
        }
        if (k >= 1) { st.rot = st.rot0 + IDLE * st.D / 1000 + st.extra; finish(); }
      } else {
        st.rot += IDLE * dt;
        if (st.pocket >= 0) st.ba = st.rot + st.pa;
      }
      draw();
      st.raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (reduce || st.raf || !running()) return;
      st.last = performance.now();
      st.raf = requestAnimationFrame(frame);
    }

    function spin(dur) {
      var p = rnd(36);
      st.pocket = p;
      st.pa = p * 10 + 5;
      if (reduce) {
        st.rot = 0; st.ba = st.pa; st.br = BR_IN;
        draw();
        if (onResult && el.hasAttribute('data-home')) onResult(p);
        return;
      }
      st.D = dur || 3200;
      st.extra = 540;
      st.rot0 = st.rot;
      st.t0 = performance.now();
      st.last = st.t0;
      var rotEnd = st.rot0 + IDLE * st.D / 1000 + st.extra;
      var target = rotEnd + st.pa;
      st.ba0 = st.ba;
      var diff = (mod360(target - st.ba0) - 360) % 360;
      st.baEnd = st.ba0 + diff - 360 * 4;
      st.br = BR_OUT;
      st.spinning = true;
      kick();
    }

    /* start with the ball running the track so the wheel never looks empty */
    st.ba = rnd(360);
    draw();

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        st.vis = es[0].isIntersecting;
        if (st.vis) kick();
      }, { threshold: 0 });
      io.observe(el);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });

    return { spin: spin, busy: function () { return st.spinning; }, kick: kick };
  }

  /* ---------- splash ---------- */
  function initCountdown() {
    var box = $('[data-cd]');
    if (!box) return;
    var row = $('[data-cd-row]', box), lab = $('[data-cd-label]', box), date = $('[data-cd-date]', box), state = $('[data-cd-state]', box);
    var nums = {};
    $$('[data-u]', box).forEach(function (n) { nums[n.getAttribute('data-u')] = n; });
    var timer = 0;

    function set(u, v) {
      var n = nums[u];
      if (!n) return;
      var t = pad2(v);
      if (n.textContent !== t) {
        n.textContent = t;
        if (u === 's' && !reduce) { n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick'); }
      }
    }
    function tick() {
      var now = new Date();
      var ph = phase(now);
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        set('d', Math.floor(s / 86400));
        set('h', Math.floor(s % 86400 / 3600));
        set('m', Math.floor(s % 3600 / 60));
        set('s', s % 60);
        if (row) row.hidden = false;
        if (state) state.hidden = true;
        if (lab) { lab.hidden = false; lab.textContent = 'Opening Night'; }
        if (date) {
          var ds = fmtDate(openAt);
          date.hidden = !ds;
          date.textContent = ds ? ds + ' at ' + fmtTime(openAt) : '';
        }
      } else {
        if (row) row.hidden = true;
        if (lab) lab.hidden = true;
        if (date) date.hidden = true;
        if (state) { state.hidden = false; state.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    function start() { tick(); if (!timer) timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  }

  function initSplashWheel() {
    var el = $('[data-wheel]');
    if (!el || document.body.classList.contains('home')) return;
    var w = makeWheel(el);
    setTimeout(function () { w.spin(3000); }, 250);
  }

  /* ---------- home ---------- */
  function initHomeWheel() {
    var el = $('[data-wheel]');
    if (!el) return;
    el.setAttribute('data-home', '1');
    var chip = $('[data-chip]'), txt = $('[data-rtxt]');
    var w = makeWheel(el);
    onResult = function (p) {
      var red = p % 2 === 0;
      var n = p + 1;
      if (chip) {
        chip.textContent = String(n);
        chip.classList.remove('red', 'black', 'pop');
        chip.classList.add(red ? 'red' : 'black');
        void chip.offsetWidth;
        if (!reduce) chip.classList.add('pop');
      }
      if (txt) txt.textContent = (red ? 'Red ' : 'Black ') + n + '. ¡Feliz Navidad!';
    };
    $$('[data-spin]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (w.busy()) return;
        if (chip) { chip.textContent = '--'; chip.classList.remove('red', 'black'); }
        if (txt) txt.textContent = 'No more bets...';
        w.spin(3600);
      });
    });
    setTimeout(function () { w.spin(2600); }, 450);
  }

  function initNav() {
    var btn = $('[data-burger]'), menu = $('[data-menu]');
    if (!btn || !menu) return;
    function set(o) {
      menu.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (closest(e.target, 'a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !btn.contains(e.target)) set(false);
    });
  }

  function initStatus() {
    var el = $('[data-status]');
    if (!el) return;
    var ph = phase(new Date());
    if (ph === 'before') {
      var ds = fmtDate(openAt);
      el.textContent = ds ? 'Opening night: ' + ds : 'Opening night coming soon';
    } else if (ph === 'open') {
      el.textContent = 'Now Open';
    } else {
      el.textContent = 'See you next Navidad';
    }
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.setAttribute('href', '#reserve');
        a.addEventListener('click', function (e) {
          var card = closest(a, '.opt-in');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { e.preventDefault(); soon.hidden = false; }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.setAttribute('href', '#reserve');
        a.addEventListener('click', function (e) {
          var card = closest(a, '.opt-in') || closest(a, '.bonus');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { e.preventDefault(); soon.hidden = false; }
        });
      }
    });
    var pkg = $('[data-pkg]');
    if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
      pkg.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        pkg.appendChild(li);
      });
    }
  }

  function initHours() {
    var list = $('[data-hours]');
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    if (!list || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: NYC, weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'), t = document.createElement('span');
      d.className = 'd'; t.className = 't';
      d.textContent = h.day;
      t.textContent = h.time;
      if (h.day === today) {
        li.className = 'today';
        var em = document.createElement('em');
        em.textContent = 'Today';
        d.appendChild(em);
      }
      li.appendChild(d); li.appendChild(t);
      list.appendChild(li);
    });
  }

  function initLocation() {
    var area = $('[data-area]'), venue = $('[data-venue]'), addr = $('[data-address]');
    if (area && NB.area) area.textContent = NB.area;
    if (venue && NB.venue) venue.textContent = NB.venue;
    if (addr && NB.address) addr.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var a = $('[data-apple]', maps), g = $('[data-google]', maps);
        if (a) a.setAttribute('href', 'https://maps.apple.com/?q=' + q);
        if (g) g.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
        maps.hidden = false;
      } else {
        maps.hidden = true;
      }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.setAttribute('href', 'https://instagram.com/' + encodeURIComponent(NB.instagram));
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    function show(el) { el.classList.add('in'); }
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    initCountdown();
    initSplashWheel();
    if (document.body.classList.contains('home')) {
      initHomeWheel();
      initNav();
      initStatus();
      initHours();
      initLocation();
      initReserve();
      initReveal();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
