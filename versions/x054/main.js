/* Noche Buena x054: street cart. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  /* ---- countdown ---- */
  var wraps = $$('[data-cd-wrap]');
  if (wraps.length && NB.openingDate) {
    var opens = new Date(NB.openingDate).getTime();
    var closes = new Date(NB.closingDate || NB.openingDate).getTime();
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(opens));
    } catch (e) { dateText = ''; }
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var setCd = function (k, v) { $$('[data-cd="' + k + '"]').forEach(function (el) { el.textContent = v; }); };
    var tick = function () {
      var now = Date.now(), state, msg;
      if (now < opens) {
        state = 'before';
        var t = Math.floor((opens - now) / 1000);
        setCd('d', String(Math.floor(t / 86400)));
        setCd('h', pad(Math.floor(t % 86400 / 3600)));
        setCd('m', pad(Math.floor(t % 3600 / 60)));
        setCd('s', pad(t % 60));
        msg = 'Opening night' + (dateText ? ': ' + dateText : '');
      } else if (now < closes) {
        state = 'open'; msg = 'Now Open';
      } else {
        state = 'closed'; msg = 'See you next Navidad';
      }
      wraps.forEach(function (w) {
        w.setAttribute('data-state', state);
        var m = $('[data-cd-msg]', w);
        if (m) m.textContent = msg;
      });
    };
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- reserve buttons ---- */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  if (!url) {
    $$('[data-needs-url]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode && $('[data-soon]', a.parentNode);
        if (s) s.hidden = false;
      });
    });
  }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: party inquiry'));
  });

  /* ---- facts from config ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && Array.isArray(NB.hours) && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var pk = $('[data-package-list]');
  if (pk && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
  var v = $('[data-venue]'), ad = $('[data-address]'), ar = $('[data-area]');
  if (v && NB.venue) v.textContent = NB.venue;
  if (ad && NB.address) ad.textContent = NB.address;
  if (ar && NB.area) ar.textContent = NB.area;
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---- menu ---- */
  var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
  if (btn && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- scroll reveals ---- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- signature: ring the bells ---- */
  var bellBox = $('[data-bells]');
  if (bellBox) {
    var items = $$('.bell', bellBox);
    var swings = items.map(function (li) { return { el: $('.sw', li), li: li, a: 0, v: 0, last: 0 }; });
    var NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 783.99, 659.25, 587.33];
    var ctx = null, soundOn = true, raf = 0, prev = 0;
    var AC = window.AudioContext || window.webkitAudioContext;
    var soundBtn = $('[data-sound]');
    if (!AC && soundBtn) soundBtn.hidden = true;

    var chime = function (i, power) {
      if (!soundOn || !AC) return;
      try {
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        var t0 = ctx.currentTime, f = NOTES[i % NOTES.length];
        var vol = Math.min(0.07, 0.025 + power * 0.004);
        [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) {
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f * p[0];
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(vol * p[1], t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8 / p[0] + 0.3);
          o.connect(g); g.connect(ctx.destination);
          o.start(t0); o.stop(t0 + 2.2);
        });
      } catch (e) { /* audio unavailable */ }
    };

    var loop = function (now) {
      var dt = Math.min(3, (now - prev) / 16.7 || 1);
      prev = now;
      var moving = false;
      swings.forEach(function (s) {
        if (s.a === 0 && s.v === 0) return;
        s.v += -0.05 * s.a * dt;
        s.v *= Math.pow(0.987, dt);
        s.a += s.v * dt;
        if (Math.abs(s.a) < 0.06 && Math.abs(s.v) < 0.06) { s.a = 0; s.v = 0; }
        else moving = true;
        s.el.style.transform = s.a === 0 ? '' : 'rotate(' + s.a.toFixed(2) + 'deg)';
      });
      raf = moving && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    var ring = function (i, power, silent) {
      var s = swings[i];
      if (!s) return;
      var p = Math.min(Math.max(power || 4, 2), 9);
      if (!reduce) {
        s.v += (s.v >= 0 ? -1 : 1) * p;
        if (!raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
      } else {
        s.li.classList.add('rung');
        setTimeout(function () { s.li.classList.remove('rung'); }, 350);
      }
      if (!silent) chime(i, p);
    };
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    });

    var indexAt = function (x, y) {
      var n = document.elementFromPoint(x, y);
      var li = n && n.closest ? n.closest('.bell') : null;
      return li ? items.indexOf(li) : -1;
    };
    var lastIdx = -1, lastX = 0, lastT = 0;
    var sweep = function (e) {
      var idx = indexAt(e.clientX, e.clientY);
      var now = performance.now();
      if (idx < 0) { lastIdx = -1; return; }
      if (idx !== lastIdx) {
        var speed = Math.abs(e.clientX - lastX) / Math.max(now - lastT, 8);
        ring(idx, 3 + speed * 3);
        lastIdx = idx;
      }
      lastX = e.clientX; lastT = now;
    };
    bellBox.addEventListener('pointerdown', function (e) {
      lastX = e.clientX; lastT = performance.now();
      var idx = indexAt(e.clientX, e.clientY);
      if (idx >= 0) { ring(idx, 6); lastIdx = idx; }
    });
    bellBox.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) sweep(e);
    });
    bellBox.addEventListener('pointerleave', function () { lastIdx = -1; });
    bellBox.addEventListener('click', function (e) {
      if (e.detail !== 0) return;               /* keyboard activation only; pointers rang on down */
      var li = e.target.closest ? e.target.closest('.bell') : null;
      if (li) ring(items.indexOf(li), 6);
    });

    var allBtn = $('[data-ring-all]');
    var ringAll = function (silent) {
      swings.forEach(function (s, i) { setTimeout(function () { ring(i, 5, silent); }, reduce ? 0 : i * 90); });
    };
    if (allBtn) allBtn.addEventListener('click', function () { ringAll(false); });
    if (soundBtn) soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
    });
    /* welcome sway, silent: the bells are alive before anyone touches them */
    setTimeout(function () { ringAll(true); }, 900);
  }

  /* failsafe: if reveals never fire, show everything */
  setTimeout(function () {
    if (rvs.some(function (r) { return !r.classList.contains('in') && r.getBoundingClientRect().top < window.innerHeight; })) {
      root.classList.add('show-all');
    }
  }, 3000);
})();
