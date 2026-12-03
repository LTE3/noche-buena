/* Noche Buena, w25: La fairground wheel. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.setAttribute('data-ready', '1');

  var NB = window.NB || {};
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  var FLAGS = (NB.flags && NB.flags.length) ? NB.flags : [
    { code: 'do', name: 'Dominican Republic', ext: 'webp' },
    { code: 'pr', name: 'Puerto Rico', ext: 'svg' },
    { code: 'cu', name: 'Cuba', ext: 'svg' },
    { code: 'jm', name: 'Jamaica', ext: 'svg' },
    { code: 'co', name: 'Colombia', ext: 'svg' },
    { code: 'mx', name: 'Mexico', ext: 'webp' },
    { code: 've', name: 'Venezuela', ext: 'svg' },
    { code: 'hn', name: 'Honduras', ext: 'svg' },
    { code: 'sv', name: 'El Salvador', ext: 'webp' }
  ];
  var N = FLAGS.length;

  /* =====================================================
     THE WHEEL
     ===================================================== */
  var R = 33;            // rim radius in "u" (1u = 1% of wheel width)
  var CY = 42;           // hub height in u
  var wheels = [];
  var wk = 0;
  var curAngle = 0;
  var override = '';
  var overrideUntil = 0;

  function rad(d) { return d * Math.PI / 180; }

  function baseSVG() {
    return '<svg class="wheel-base" viewBox="0 0 100 96" aria-hidden="true" focusable="false">' +
      '<ellipse cx="50" cy="92" rx="42" ry="3.4" fill="#120206" opacity=".75"/>' +
      '<g stroke-linecap="round">' +
      '<line x1="50" y1="42" x2="39" y2="91" stroke="#7A4C12" stroke-width="1.5"/>' +
      '<line x1="50" y1="42" x2="61" y2="91" stroke="#7A4C12" stroke-width="1.5"/>' +
      '<line x1="40.5" y1="66" x2="59.5" y2="66" stroke="#7A4C12" stroke-width="1"/>' +
      '<line x1="50" y1="42" x2="29" y2="91" stroke="#C98A32" stroke-width="2.2"/>' +
      '<line x1="50" y1="42" x2="71" y2="91" stroke="#C98A32" stroke-width="2.2"/>' +
      '<line x1="50" y1="42" x2="29.8" y2="91" stroke="#FFE08A" stroke-width=".5" opacity=".7" transform="translate(-.6 0)"/>' +
      '<line x1="50" y1="42" x2="70.2" y2="91" stroke="#FFE08A" stroke-width=".5" opacity=".7" transform="translate(-.6 0)"/>' +
      '<line x1="36" y1="72" x2="64" y2="72" stroke="#C98A32" stroke-width="1.3"/>' +
      '<line x1="36" y1="72" x2="64" y2="91" stroke="#A8701F" stroke-width=".8"/>' +
      '<line x1="64" y1="72" x2="36" y2="91" stroke="#A8701F" stroke-width=".8"/>' +
      '</g>' +
      '<rect x="22" y="90" width="12" height="2" rx="1" fill="#A8701F"/>' +
      '<rect x="66" y="90" width="12" height="2" rx="1" fill="#A8701F"/>' +
      '</svg>';
  }

  function discSVG(k) {
    var C = 40, i, j, a, x, y, s;
    var g = ['', '', ''];
    var spokes = '';
    for (j = 0; j < 18; j++) {
      a = rad(j * 20);
      x = C + 33 * Math.sin(a); y = C - 33 * Math.cos(a);
      spokes += '<line x1="40" y1="40" x2="' + x.toFixed(2) + '" y2="' + y.toFixed(2) + '" stroke="#C98A32" stroke-width="' + (j % 2 ? '.55' : '.9') + '"/>' +
        '<line x1="40" y1="40" x2="' + x.toFixed(2) + '" y2="' + y.toFixed(2) + '" stroke="#FFE08A" stroke-width=".18" opacity=".7"/>';
      var radii = [9, 16.5, 24, 30];
      for (i = 0; i < radii.length; i++) {
        var bx = C + radii[i] * Math.sin(a), by = C - radii[i] * Math.cos(a);
        g[i % 3] += bulb(bx, by, k);
      }
    }
    for (i = 0; i < 36; i++) {
      a = rad(i * 10);
      g[i % 3] += bulb(C + 35.3 * Math.sin(a), C - 35.3 * Math.cos(a), k);
    }
    s = '<svg class="wheel-disc-svg" viewBox="0 0 80 80" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="gg' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".4" stop-color="#E8AD48"/><stop offset=".7" stop-color="#A8701F"/><stop offset="1" stop-color="#F6CE7C"/></linearGradient>' +
      '<radialGradient id="bb' + k + '"><stop offset="0" stop-color="#FFFBEA"/><stop offset=".55" stop-color="#FFE08A"/><stop offset="1" stop-color="#E8AD48"/></radialGradient>' +
      '</defs>' +
      '<circle cx="40" cy="40" r="33" fill="none" stroke="url(#gg' + k + ')" stroke-width="1.6"/>' +
      '<circle cx="40" cy="40" r="31" fill="none" stroke="#A8701F" stroke-width=".5"/>' +
      '<circle cx="40" cy="40" r="17" fill="none" stroke="#A8701F" stroke-width=".4" opacity=".8"/>' +
      spokes +
      '<g class="ph p0">' + g[0] + '</g><g class="ph p1">' + g[1] + '</g><g class="ph p2">' + g[2] + '</g>' +
      '<circle cx="40" cy="40" r="4.6" fill="url(#gg' + k + ')"/>' +
      '<circle cx="40" cy="40" r="2.8" fill="#8E0D1F"/>' +
      '<circle cx="40" cy="40" r="1.2" fill="url(#bb' + k + ')"/>' +
      '</svg>';
    return s;
  }

  function bulb(x, y, k) {
    return '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="1.9" fill="#FFE08A" opacity=".22"/>' +
      '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r=".85" fill="url(#bb' + k + ')"/>';
  }

  function setCaption(name) {
    var cap = $('[data-boarding]');
    if (cap && cap.textContent !== name) cap.textContent = name;
  }

  function swing(b, name) {
    if (!RM) {
      b.classList.remove('swing');
      void b.offsetWidth;
      b.classList.add('swing');
    }
    override = name;
    overrideUntil = Date.now() + 2600;
    setCaption(name);
  }

  function buildWheel(el) {
    var k = ++wk;
    var base = el.getAttribute('data-base') || '';
    el.innerHTML = baseSVG() + '<div class="wheel-disc">' + discSVG(k) + '</div>';
    var disc = $('.wheel-disc', el);
    var gons = [];
    FLAGS.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gon';
      b.setAttribute('aria-label', f.name + ' gondola. Tap to give it a swing.');
      b.style.setProperty('--sd', (-(i * 0.73)).toFixed(2) + 's');
      b.innerHTML = '<span class="gon-sw"><span class="gon-hang"></span><span class="gon-roof"></span>' +
        '<span class="gon-body"><img class="gon-flag" src="' + base + f.code + '.' + f.ext + '" alt="' + f.name + '" width="36" height="24" decoding="async"></span></span>';
      b.addEventListener('click', function () { swing(b, f.name); });
      b.addEventListener('animationend', function (e) {
        if (e.animationName === 'gon-swing') b.classList.remove('swing');
      });
      el.appendChild(b);
      gons.push(b);
    });
    var w = { el: el, disc: disc, gons: gons, vis: true, idx: -1, caption: el.hasAttribute('data-caption') };
    wheels.push(w);
    place(w, curAngle);
    return w;
  }

  function place(w, a) {
    var u = w.el.clientWidth / 100;
    if (!u) return;
    w.disc.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
    var step = 360 / N, i;
    for (i = 0; i < w.gons.length; i++) {
      var th = rad(a + i * step);
      var x = 50 + R * Math.sin(th);
      var y = CY - R * Math.cos(th);
      w.gons[i].style.transform = 'translate3d(' + ((x - 5.75) * u).toFixed(1) + 'px,' + (y * u).toFixed(1) + 'px,0)';
    }
    if (w.caption && Date.now() > overrideUntil) {
      var idx = ((Math.round(-a / step) % N) + N) % N;
      if (idx !== w.idx || override) {
        w.idx = idx;
        override = '';
        setCaption(FLAGS[idx].name);
      }
    }
  }

  var tAngle = 0, smooth = 0, last = 0, raf = 0, SPEED = 3.4;

  function anyVisible() {
    for (var i = 0; i < wheels.length; i++) if (wheels[i].vis) return true;
    return false;
  }

  function tick(ts) {
    raf = 0;
    if (document.hidden || !anyVisible()) return;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    tAngle += dt * SPEED;
    var target = (window.pageYOffset || 0) * 0.22;
    smooth += (target - smooth) * Math.min(1, dt * 5);
    curAngle = tAngle + smooth;
    for (var i = 0; i < wheels.length; i++) if (wheels[i].vis) place(wheels[i], curAngle);
    raf = requestAnimationFrame(tick);
  }

  function kick() {
    if (RM || raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  $$('[data-wheel]').forEach(function (el) {
    var w = buildWheel(el);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        w.vis = es[0].isIntersecting;
        if (w.vis) kick();
      }, { rootMargin: '80px' });
      io.observe(el);
    }
  });

  window.addEventListener('resize', function () {
    for (var i = 0; i < wheels.length; i++) place(wheels[i], curAngle);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });
  kick();

  /* mini wheel in the nav turns with scroll */
  var minis = $$('[data-mini]');
  if (minis.length && !RM) {
    var pending = false;
    window.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        var r = ((window.pageYOffset || 0) * 0.35) % 360;
        minis.forEach(function (m) { m.style.transform = 'rotate(' + r.toFixed(1) + 'deg)'; });
      });
    }, { passive: true });
  }

  /* =====================================================
     COUNTDOWN + STATUS
     ===================================================== */
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(d);
    } catch (e) { return d.toDateString(); }
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function runtimeState() {
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate), now = Date.now();
    if (isNaN(open)) return { s: 'before', ms: 0, open: null };
    if (now < open) return { s: 'before', ms: open - now, open: new Date(open) };
    if (!isNaN(close) && now >= close) return { s: 'after', ms: 0, open: new Date(open) };
    return { s: 'open', ms: 0, open: new Date(open) };
  }

  var cdBox = $('[data-cd]'), cdLabel = $('[data-cd-label]'), cdDate = $('[data-cd-date]'), cdMsg = $('[data-cd-msg]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var status = $('[data-status]');

  function renderTime() {
    var st = runtimeState();
    if (cdBox) {
      if (st.s === 'before') {
        var t = Math.floor(st.ms / 1000);
        if (cdD) cdD.textContent = pad(Math.floor(t / 86400));
        if (cdH) cdH.textContent = pad(Math.floor((t % 86400) / 3600));
        if (cdM) cdM.textContent = pad(Math.floor((t % 3600) / 60));
        if (cdS) cdS.textContent = pad(t % 60);
        cdBox.hidden = false;
        if (cdLabel) cdLabel.hidden = false;
        if (cdDate) { cdDate.hidden = false; cdDate.textContent = st.open ? fmtOpen(st.open) : ''; }
        if (cdMsg) cdMsg.hidden = true;
      } else {
        cdBox.hidden = true;
        if (cdLabel) cdLabel.hidden = true;
        if (cdDate) cdDate.hidden = true;
        if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = st.s === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    if (status) {
      if (st.s === 'before') status.textContent = st.open ? 'Opening night: ' + fmtOpen(st.open) : 'Opening night coming soon';
      else status.textContent = st.s === 'open' ? 'Now Open' : 'See you next Navidad';
    }
    return st;
  }
  var stateNow = renderTime();
  if (cdBox || status) setInterval(function () { if (!document.hidden) stateNow = renderTime(); }, 1000);

  /* =====================================================
     HOURS (from NB.hours)
     ===================================================== */
  var hoursList = $('[data-hours]');
  if (hoursList && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursList.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      if (stateNow.s === 'open' && h.day === today) {
        li.className = 'is-today';
        var chip = document.createElement('span'); chip.className = 'tonight'; chip.textContent = 'TODAY';
        d.appendChild(chip);
      }
      hoursList.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* =====================================================
     LOCATION, MAPS, INSTAGRAM
     ===================================================== */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  $$('[data-venue-text]').forEach(function (e) { if (NB.venue) e.textContent = NB.venue; });
  $$('[data-address]').forEach(function (e) { if (NB.address) e.textContent = NB.address; });
  $$('[data-area]').forEach(function (e) { if (NB.area) e.textContent = NB.area; });

  var q = NB.mapsQuery;
  var mapWrap = $('[data-maps-wrap]');
  if (!q && mapWrap) mapWrap.hidden = true;
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    var kind = a.getAttribute('data-maps');
    a.href = kind === 'apple'
      ? 'https://maps.apple.com/?q=' + encodeURIComponent(q)
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram);
    a.target = '_blank';
    a.rel = 'noopener';
    a.hidden = false;
  });

  /* =====================================================
     RESERVE + INQUIRE BUTTONS
     ===================================================== */
  function showSoon(a) {
    var card = a.closest('[data-card]');
    var m = card ? $('[data-soon]', card) : null;
    if (!m) return;
    m.hidden = false;
    m.classList.remove('pop');
    void m.offsetWidth;
    m.classList.add('pop');
  }

  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (a.getAttribute('data-reserve') === 'token') {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
  });

  /* =====================================================
     MENU
     ===================================================== */
  var mBtn = $('[data-menu-btn]'), mPanel = $('[data-menu]');
  function setMenu(open) {
    if (!mBtn || !mPanel) return;
    mPanel.hidden = !open;
    mBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mBtn.classList.toggle('is-open', open);
  }
  if (mBtn && mPanel) {
    mBtn.addEventListener('click', function () { setMenu(mPanel.hidden); });
    $$('a', mPanel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* =====================================================
     SCROLL REVEALS
     ===================================================== */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rvs.forEach(function (el) { rio.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
})();
