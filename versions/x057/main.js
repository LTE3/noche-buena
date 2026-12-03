(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = document.body.classList.contains('home');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- swinging lanterns ---------- */
  var faros = $$('[data-faro]').map(function (el, i) {
    var chain = parseFloat(el.getAttribute('data-chain'));
    var w = parseFloat(el.getAttribute('data-w'));
    if (chain > 0) el.style.setProperty('--chain', chain + 'px');
    if (w > 0) el.style.setProperty('--w', w + 'px');
    return { el: el, a: 0, v: 0, always: el.hasAttribute('data-always'), phase: i * 1.7 };
  });
  var running = false, lastT = 0, clockT = 0;

  function awake() {
    for (var i = 0; i < faros.length; i++) {
      var f = faros[i];
      if (f.always || Math.abs(f.a) > 0.003 || Math.abs(f.v) > 0.02) return true;
    }
    return false;
  }
  function frame(t) {
    if (!running) return;
    var dt = Math.min(0.04, (t - lastT) / 1000);
    lastT = t; clockT += dt;
    for (var i = 0; i < faros.length; i++) {
      var f = faros[i];
      var wind = f.always ? Math.sin(clockT * 0.9 + f.phase) * 0.05 : 0;
      f.v += (-60 * (f.a - wind) - 1.5 * f.v) * dt;
      f.a = clamp(f.a + f.v * dt, -0.6, 0.6);
      if (!f.always && Math.abs(f.a) < 0.003 && Math.abs(f.v) < 0.02) { f.a = 0; f.v = 0; }
      f.el.style.transform = f.a === 0 ? '' : 'rotate(' + f.a.toFixed(4) + 'rad)';
    }
    if (awake() && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function start() {
    if (reduce || running || document.hidden || !faros.length) return;
    running = true; lastT = performance.now(); requestAnimationFrame(frame);
  }
  function kick(f, imp) { f.v += imp; start(); }
  function kickAll(imp, spread) {
    faros.forEach(function (f, i) { kick(f, (i % 2 ? -1 : 1) * imp * (1 - (spread || 0) * ((i * 37) % 10) / 10)); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  if (faros.some(function (f) { return f.always; })) start();

  var announce = $('[data-announce]');
  var FLAGMSG = ['Salud', 'Feliz Navidad', 'Que viva la fiesta', 'Dale', 'Arriba'];
  var tapCount = 0;
  faros.forEach(function (f) {
    f.el.addEventListener('click', function () {
      kick(f, (Math.random() > 0.5 ? 1 : -1) * 3.2);
      if (f.el.hasAttribute('data-flag')) {
        var on = !f.el.classList.contains('lit');
        f.el.classList.toggle('lit', on);
        if (announce) {
          tapCount++;
          var lit = $$('[data-flag].lit').length;
          announce.textContent = on
            ? f.el.getAttribute('data-name') + ' lit. ' + FLAGMSG[tapCount % FLAGMSG.length] + '!'
            : f.el.getAttribute('data-name') + ' dimmed.';
          if (lit === 9) announce.textContent = 'All nine lanterns lit. Feliz Navidad!';
        }
      }
    });
  });

  /* brush through the lanterns like a bead curtain */
  var lastX = null;
  $$('[data-hang]').forEach(function (zone) {
    zone.addEventListener('pointermove', function (e) {
      if (lastX === null) { lastX = e.clientX; return; }
      var dx = e.clientX - lastX; lastX = e.clientX;
      if (Math.abs(dx) < 1.5) return;
      faros.forEach(function (f) {
        if (!f.el.hasAttribute('data-flag')) return;
        var r = f.el.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          kick(f, clamp(dx * 0.12, -3, 3));
        }
      });
    });
    zone.addEventListener('pointerleave', function () { lastX = null; });
  });

  /* scroll breeze */
  var lastY = window.pageYOffset, pend = false;
  window.addEventListener('scroll', function () {
    if (pend || reduce) return;
    pend = true;
    requestAnimationFrame(function () {
      pend = false;
      var y = window.pageYOffset, d = y - lastY; lastY = y;
      if (Math.abs(d) > 4) kickAll(clamp(d * 0.02, -1.4, 1.4), 0.5);
    });
  }, { passive: true });

  /* ---------- countdown / status ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var cdWrap = $('[data-cd-wrap]');
  var statusEls = $$('[data-status]');
  var dateEl = $('[data-open-date]');
  function setStatus(txt) { statusEls.forEach(function (e) { e.textContent = txt; }); }
  function tick() {
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime(), now = Date.now();
    if (isNaN(open)) return;
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var vals = { d: pad(Math.floor(s / 86400)), h: pad(Math.floor(s % 86400 / 3600)), m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60) };
      $$('[data-cd]').forEach(function (e) { e.textContent = vals[e.getAttribute('data-cd')]; });
      if (cdWrap) cdWrap.hidden = false;
      setStatus(isHome ? 'Opening night is coming' : 'Soon');
      if (dateEl) {
        try {
          dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ', New York time';
        } catch (e) { dateEl.textContent = ''; }
      }
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (dateEl) dateEl.textContent = '';
      setStatus(now < close ? 'Now Open' : 'See you next Navidad');
    }
  }
  tick();
  var cdTimer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    clearInterval(cdTimer);
    if (!document.hidden) { tick(); cdTimer = setInterval(tick, 1000); }
  });

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      kickAll(3.6, 0.3);
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 420);
    });
  }

  /* ---------- facts from config ---------- */
  $$('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); } });
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (r) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = r.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = r.time;
      li.appendChild(d); li.appendChild(t); hoursEl.appendChild(li);
    });
  }
  var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var vn = $('[data-venue]'); if (vn && NB.venue) vn.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; ap.target = '_blank'; ap.rel = 'noopener'; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; gg.target = '_blank'; gg.rel = 'noopener'; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; ig.target = '_blank'; ig.rel = 'noopener'; }
  $$('[data-inquire]').forEach(function (el) {
    if (NB.email) { el.setAttribute('href', 'mailto:' + NB.email); return; }
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var n = el.parentNode.querySelector('[data-soon]');
      if (n) n.hidden = false;
    });
  });

  /* ---------- nav ---------- */
  var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    if (!btn || !menu) return;
    menu.classList.toggle('open', o);
    btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (l) { l.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !btn.contains(e.target)) setMenu(false); });
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
})();
