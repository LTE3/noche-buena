/* Noche Buena w21: El Boleto. A roll of tickets. */
(function () {
  'use strict';
  window.__nb = true;

  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n, l) { var s = String(Math.max(0, Math.floor(n))); while (s.length < l) { s = '0' + s; } return s; }

  /* ---------- number tick-up ---------- */
  function animNum(el, target, len, done) {
    if (!el) { return; }
    if (reduce) { el.textContent = pad(target, len); if (done) { done(); } return; }
    var t0 = null, dur = 900;
    el._busy = true;
    function step(ts) {
      if (t0 === null) { t0 = ts; }
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = pad(target * e, len);
      if (p < 1) { requestAnimationFrame(step); }
      else { el.textContent = pad(target, len); el._busy = false; if (done) { done(); } }
    }
    el.textContent = pad(0, len);
    requestAnimationFrame(step);
  }
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) { return; }
    animNum(el, target, parseInt(el.getAttribute('data-len'), 10) || 6);
  }

  /* ---------- countdown / status ---------- */
  var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
  var cdWrap = $('[data-cdwrap]');
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  var statusEls = $$('[data-status]');
  var introDone = !cdWrap;

  function fmt(d, short) {
    var opt = short
      ? { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' };
    try { return new Intl.DateTimeFormat('en-US', opt).format(d); } catch (e) { return d.toDateString(); }
  }
  function setNum(el, v) {
    if (!el || el._busy) { return; }
    var t = pad(v, 2);
    if (el.textContent !== t) { el.textContent = t; }
  }
  function tick() {
    var now = Date.now(), o = openAt.getTime(), c = closeAt.getTime(), state;
    if (isNaN(o)) { state = 'soon'; }
    else if (now < o) { state = 'before'; }
    else if (!isNaN(c) && now >= c) { state = 'after'; }
    else { state = 'open'; }

    statusEls.forEach(function (el) {
      var short = el.hasAttribute('data-short'), txt;
      if (state === 'before') { txt = short ? 'Opens ' + fmt(openAt, true) : 'Opening night: ' + fmt(openAt, false); }
      else if (state === 'open') { txt = 'Now Open'; }
      else if (state === 'after') { txt = 'See you next Navidad'; }
      else { txt = 'Opening night coming soon'; }
      if (el.textContent !== txt) { el.textContent = txt; }
    });
    if (cdWrap) { cdWrap.hidden = (state !== 'before' && state !== 'soon'); }
    if (state === 'before') {
      var s = Math.max(0, Math.floor((o - now) / 1000));
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(cdEls).forEach(function (k) { setNum(cdEls[k], vals[k]); });
    }
  }
  tick();
  setInterval(tick, 1000);
  if (cdWrap && !isNaN(openAt.getTime()) && Date.now() < openAt.getTime() && !reduce) {
    var s0 = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
    var v0 = { d: Math.floor(s0 / 86400), h: Math.floor(s0 % 86400 / 3600), m: Math.floor(s0 % 3600 / 60), s: s0 % 60 };
    Object.keys(cdEls).forEach(function (k) { if (cdEls[k]) { animNum(cdEls[k], v0[k], 2); } });
  }

  /* ---------- facts from config ---------- */
  var daysEl = $('[data-days]');
  if (daysEl && NB.hours && NB.hours.length) {
    daysEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'day';
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      b.appendChild(d); b.appendChild(t); daysEl.appendChild(b);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) { closedEl.textContent = NB.closedLine; }

  var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
  var ad = $('[data-address]'); if (ad && NB.address) { ad.textContent = NB.address; }
  var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
  var apple = $('[data-apple]'), google = $('[data-google]'), nomap = $('[data-nomap]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    if (apple) { apple.href = 'https://maps.apple.com/?q=' + q; apple.hidden = false; apple.target = '_blank'; apple.rel = 'noopener'; }
    if (google) { google.href = 'https://www.google.com/maps/search/?api=1&query=' + q; google.hidden = false; google.target = '_blank'; google.rel = 'noopener'; }
    if (nomap) { nomap.hidden = true; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  var pkg = $('[data-pkg]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.slice(0, 3).forEach(function (t) {
      var li = document.createElement('li'); li.textContent = t; pkg.appendChild(li);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(a) {
    var w = a.closest ? a.closest('.tkw') : null;
    var s = w ? $('.soon', w) : null;
    if (!s) { return; }
    s.textContent = s.getAttribute('data-soon') || 'Coming soon.';
    s.hidden = false;
  }
  $$('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act');
    if (act === 'reserve' || act === 'table' || act === 'package') {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
        var lab = a.getAttribute('data-label-url'); if (lab) { a.textContent = lab; }
      } else if (act !== 'reserve') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    } else if (act === 'inquire') {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
      else { a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); }); }
    }
  });

  /* ---------- nav panel ---------- */
  var burger = $('#burger'), panel = $('#panel');
  function setPanel(open) {
    if (!burger || !panel) { return; }
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setPanel(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setPanel(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setPanel(false); } });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !burger.contains(e.target)) { setPanel(false); }
    });
  }

  /* ---------- punched corner stars ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function starEl(cls) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', cls);
    s.setAttribute('viewBox', '0 0 32 32');
    s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#starhole');
    s.appendChild(u);
    return s;
  }
  $$('.tk').forEach(function (tk) { tk.appendChild(starEl('punch corner')); });

  /* ---------- reveal (unroll) ---------- */
  var rv = $$('.rv');
  function show(el) {
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
  }
  $$('[data-count]').filter(function (el) { return !el.closest('.rv'); }).forEach(countUp);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(show); }

  /* ---------- tap: punch a star, tear a stub ---------- */
  function tearTemp(el) {
    el.classList.add('torn');
    setTimeout(function () { el.classList.remove('torn'); }, 1600);
  }
  function punchAt(host, e) {
    var r = host.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (!e.detail || x < 0 || y < 0 || x > r.width || y > r.height) { x = r.width / 2; y = r.height / 2; }
    var p = starEl('punch user');
    p.style.left = x + 'px'; p.style.top = y + 'px';
    host.appendChild(p);
    var all = $$('.punch.user', host);
    if (all.length > 10 && all[0].parentNode) { all[0].parentNode.removeChild(all[0]); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) { return; }
    var day = t.closest('.day');
    if (day) { tearTemp(day); return; }
    var ft = t.closest('.ft');
    if (ft) { tearTemp(ft); var inn = $('.ft-in', ft); if (inn) { punchAt(inn, e); } return; }
    var w = t.closest('.tkw');
    if (!w) { return; }
    if (t.closest('a,button')) { return; }
    if (t.closest('.stub')) { tearTemp(w); return; }
    var tk = t.closest('.tk');
    if (tk) {
      punchAt(tk, e);
      if (w.classList.contains('res')) {
        w.classList.add('tease');
        setTimeout(function () { w.classList.remove('tease'); }, 650);
      }
    }
  });
  var enter = $('#enter');
  if (enter) {
    enter.addEventListener('click', function () {
      var w = enter.closest('.tkw'); if (w) { w.classList.add('torn'); }
    });
  }

  /* ---------- scroll: the roll turns ---------- */
  var spins = $$('.spin'), serial = $('[data-scrollserial]'), pending = false;
  function onScroll() {
    if (pending) { return; }
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      var y = window.pageYOffset || 0;
      if (!reduce) {
        var deg = (y * 0.35) % 360;
        spins.forEach(function (s) { s.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)'; });
      }
      if (serial) {
        var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var txt = 'Nº ' + pad(Math.round(Math.min(1, y / max) * 999), 3);
        if (serial.textContent !== txt) { serial.textContent = txt; }
      }
    });
  }
  if (spins.length || serial) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- pause ambient loops when hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });
})();
