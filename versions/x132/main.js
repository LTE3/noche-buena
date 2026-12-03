/* Noche Buena x132: drum major. A baton you can flick leads the page; the colour guard salutes when it spins fast. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  root.classList.add('ok');

  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- shared gradients ---------- */
  var defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="bGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".4" stop-color="#e8ad48"/><stop offset="1" stop-color="#8f5818"/></linearGradient>' +
    '<linearGradient id="bRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a62"/><stop offset="1" stop-color="#8e0d1f"/></linearGradient>' +
    '<radialGradient id="bBall" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#e8ad48"/><stop offset="1" stop-color="#8f5818"/></radialGradient>' +
    '</defs></svg>';
  if (document.body) { document.body.insertAdjacentHTML('afterbegin', defs); }

  /* ---------- baton art (200 x 200 box, rod centred on 100,100) ---------- */
  function rod() {
    var s = '<rect x="16" y="97" width="168" height="6" rx="3" fill="url(#bGold)"/>' +
      '<rect x="74" y="95" width="52" height="10" rx="2.5" fill="url(#bRed)"/>' +
      '<path d="M82 95v10M90 95v10M110 95v10M118 95v10" stroke="#f6ce7c" stroke-width="1.6"/>' +
      '<rect x="74" y="95" width="52" height="3" rx="1.5" fill="#fff" opacity=".28"/>' +
      '<circle cx="12" cy="100" r="11" fill="url(#bBall)"/><circle cx="8.5" cy="96.5" r="3" fill="#fff8e2" opacity=".85"/>' +
      '<circle cx="189" cy="100" r="7" fill="url(#bBall)"/><circle cx="187" cy="97.8" r="2" fill="#fff8e2" opacity=".85"/>';
    return s;
  }
  function batonSVG() {
    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      '<circle cx="100" cy="100" r="92" fill="none" stroke="#e8ad48" stroke-opacity=".22" stroke-width="1.4" stroke-dasharray="2 7"/>' +
      '<g class="g2" opacity=".18">' + rod() + '</g><g class="g1" opacity=".38">' + rod() + '</g><g class="g0">' + rod() + '</g></svg>';
  }
  qa('[data-twirl]').forEach(function (el) {
    el.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g>' + rod() + '</g></svg>';
  });

  /* ---------- the baton engine ---------- */
  var IDLE = 2.6, MAXW = 30;
  var batons = [];
  var lastSalute = 0;

  function salute() {
    var now = Date.now();
    if (now - lastSalute < 1200) { return; }
    lastSalute = now;
    qa('.guard').forEach(function (g) {
      g.classList.remove('wave');
      void g.offsetWidth;
      g.classList.add('wave');
    });
  }

  function apply(s) {
    var deg = s.a * 180 / Math.PI;
    var l1 = Math.max(-1.3, Math.min(1.3, s.w * 0.035)) * 180 / Math.PI;
    var l2 = Math.max(-2.2, Math.min(2.2, s.w * 0.07)) * 180 / Math.PI;
    s.g0.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' 100 100)');
    s.g1.setAttribute('transform', 'rotate(' + (deg - l1).toFixed(1) + ' 100 100)');
    s.g2.setAttribute('transform', 'rotate(' + (deg - l2).toFixed(1) + ' 100 100)');
  }

  function angleOf(el, e) {
    var r = el.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  }

  qa('[data-baton]').forEach(function (el) {
    el.innerHTML = batonSVG();
    var s = { el: el, g0: q('.g0', el), g1: q('.g1', el), g2: q('.g2', el), a: -0.5, w: reduce ? 0 : IDLE, vw: 0, drag: false, vis: true, pa: 0, pt: 0, down: 0, moved: 0 };
    if (!s.g0 || !s.g1 || !s.g2) { return; }
    batons.push(s);
    apply(s);

    el.addEventListener('pointerdown', function (e) {
      s.drag = true; s.moved = 0; s.vw = 0; s.pa = angleOf(el, e); s.pt = performance.now(); s.down = s.pt;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    el.addEventListener('pointermove', function (e) {
      if (!s.drag) { return; }
      var na = angleOf(el, e), t = performance.now();
      var d = na - s.pa;
      while (d > Math.PI) { d -= 2 * Math.PI; }
      while (d < -Math.PI) { d += 2 * Math.PI; }
      var dt = Math.max(0.008, (t - s.pt) / 1000);
      s.a += d; s.moved += Math.abs(d);
      s.vw = s.vw * 0.6 + (d / dt) * 0.4;
      s.pa = na; s.pt = t;
      apply(s);
    });
    var end = function () {
      if (!s.drag) { return; }
      s.drag = false;
      if (s.moved < 0.3 && performance.now() - s.down < 450) {
        s.w = Math.min(MAXW, Math.abs(s.w) + 12);
        salute();
      } else {
        s.w = Math.max(-MAXW, Math.min(MAXW, s.vw));
        if (Math.abs(s.w) > 10) { salute(); }
      }
      if (reduce) { s.w = 0; }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.w = Math.min(MAXW, Math.abs(s.w) + 12); salute(); }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { s.vis = es[0].isIntersecting; }, { threshold: 0 }).observe(el);
    }
  });

  var raf = 0, last = 0;
  function frame(t) {
    raf = window.requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    for (var i = 0; i < batons.length; i++) {
      var s = batons[i];
      if (!s.vis || s.drag) { continue; }
      s.a += s.w * dt;
      s.w += (IDLE - s.w) * (1 - Math.exp(-dt * 0.9));
      if (Math.abs(s.w) > 11) { salute(); }
      apply(s);
    }
  }
  function startLoop() { if (!raf && batons.length && !reduce) { last = performance.now(); raf = window.requestAnimationFrame(frame); } }
  function stopLoop() { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } }
  startLoop();
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
    if (document.hidden) { stopLoop(); } else { startLoop(); }
  });

  /* scrolling gives the baton a push: the page is following the drum major */
  var lastY = window.pageYOffset || 0;
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0, dy = Math.abs(y - lastY);
    lastY = y;
    if (reduce || !dy) { return; }
    batons.forEach(function (s) {
      if (s.drag) { return; }
      s.w = Math.max(-MAXW, Math.min(MAXW, s.w + (s.w < 0 ? -1 : 1) * Math.min(dy, 80) * 0.06));
    });
  }, { passive: true });

  /* ---------- formations (reserve diagrams) ---------- */
  function formation(kind) {
    var pts = [], lead = [100, 24], i, j;
    if (kind === 'solo') {
      for (j = 0; j < 2; j++) { for (i = 0; i < 3; i++) { pts.push([82 + i * 18, 62 + j * 18]); } }
      lead = [100, 34];
    } else if (kind === 'section') {
      for (i = 0; i < 12; i++) { pts.push([100 + Math.cos(i * Math.PI / 6) * 36, 62 + Math.sin(i * Math.PI / 6) * 36 * 0.8]); }
      lead = [100, 62];
    } else {
      for (j = 0; j < 5; j++) { for (i = 0; i < 11; i++) { pts.push([25 + i * 15, 42 + j * 14]); } }
      lead = [100, 20];
    }
    var s = '<svg viewBox="0 0 200 110" aria-hidden="true" focusable="false"><rect width="200" height="110" fill="#1e0308"/>' +
      '<path d="M25 0V110M50 0V110M75 0V110M100 0V110M125 0V110M150 0V110M175 0V110" stroke="#e8ad48" stroke-opacity=".28" stroke-width="1"/>' +
      '<path d="M0 36H200M0 74H200" stroke="#e8ad48" stroke-opacity=".12" stroke-width="1" stroke-dasharray="1 5"/>';
    pts.forEach(function (p, n) {
      var dx = ((n * 37) % 61 - 30) * 1.6, dy = ((n * 53) % 41 - 20) * 1.6;
      s += '<circle class="dot" style="--dx:' + dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--n:' + Math.min(n, 30) + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.4" fill="#f7e8cf" stroke="#e8ad48" stroke-width="1.4"/>';
    });
    s += '<circle class="lring" cx="' + lead[0] + '" cy="' + lead[1] + '" r="7" fill="none" stroke="#e8ad48" stroke-width="1.5"/>' +
      '<circle class="dot lead" style="--dx:0px;--dy:-26px;--n:0" cx="' + lead[0] + '" cy="' + lead[1] + '" r="6.5" fill="#d41f3c" stroke="#f6ce7c" stroke-width="2"/></svg>';
    return s;
  }
  qa('[data-formation]').forEach(function (el) { el.innerHTML = formation(el.getAttribute('data-formation')); });

  /* ---------- dates and countdown ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  function phase() {
    var now = Date.now();
    if (isNaN(openAt.getTime()) || now < openAt.getTime()) { return 'before'; }
    if (!isNaN(closeAt.getTime()) && now >= closeAt.getTime()) { return 'after'; }
    return 'open';
  }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt) +
        ' • ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt) + ' ET';
    } catch (e) { return ''; }
  }
  function pad(v) { return v < 10 ? '0' + v : '' + v; }

  var cdGrid = q('[data-cd-grid]');
  var cdLabel = q('[data-cd-label]'), cdDate = q('[data-cd-date]'), cdMsg = q('[data-cd-msg]');
  function tick() {
    var ph = phase();
    if (cdGrid) {
      if (ph === 'before') {
        var s = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
        var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        Object.keys(parts).forEach(function (k) {
          var c = q('[data-cd="' + k + '"]');
          if (c) { c.textContent = k === 'd' ? String(parts[k]) : pad(parts[k]); }
        });
        cdGrid.hidden = false;
        if (cdLabel) { cdLabel.textContent = 'Opening Night'; }
        if (cdDate) { cdDate.textContent = openLabel(); cdDate.hidden = !cdDate.textContent; }
        if (cdMsg) { cdMsg.hidden = true; }
      } else {
        cdGrid.hidden = true;
        if (cdLabel) { cdLabel.textContent = ph === 'open' ? 'La casa is' : 'Gracias'; }
        if (cdDate) { cdDate.hidden = true; }
        if (cdMsg) { cdMsg.hidden = false; cdMsg.textContent = ph === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    var st = q('[data-status]');
    if (st) {
      var shortD = '';
      try { shortD = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' }).format(openAt); } catch (e) { shortD = ''; }
      st.textContent = ph === 'before' ? 'Opening night' + (shortD ? ' • ' + shortD : '') : (ph === 'open' ? 'Now Open • Feliz Navidad' : 'See you next Navidad');
    }
  }
  tick();
  if (cdGrid) { setInterval(function () { if (!document.hidden) { tick(); } }, 1000); }

  /* ---------- hours, venue, reserve ---------- */
  var hoursUl = q('[data-hours]');
  if (hoursUl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { today = ''; }
    hoursUl.innerHTML = NB.hours.map(function (r) {
      var isToday = r.day === today;
      return '<li' + (isToday ? ' class="today"' : '') + '><span class="d"><abbr title="' + r.day + '">' + r.day.slice(0, 3) + '</abbr></span><span class="t">' + r.time + '</span>' + (isToday ? '<span class="tn">Today</span>' : '') + '</li>';
    }).join('');
  }
  var closed = q('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  var ven = q('[data-venue]'); if (ven && NB.venue) { ven.textContent = NB.venue; }
  var area = q('[data-area]'); if (area && NB.area) { area.textContent = NB.area; }
  var addr = q('[data-address]'); if (addr && NB.address) { addr.textContent = NB.address; }

  var mapsWrap = q('[data-maps]');
  if (mapsWrap) {
    if (NB.mapsQuery) {
      var enc = encodeURIComponent(NB.mapsQuery);
      var a1 = q('[data-apple]', mapsWrap), a2 = q('[data-google]', mapsWrap);
      if (a1) { a1.href = 'https://maps.apple.com/?q=' + enc; }
      if (a2) { a2.href = 'https://www.google.com/maps/search/?api=1&query=' + enc; }
      mapsWrap.hidden = false;
    } else { mapsWrap.hidden = true; }
  }

  function showSoon(btn, msg) {
    var box = btn.closest ? btn.closest('.sheet') : null;
    var note = box ? q('.soon', box) : null;
    if (!note) { return; }
    note.textContent = msg;
    note.hidden = false;
  }
  qa('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); } });
  qa('[data-act="reserve"]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Reservations open soon. Check back shortly.'); }); }
  });
  qa('[data-act="inquire"]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
    else { a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a, 'Inquiries open soon. Check back shortly.'); }); }
  });
  var pk = q('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }
  var ig = q('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }

  /* ---------- reveal ---------- */
  var targets = qa('.rv, .form');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- baton rail: the bead is the baton tip pointing at where you are ---------- */
  var rail = q('.rail-in');
  var links = qa('.rail-in a[data-stop]');
  var bead = q('.bead'), lit = q('.lit');
  if (rail && links.length && bead) {
    var secs = links.map(function (a) { return q(a.getAttribute('href')); });
    var tops = [], centers = [], busy = false, cur = -1;
    var measure = function () {
      var sy = window.pageYOffset || 0;
      tops = secs.map(function (s) { return s ? s.getBoundingClientRect().top + sy : 0; });
      centers = links.map(function (a) { return a.offsetLeft + a.offsetWidth / 2; });
      if (cur >= 0) { bead.style.transform = 'translateX(' + (centers[cur] - 11).toFixed(1) + 'px)'; }
    };
    var update = function () {
      busy = false;
      var sy = window.pageYOffset || 0, n = links.length, idx = 0;
      var y = sy + window.innerHeight * 0.35;
      var docH = Math.max(document.body.scrollHeight, root.scrollHeight);
      for (var i = 0; i < n; i++) { if (y >= tops[i]) { idx = i; } }
      if (sy + window.innerHeight >= docH - 6) { idx = n - 1; }
      if (idx !== cur) {
        cur = idx;
        bead.style.transform = 'translateX(' + (centers[idx] - 11).toFixed(1) + 'px)';
        links.forEach(function (a, k) { a.classList.toggle('on', k === idx); if (k === idx) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); } });
      }
      if (lit) {
        var span = Math.max(1, docH - window.innerHeight);
        lit.style.transform = 'scaleX(' + Math.max(0, Math.min(1, sy / span)).toFixed(3) + ')';
      }
    };
    var req = function () { if (!busy) { busy = true; window.requestAnimationFrame(update); } };
    measure(); update();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { measure(); req(); });
    window.addEventListener('load', function () { measure(); req(); });
    setTimeout(function () { measure(); req(); }, 1200);
  }
})();
