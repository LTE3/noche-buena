/* Noche Buena, slot machine concept. Reels spin and land. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var NYC = 'America/New_York';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);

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

  /* ---------- reel engine: any strip of cells spins down and lands ---------- */
  var SYM = ['bell', 'orn', 'cane', 'poin', 'star', 'gift'];
  function symCell(k) {
    return '<div class="cell"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#s-' + k + '"/></svg></div>';
  }

  function spinReel(win, pool, render, finals, fillerCount, dur) {
    return new Promise(function (resolve) {
      var strip = win.querySelector('.strip');
      if (!strip) { resolve(); return; }
      var rows = finals.length;
      var html = '';
      var i;
      for (i = 0; i < fillerCount; i++) html += render(pool[rnd(pool.length)], false);
      for (i = 0; i < finals.length; i++) html += render(finals[i], true);
      html += render(pool[rnd(pool.length)], false); /* one extra cell so the landing bounce shows a real cell */
      strip.insertAdjacentHTML('beforeend', html);
      var total = strip.children.length;
      var shift = (total - 1 - rows) / total * 100;
      strip.style.transition = 'none';
      strip.style.transform = 'translate3d(0,0,0)';
      void strip.offsetHeight;
      win.classList.add('spinning');
      strip.style.transition = 'transform ' + dur + 'ms cubic-bezier(.2,.8,.25,1.03)';
      strip.style.transform = 'translate3d(0,-' + shift + '%,0)';
      setTimeout(function () {
        if (strip.lastChild) strip.removeChild(strip.lastChild);
        while (strip.children.length > rows) strip.removeChild(strip.firstChild);
        strip.style.transition = 'none';
        strip.style.transform = 'translate3d(0,0,0)';
        win.classList.remove('spinning');
        resolve();
      }, dur + 40);
    });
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

  function initSplash() {
    var cab = $('[data-cab]');
    var wins = $$('[data-sym-win]');
    var enter = $('[data-enter]');
    if (!cab || !wins.length) return;
    var payout = $('[data-payout]');
    var busy = false, went = false;

    function run(key, durs) {
      busy = true;
      cab.classList.remove('hit');
      if (payout) payout.textContent = 'Spinning...';
      var k = key || SYM[rnd(SYM.length)];
      return Promise.all(wins.map(function (w, i) {
        return spinReel(w, SYM, symCell, [k], 9 + i * 5, durs[i]);
      })).then(function () {
        busy = false;
        cab.classList.add('hit');
        if (payout) payout.textContent = '¡Feliz Navidad!';
      });
    }

    if (!reduce) setTimeout(function () { run('bell', [800, 1050, 1300]); }, 350);

    if (enter) {
      enter.addEventListener('click', function (e) {
        if (reduce || busy || went || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
        e.preventDefault();
        var href = enter.getAttribute('href') || 'home/';
        function go() { if (went) return; went = true; window.location.href = href; }
        run(null, [450, 620, 800]).then(function () { setTimeout(go, 250); });
        setTimeout(go, 1500);
      });
    }
  }

  /* ---------- home ---------- */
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

  function initFlags() {
    var wins = $$('[data-flag-win]');
    var holder = $('[data-reels]');
    var flags = NB.flags;
    if (wins.length !== 3 || !holder || !flags || flags.length < 9) return;
    var cab = $('[data-cab]');
    var cap = $('[data-payline]');
    var base = holder.getAttribute('data-base') || '';
    var busy = false;
    var levers = $$('[data-lever]');

    function flagCell(f, final) {
      return '<div class="cell"><img src="' + base + f.code + '.' + f.ext + '" alt="' + (final ? f.name : '') + '" width="90" height="60" decoding="async" draggable="false"></div>';
    }
    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    function columns(order) {
      return [0, 1, 2].map(function (r) { return [order[r], order[3 + r], order[6 + r]]; });
    }
    function payline(order) {
      if (cap) cap.textContent = [order[3], order[4], order[5]].map(function (f) { return f.name; }).join(' • ');
    }
    function pull() {
      levers.forEach(function (l) { l.classList.add('pulled'); });
      setTimeout(function () { levers.forEach(function (l) { l.classList.remove('pulled'); }); }, 650);
    }
    function spin(order, durs) {
      if (busy) return;
      var cols = columns(order);
      if (reduce) { payline(order); return; }
      busy = true;
      if (cab) cab.classList.remove('hit');
      Promise.all(wins.map(function (w, r) {
        return spinReel(w, flags, flagCell, cols[r], 10 + r * 5, durs[r]);
      })).then(function () {
        busy = false;
        payline(order);
        if (cab) cab.classList.add('hit');
      });
    }
    $$('[data-spin]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return;
        pull();
        spin(shuffle(flags.slice(0, 9)), [900, 1200, 1500]);
      });
    });
    if (!reduce) setTimeout(function () { spin(flags.slice(0, 9), [650, 900, 1150]); }, 450);
  }

  function initMini() {
    $$('[data-mini]').forEach(function (box) {
      var key = box.getAttribute('data-mini');
      var wins = $$('.win', box);
      var busy = false;
      function go() {
        if (busy || reduce || !wins.length) return;
        busy = true;
        Promise.all(wins.map(function (w, i) {
          return spinReel(w, SYM, symCell, [key], 8 + i * 4, 700 + i * 240);
        })).then(function () { busy = false; });
      }
      box._go = go;
      if (canHover) {
        var card = closest(box, '.opt');
        if (card) card.addEventListener('pointerenter', go);
      }
    });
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
      var d = document.createElement('span'), dots = document.createElement('span'), t = document.createElement('span');
      d.className = 'd'; dots.className = 'dots'; t.className = 't';
      dots.setAttribute('aria-hidden', 'true');
      d.textContent = h.day;
      t.textContent = h.time;
      if (h.day === today) {
        li.className = 'today';
        var em = document.createElement('em');
        em.textContent = 'Today';
        d.appendChild(em);
      }
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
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
    function show(el) {
      el.classList.add('in');
      var m = $('[data-mini]', el);
      if (m && m._go) setTimeout(m._go, 350);
    }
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
    initSplash();
    if (document.body.classList.contains('home')) {
      initNav();
      initStatus();
      initHours();
      initLocation();
      initReserve();
      initMini();
      initFlags();
      initReveal();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
