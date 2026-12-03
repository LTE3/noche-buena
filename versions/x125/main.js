/* Noche Buena, film strip concept. Shared by the entrance and the home page. */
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
      var d = Math.floor(s / 86400);
      var h = Math.floor((s % 86400) / 3600);
      var m = Math.floor((s % 3600) / 60);
      var sec = s % 60;
      setAll('[data-d]', pad(d));
      setAll('[data-h]', pad(h));
      setAll('[data-m]', pad(m));
      setAll('[data-s]', pad(sec));
    }
  }
  tick();
  var cdTimer = setInterval(tick, 1000);
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { clearInterval(cdTimer); cdTimer = null; }
    else if (!cdTimer) { tick(); cdTimer = setInterval(tick, 1000); }
  });

  /* ---------- enter button: the projector gate flash ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || reduce) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      doc.body.classList.add('go');
      setTimeout(function () { window.location.href = href; }, 380);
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

  /* ---------- location + hours text from config ---------- */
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
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 't'; t.textContent = clean(h.time);
      if (h.day === today) {
        li.className = 'today';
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

  /* ---------- scroll reveals (frames flash like a projector gate) ---------- */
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

  /* ---------- film winds with the scroll + timecode ---------- */
  var winds = $$('[data-wind]');
  var tc = $('[data-tc]');
  if (winds.length || tc) {
    var queued = false;
    var lastTc = '';
    var update = function () {
      queued = false;
      var y = window.pageYOffset || 0;
      if (!reduce) {
        var off = -((y * 1.3) % 36);
        winds.forEach(function (el) { el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)'; });
      }
      if (tc) {
        var max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
        var secs = Math.round(Math.min(1, y / max) * 5400);
        var txt = Math.floor(secs / 3600) + ':' + pad(Math.floor((secs % 3600) / 60)) + ':' + pad(secs % 60);
        if (txt !== lastTc) { lastTc = txt; tc.textContent = txt; }
      }
    };
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- signature: the flags run through the projector ---------- */
  var cells = $$('.cell');
  var sign = $('[data-showing]');
  if (cells.length) {
    var cur = 0;
    var hold = 0;
    var swapTimer = null;
    var show = function (i) {
      cur = i;
      cells.forEach(function (c, k) {
        var on = k === i;
        c.classList.toggle('on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (sign) {
        sign.classList.add('swap');
        clearTimeout(swapTimer);
        swapTimer = setTimeout(function () {
          sign.textContent = cells[i].getAttribute('data-name') || '';
          sign.classList.remove('swap');
        }, 130);
      }
    };
    cells.forEach(function (c, k) {
      c.addEventListener('click', function () { hold = Date.now() + 9000; show(k); });
    });
    setInterval(function () {
      if (doc.hidden || reduce || Date.now() < hold) return;
      show((cur + 1) % cells.length);
    }, 2600);
  }
})();
