/* Noche Buena x129: prize wheel. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbReady = true;
  var doc = document;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- fortunes (flavour text, not offers) ---------- */
  var FORTUNES = [
    'The first merengue of the night is yours.',
    'A song you know every word of is on its way.',
    'One more round on the salsa floor.',
    'Good vibes and an even better playlist.',
    'A long night and an even longer party.',
    'A seat at the loudest table in the room.',
    'A toast with the whole crew.',
    'A good story to tell from the speakeasy.',
    'Nobody goes home early tonight.'
  ];

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-soon-btn')) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var box = a.closest('[data-box]');
        var note = box ? $('[data-soon]', box) : null;
        if (note) { note.hidden = false; }
      });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var box = a.closest('[data-box]');
        var note = box ? $('[data-soon]', box) : null;
        if (note) { note.hidden = false; }
      });
    }
  });
  $$('[data-maps]').forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.setAttribute('href', a.getAttribute('data-maps') === 'apple'
      ? 'https://maps.apple.com/?q=' + q
      : 'https://www.google.com/maps/search/?api=1&query=' + q);
  });
  var mapRow = $('[data-maps-row]');
  if (mapRow && !NB.mapsQuery) { mapRow.hidden = true; }
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.setAttribute('href', 'https://instagram.com/' + NB.instagram);
  });

  /* ---------- facts from config ---------- */
  function setText(sel, val) { $$(sel).forEach(function (el) { el.textContent = val; }); }
  setText('[data-venue]', NB.venue || '');
  setText('[data-address]', NB.address || '');
  setText('[data-area]', NB.area || 'New York City');

  /* ---------- hours ---------- */
  var nyDay = '';
  try {
    nyDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date());
  } catch (e) { nyDay = ''; }
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var row = doc.createElement('div');
      row.className = 'hrow';
      var d = doc.createElement('span');
      d.textContent = h.day;
      if (h.day === nyDay) {
        row.className += ' today';
        var t = doc.createElement('em');
        t.className = 'tonight';
        t.style.fontStyle = 'normal';
        t.textContent = 'Today';
        d.appendChild(t);
      }
      var tm = doc.createElement('time');
      tm.textContent = h.time;
      row.appendChild(d);
      row.appendChild(tm);
      hoursEl.appendChild(row);
    });
  }
  setText('[data-closed]', NB.closedLine || '');

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var cd = $('[data-cd]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var statusEl = $('[data-status]');
  var openFmt = '';
  try {
    openFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
    }).format(openAt) + ' ET';
  } catch (e) { openFmt = ''; }
  var lastS = '';

  function tickCountdown() {
    var now = new Date();
    var valid = !isNaN(openAt.getTime());
    var state = 'before';
    if (valid && now >= openAt) { state = (!isNaN(closeAt.getTime()) && now >= closeAt) ? 'after' : 'open'; }
    if (state === 'before') {
      var ms = valid ? openAt - now : 0;
      var s = Math.max(0, Math.floor(ms / 1000));
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (cdD) cdD.textContent = pad(d);
      if (cdH) cdH.textContent = pad(h);
      if (cdM) cdM.textContent = pad(m);
      if (cdS && lastS !== pad(s)) {
        cdS.textContent = pad(s);
        lastS = pad(s);
        if (!reduce && cdS.animate) {
          cdS.animate([{ opacity: .3, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
        }
      }
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) cdDate.textContent = openFmt;
      if (statusEl) statusEl.textContent = openFmt ? 'Opens ' + openFmt : 'Opening night coming soon';
    } else {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.hidden = true;
      if (cdDate) cdDate.hidden = true;
      var msg = $('[data-cd-msg]');
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (statusEl) statusEl.textContent = text;
    }
  }
  if (cd || statusEl) {
    tickCountdown();
    setInterval(function () { if (!doc.hidden) tickCountdown(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tickCountdown(); });
  }

  /* ---------- nav ---------- */
  var burger = $('[data-nav-toggle]');
  var panel = $('[data-nav-panel]');
  if (burger && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveal ---------- */
  var rvs = $$('.rv');
  if (rvs.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rvs.forEach(function (el) { io.observe(el); });
    } else {
      rvs.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- THE WHEEL (signature) ---------- */
  var STEP = 40, N = 9;
  function setupWheel(root) {
    var rot = $('[data-rot]', root);
    var ptr = $('[data-pointer]', root);
    var hub = $('[data-spin]', root);
    var conf = $('[data-confetti]', root);
    if (!rot) return;
    var segs = $$('.seg', rot);
    var angle = 0, spinning = false, lastStep = Math.floor((0 - 20) / STEP);
    var scope = root.closest('[data-wheel-scope]') || doc;

    function setAngle(a) { rot.style.transform = 'rotate(' + a + 'deg)'; }

    function flick() {
      if (reduce || !ptr || !ptr.animate) return;
      ptr.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-26deg)', offset: .35 }, { transform: 'rotate(0deg)' }],
        { duration: 130, easing: 'cubic-bezier(.23,1,.32,1)' });
      if (navigator.vibrate) { try { navigator.vibrate(6); } catch (e) { /* ignore */ } }
    }

    function burst() {
      if (reduce || !conf || !conf.animate) return;
      var colors = ['#F3C453', '#FFE69A', '#D1202E', '#FFF2D9', '#B1121F'];
      var d = root.offsetWidth || 300;
      for (var i = 0; i < 22; i++) {
        var p = doc.createElement('i');
        p.style.background = colors[i % colors.length];
        conf.appendChild(p);
        var ang = Math.random() * Math.PI * 2;
        var dist = d * (0.3 + Math.random() * 0.2);
        var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - d * 0.06;
        var anim = p.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 540 - 270) + 'deg)', opacity: 0 }
        ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.23,1,.32,1)' });
        anim.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(p);
      }
    }

    function land() {
      var local = (((-angle) % 360) + 360) % 360;
      var idx = Math.round(local / STEP) % N;
      segs.forEach(function (s, i) { s.classList.toggle('hit', i === idx); });
      var f = (NB.flags || [])[idx];
      var name = f ? f.name : '';
      var nameEl = $('[data-result-name]', scope);
      var lineEl = $('[data-result-line]', scope);
      var ctaEl = $('[data-result-cta]', scope);
      var box = $('[data-result]', scope);
      if (nameEl) nameEl.textContent = '¡' + name + '!';
      if (lineEl) lineEl.textContent = FORTUNES[idx] || '';
      if (ctaEl) ctaEl.hidden = false;
      if (box) {
        box.classList.remove('pop');
        void box.offsetWidth;
        box.classList.add('pop');
      }
      var splashHint = $('[data-splash-hint]', scope);
      if (splashHint) splashHint.textContent = '¡' + name + '! Now come inside.';
      burst();
    }

    function spin() {
      if (spinning) return;
      spinning = true;
      root.classList.add('is-spinning');
      segs.forEach(function (s) { s.classList.remove('hit'); });
      var k = Math.floor(Math.random() * N);
      var jit = (Math.random() - 0.5) * 20;
      var cur = ((angle % 360) + 360) % 360;
      var want = (((-(k * STEP + jit)) % 360) + 360) % 360;
      var delta = (want - cur + 360) % 360;
      var turns = reduce ? 1 : 5 + Math.floor(Math.random() * 3);
      var total = 360 * turns + delta;
      var from = angle;
      var dur = reduce ? 600 : 4600;
      var t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - t, 4);
        angle = from + total * e;
        setAngle(angle);
        var st = Math.floor((angle - 20) / STEP);
        if (st !== lastStep) { lastStep = st; flick(); }
        if (t < 1) { requestAnimationFrame(frame); }
        else {
          angle = from + total;
          setAngle(angle);
          spinning = false;
          root.classList.remove('is-spinning');
          land();
        }
      }
      requestAnimationFrame(frame);
    }

    if (hub) { hub.addEventListener('click', function (e) { e.stopPropagation(); spin(); }); }
    if (root.hasAttribute('data-tap-wheel')) { root.addEventListener('click', spin); }
  }
  $$('[data-wheel]').forEach(setupWheel);
})();
