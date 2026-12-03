/* Noche Buena v33: hot chocolate and churros at midnight */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function qs(s, r) { return (r || doc).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  /* ---------- date + status ---------- */
  function fmtDate(iso) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(iso));
    } catch (e) { return ''; }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function state() {
    var now = Date.now();
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return { s: 'before', left: 0 };
    if (now < o) return { s: 'before', left: o - now };
    if (!isNaN(c) && now >= c) return { s: 'after', left: 0 };
    return { s: 'open', left: 0 };
  }
  var cds = qsa('[data-cd]');
  var stat = qs('[data-status]');
  function tick() {
    var st = state();
    cds.forEach(function (cd) {
      var grid = qs('[data-cd-grid]', cd), msg = qs('[data-cd-msg]', cd), date = qs('[data-cd-date]', cd);
      if (st.s === 'before') {
        var t = Math.floor(st.left / 1000);
        var u = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        qsa('[data-u]', cd).forEach(function (el) { var v = u[el.getAttribute('data-u')]; el.textContent = pad(v); });
        if (grid) grid.hidden = false;
        if (msg) msg.hidden = true;
        if (date) { date.hidden = false; date.textContent = fmtDate(NB.openingDate); }
      } else {
        if (grid) grid.hidden = true;
        if (date) date.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = st.s === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    });
    if (stat) {
      stat.textContent = st.s === 'before' ? 'Opening night: ' + fmtDate(NB.openingDate) : (st.s === 'open' ? 'Now Open' : 'See you next Navidad');
    }
  }
  var timer = null;
  function startTick() { if (timer || (!cds.length && !stat)) return; tick(); timer = setInterval(tick, 1000); }
  function stopTick() { if (timer) { clearInterval(timer); timer = null; } }
  startTick();
  doc.addEventListener('visibilitychange', function () { doc.hidden ? stopTick() : startTick(); });

  /* ---------- stir the mug ---------- */
  qsa('[data-stir]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.classList.remove('stir');
      void b.offsetWidth;
      b.classList.add('stir');
      setTimeout(function () { b.classList.remove('stir'); }, 1400);
    });
  });

  /* ---------- reveals ---------- */
  var rvs = qsa('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { ro.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- chocolate squares that snap apart ---------- */
  var S = 88;
  function buildSnap(el) {
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return null;
    var cols = Math.ceil(w / S), rows = Math.ceil(h / S) + 1;
    var ov = doc.createElement('div');
    ov.className = 'snap';
    ov.setAttribute('aria-hidden', 'true');
    var i = 0;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++, i++) {
        var cell = doc.createElement('div');
        cell.className = 'snap-cell';
        var dx = c - (cols - 1) / 2, dy = r - (rows - 1) / 2;
        var d = Math.min(0.34, Math.hypot(dx, dy) * 0.045);
        var ty = (dy >= 0 ? 1 : -1) * (16 + (i * 7) % 22);
        var tx = dx * 7;
        var rot = (((i * 37) % 13) - 6) * 1.2;
        var st = cell.style;
        st.left = c * S + 'px'; st.top = r * S + 'px'; st.width = S + 'px'; st.height = S + 'px';
        st.setProperty('--d', d.toFixed(3) + 's');
        st.setProperty('--tx', tx.toFixed(1) + 'px');
        st.setProperty('--ty', ty + 'px');
        st.setProperty('--r', rot.toFixed(1) + 'deg');
        ov.appendChild(cell);
      }
    }
    el.appendChild(ov);
    return ov;
  }
  var tabs = qsa('[data-snap]');
  if (!reduce && 'IntersectionObserver' in window) {
    var overlays = [];
    tabs.forEach(function (t) {
      var ov = buildSnap(t);
      if (ov) overlays.push({ el: t, ov: ov });
    });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var item = overlays.filter(function (o) { return o.el === e.target; })[0];
        so.unobserve(e.target);
        if (!item) return;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { item.ov.classList.add('go'); });
        });
        setTimeout(function () { if (item.ov.parentNode) item.ov.parentNode.removeChild(item.ov); }, 1700);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    overlays.forEach(function (o) { so.observe(o.el); });
    /* failsafe: never leave content covered */
    setTimeout(function () {
      overlays.forEach(function (o) {
        var r = o.el.getBoundingClientRect();
        if (o.ov.parentNode && r.top < window.innerHeight * 0.8 && r.bottom > 0 && !o.ov.classList.contains('go')) o.ov.classList.add('go');
      });
    }, 3200);
  }

  /* ---------- hours + facts from config ---------- */
  var hl = qs('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li'); li.className = 'sq';
      var b = doc.createElement('b'); b.textContent = h.day;
      var s = doc.createElement('span'); s.textContent = h.time;
      li.appendChild(b); li.appendChild(s); hl.appendChild(li);
    });
  }
  var cl = qs('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = qs('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = qs('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = qs('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  var maps = qs('[data-maps]');
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a = qs('[data-apple]', maps), g = qs('[data-google]', maps);
      if (a) a.href = 'https://maps.apple.com/?q=' + q;
      if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  var igw = qs('[data-ig-wrap]');
  if (igw && NB.instagram) {
    var ig = qs('[data-ig]', igw);
    if (ig) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; igw.hidden = false; }
  }

  /* ---------- menu ---------- */
  var burger = qs('[data-burger]'), panel = qs('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    qsa('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- reserve: unwrap the bars ---------- */
  function bar(name) { return qs('[data-bar="' + name + '"]'); }
  function setBar(el, open, focus) {
    if (!el) return;
    var wrap = qs('[data-wrap]', el);
    el.classList.toggle('open', open);
    if (wrap) wrap.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (focus) {
      var target = open ? qs('h3', el) : wrap;
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }
    }
  }
  qsa('[data-bar]').forEach(function (el) {
    var wrap = qs('[data-wrap]', el), re = qs('[data-rewrap]', el);
    if (wrap) wrap.addEventListener('click', function () { setBar(el, true, true); });
    if (re) re.addEventListener('click', function () { setBar(el, false, true); });
  });
  function goReserve(name) {
    var sec = qs('#reserve');
    if (sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { setBar(bar(name), true, false); }, reduce ? 0 : 450);
  }
  qsa('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); goReserve('table'); });
  });
  if (location.hash === '#reserve') setTimeout(function () { setBar(bar('table'), true, false); }, 400);

  function showMsg(el) {
    var m = qs('[data-msg]', el);
    if (m) { m.hidden = false; }
  }
  qsa('[data-act]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var act = a.getAttribute('data-act');
      var card = a.closest('[data-bar]');
      if (act === 'book') {
        if (NB.reserveUrl) { a.href = NB.reserveUrl; return; }
        e.preventDefault();
        showMsg(card);
      } else if (act === 'email') {
        if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'); return; }
        e.preventDefault();
        showMsg(card);
      } else if (act === 'private') {
        e.preventDefault();
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private party inquiry'); return; }
        goReserve('large');
      }
    });
  });

  /* ---------- bonbon pop ---------- */
  qsa('.bon').forEach(function (b) {
    b.addEventListener('click', function () {
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
      setTimeout(function () { b.classList.remove('pop'); }, 600);
    });
  });
})();
