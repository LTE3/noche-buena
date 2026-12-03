/* Noche Buena, drive-in concept. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setAll(sel, txt) { $$(sel).forEach(function (el) { el.textContent = txt; }); }
  function clean(s) { return String(s || '').replace(/\s*[–—]\s*/g, ' to '); }

  /* ---------- countdown / open state ---------- */
  var openAt = new Date(NB.openingDate).getTime();
  var closeAt = new Date(NB.closingDate).getTime();
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openAt));
    } catch (e) { return ''; }
  }
  var cdBox = $('[data-countdown]');
  var lastState = '';
  function tick() {
    var now = Date.now();
    var state = (isNaN(openAt) || now < openAt) ? 'pre' : (!isNaN(closeAt) && now >= closeAt ? 'closed' : 'open');
    if (state !== lastState) {
      lastState = state;
      doc.body.classList.remove('state-pre', 'state-open', 'state-closed');
      doc.body.classList.add('state-' + state);
      if (cdBox) cdBox.hidden = state !== 'pre';
      var line = state === 'pre' ? ('Opening night: ' + openLabel()) : (state === 'open' ? 'Now Open' : 'See you next Navidad');
      setAll('[data-open-line]', line);
    }
    if (state === 'pre' && cdBox) {
      var s = Math.max(0, Math.floor((openAt - now) / 1000));
      setAll('[data-d]', pad(Math.floor(s / 86400)));
      setAll('[data-h]', pad(Math.floor((s % 86400) / 3600)));
      setAll('[data-m]', pad(Math.floor((s % 3600) / 60)));
      setAll('[data-s]', pad(s % 60));
    }
  }
  tick();
  var cdTimer = setInterval(tick, 1000);
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { clearInterval(cdTimer); cdTimer = null; }
    else if (!cdTimer) { tick(); cdTimer = setInterval(tick, 1000); }
  });

  /* ---------- enter button: headlights sweep the screen ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      doc.body.classList.add('go');
      setTimeout(function () { window.location.href = href; }, 430);
    });
  }

  /* ---------- reserve wiring ---------- */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    if (url) { a.setAttribute('href', url); return; }
    a.setAttribute('href', '#reserve');
    if (kind === 'ticket') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = a.parentNode ? $('[data-soon]', a.parentNode) : null;
        if (note) note.hidden = false;
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private event inquiry'));
    else a.setAttribute('href', '#reserve');
  });
  $$('[data-ig]').forEach(function (a) {
    if (NB.instagram) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; a.setAttribute('rel', 'noopener'); }
    else a.hidden = true;
  });

  /* ---------- location + hours from config ---------- */
  if (NB.venue) setAll('[data-venue]', NB.venue);
  if (NB.address) setAll('[data-address]', NB.address);
  if (NB.area) setAll('[data-area]', NB.area);
  var mapBox = $('[data-mapbtns]');
  if (mapBox && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    $$('[data-maps]', mapBox).forEach(function (a) {
      a.href = a.getAttribute('data-maps') === 'apple' ? 'https://maps.apple.com/?q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q;
    });
    mapBox.hidden = false;
  }
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.className = 'slat';
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 't'; t.textContent = clean(h.time);
      if (h.day === today) {
        li.className = 'slat today';
        var em = doc.createElement('em'); em.textContent = 'Today'; d.appendChild(em);
      }
      li.appendChild(d); li.appendChild(t);
      hoursEl.appendChild(li);
    });
  }
  if (NB.closedLine) setAll('[data-closed]', clean(NB.closedLine));

  /* ---------- nav menu ---------- */
  var mBtn = $('[data-menu-btn]');
  var mPanel = $('[data-menu]');
  if (mBtn && mPanel) {
    var setMenu = function (open) {
      mPanel.classList.toggle('open', open);
      mBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    mBtn.addEventListener('click', function () { setMenu(!mPanel.classList.contains('open')); });
    mPanel.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (mPanel.classList.contains('open') && !mPanel.contains(e.target) && !mBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- signature: tune the radio, the screen finds the country ---------- */
  var range = $('[data-dial]');
  var cars = $$('[data-car]');
  var screenEl = $('[data-screen]');
  var fImg = $('[data-feature-img]');
  if (range && cars.length && screenEl && fImg) {
    var fName = $('[data-feature-name]');
    var fFreq = $('[data-freq]');
    var names = cars.map(function (c) { return c.getAttribute('data-name') || ''; });
    var srcs = cars.map(function (c) { var im = $('img', c); return im ? im.getAttribute('src') : ''; });
    var last = -1;
    var raf = 0;
    var hold = 0;
    var apply = function (v) {
      var i = Math.max(0, Math.min(cars.length - 1, Math.round(v / 100)));
      var dist = Math.abs(v - i * 100);
      var st = Math.min(1, Math.max(0, (dist - 6) / 34));
      screenEl.style.setProperty('--st', st.toFixed(2));
      var freq = (88.1 + (v / 800) * 19.8).toFixed(1) + ' FM';
      if (fFreq) fFreq.textContent = freq;
      if (i !== last) {
        last = i;
        if (srcs[i]) fImg.setAttribute('src', srcs[i]);
        fImg.setAttribute('alt', names[i]);
        cars.forEach(function (c, k) { c.classList.toggle('lit', k === i); });
      }
      if (fName) fName.textContent = st > 0.55 ? 'Searching...' : names[i];
      range.setAttribute('aria-valuetext', freq + ', ' + names[i]);
    };
    var tweenTo = function (target) {
      cancelAnimationFrame(raf);
      var from = +range.value;
      if (from === target) { apply(target); return; }
      var t0 = performance.now();
      var dur = reduce ? 0 : 340;
      var step = function (t) {
        var p = dur ? Math.min(1, (t - t0) / dur) : 1;
        var e = 1 - Math.pow(1 - p, 3);
        range.value = String(Math.round(from + (target - from) * e));
        apply(+range.value);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    range.addEventListener('input', function () {
      cancelAnimationFrame(raf);
      hold = Date.now() + 9000;
      apply(+range.value);
    });
    range.addEventListener('change', function () {
      tweenTo(Math.round(+range.value / 100) * 100);
    });
    range.addEventListener('keydown', function (e) {
      var k = e.key;
      var cur = Math.round(+range.value / 100);
      var nxt = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') nxt = Math.min(cars.length - 1, cur + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') nxt = Math.max(0, cur - 1);
      if (nxt !== null) { e.preventDefault(); hold = Date.now() + 9000; tweenTo(nxt * 100); }
    });
    cars.forEach(function (c, k) {
      c.addEventListener('click', function () { hold = Date.now() + 9000; tweenTo(k * 100); });
    });
    apply(+range.value);
    setInterval(function () {
      if (doc.hidden || reduce || Date.now() < hold) return;
      var nxt = (Math.round(+range.value / 100) + 1) % cars.length;
      tweenTo(nxt * 100);
    }, 4200);
  }
})();
