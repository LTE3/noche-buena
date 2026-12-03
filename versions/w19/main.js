/* Noche Buena w19: strings, capo, countdown, reserve wiring. Vanilla JS, no deps. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('ready');

  var NB = window.NB || {};
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  /* ---------------- strings ---------------- */
  var svg = $('#strings');
  var capos = $$('[data-capo]');
  var S = [];
  var W = 0, H = 0, MAXA = 18;
  var NS = 'http://www.w3.org/2000/svg';
  var widths = [3.4, 2.9, 2.4, 2.0, 1.7, 1.4];

  function mk(tag, attrs) {
    var el = doc.createElementNS(NS, tag);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]); }
    return el;
  }

  function buildStrings() {
    if (!svg) return;
    for (var i = 0; i < 6; i++) {
      var wide = widths[i];
      var base = mk('path', { fill: 'none', stroke: i < 3 ? '#B07C2A' : '#C9953A', 'stroke-width': wide, 'stroke-linecap': 'round' });
      var hi = mk('path', { fill: 'none', stroke: '#FBE9B0', 'stroke-width': Math.max(.7, wide * .38), 'stroke-linecap': 'butt', opacity: '.85' });
      if (i < 3) hi.setAttribute('stroke-dasharray', '1.6 1.9');
      svg.appendChild(base);
      svg.appendChild(hi);
      S.push({ x: 0, a: 0, ph: 0, w: 2 * Math.PI * (5.5 + i * 1.1), k: 1.9 + i * .18, base: base, hi: hi });
    }
  }

  function layout() {
    W = window.innerWidth; H = window.innerHeight;
    if (svg) { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); }
    var tw = Math.min(W - 76, 824);
    var g = (W - tw) / 2;
    var s = g < 60 ? 9 : 14;
    var pad = g < 60 ? 8 : g - 2 * s - 26;
    for (var i = 0; i < S.length; i++) {
      S[i].x = i < 3 ? pad + i * s : W - pad - (5 - i) * s;
      draw(S[i]);
    }
    if (capos.length === 2) {
      var cw = 2 * s + 18;
      capos[0].style.width = cw + 'px';
      capos[0].style.left = (pad - 9) + 'px';
      capos[1].style.width = cw + 'px';
      capos[1].style.left = (W - pad - 2 * s - 9) + 'px';
    }
    capo();
  }

  function draw(s) {
    var n = 26, d = '', off = 0, u, j, y;
    for (j = 0; j <= n; j++) {
      u = j / n; y = u * H;
      if (s.a > 0.1) {
        off = s.a * (Math.sin(Math.PI * u) * Math.cos(s.ph) + 0.35 * Math.sin(2 * Math.PI * u) * Math.cos(s.ph * 2.03 + 1));
      } else { off = 0; }
      d += (j ? 'L' : 'M') + (s.x + off).toFixed(1) + ' ' + y.toFixed(1);
    }
    s.base.setAttribute('d', d);
    s.hi.setAttribute('d', d.replace(/M([\d.\-]+)/, function (m, x) { return 'M' + (parseFloat(x) + 0.5).toFixed(1); }).replace(/L([\d.\-]+)/g, function (m, x) { return 'L' + (parseFloat(x) + 0.5).toFixed(1); }));
  }

  var raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var active = false;
    for (var i = 0; i < S.length; i++) {
      var s = S[i];
      if (s.a > 0.1) {
        active = true;
        s.ph += s.w * dt;
        s.a *= Math.exp(-s.k * dt);
        draw(s);
      } else if (s.a !== 0) {
        s.a = 0; draw(s);
      }
    }
    if (active && !doc.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (!raf && !doc.hidden && S.length) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function pluck(i, amt) {
    var s = S[i]; if (!s) return;
    s.a = Math.min(MAXA, s.a + amt);
    kick();
  }
  function strum(power) {
    for (var i = 0; i < S.length; i++) {
      (function (k) { setTimeout(function () { pluck(k, power * (0.7 + Math.random() * 0.5)); }, k * 55); })(i);
    }
  }
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) kick(); });

  /* touch and pointer: crossing or pressing near a string plucks it */
  var px = null;
  doc.addEventListener('pointermove', function (e) {
    if (px !== null) {
      for (var i = 0; i < S.length; i++) {
        if ((px - S[i].x) * (e.clientX - S[i].x) < 0) pluck(i, Math.min(14, 3 + Math.abs(e.clientX - px) * 0.25));
      }
    }
    px = e.clientX;
  }, { passive: true });
  doc.addEventListener('pointerdown', function (e) {
    px = e.clientX;
    var best = -1, bd = 22;
    for (var i = 0; i < S.length; i++) {
      var dd = Math.abs(e.clientX - S[i].x);
      if (dd < bd) { bd = dd; best = i; }
    }
    if (best >= 0) pluck(best, 11);
  }, { passive: true });
  doc.addEventListener('pointerup', function () { px = null; }, { passive: true });

  /* scroll: strings buzz with speed, capo slides with progress */
  var lastY = window.pageYOffset || 0, ticking = false;
  function capo() {
    if (!capos.length) return;
    var max = Math.max(1, root.scrollHeight - H);
    var p = Math.min(1, Math.max(0, (window.pageYOffset || 0) / max));
    var y = 76 + p * Math.max(0, H - 76 - 120);
    for (var i = 0; i < capos.length; i++) capos[i].style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
  }
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0, v = Math.abs(y - lastY); lastY = y;
    if (!reduce && v > 3) {
      var a = Math.min(10, v * 0.18);
      for (var i = 0; i < S.length; i++) pluck(i, a * (0.4 + (i % 3) * 0.2));
    }
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; capo(); }); }
  }, { passive: true });
  window.addEventListener('resize', layout);

  buildStrings();
  layout();
  if (!reduce) setTimeout(function () { strum(8); }, 700);

  /* fret crossing strums */
  var frets = $$('.fret');
  if ('IntersectionObserver' in window && frets.length) {
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting && !reduce && (window.pageYOffset || 0) > 40) strum(7); });
    }, { threshold: 0 });
    frets.forEach(function (f) { fio.observe(f); });
  }

  /* ---------------- reveals ---------------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } });
    }, { threshold: 0.12 });
    rvs.forEach(function (r) { rio.observe(r); });
  } else { rvs.forEach(function (r) { r.classList.add('in'); }); }

  /* ---------------- countdown + status ---------------- */
  var opening = new Date(NB.openingDate || ''), closing = new Date(NB.closingDate || '');
  var cdWrap = $('[data-cd-wrap]'), nowEl = $('[data-now]'), openLabel = $('[data-open-label]'), statusEl = $('[data-status]');
  var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(opening);
    } catch (e) { return ''; }
  }
  function tick() {
    if (doc.hidden || isNaN(opening.getTime())) return;
    var now = Date.now(), t = opening.getTime() - now;
    var phase = t > 0 ? 'before' : (!isNaN(closing.getTime()) && now >= closing.getTime() ? 'after' : 'open');
    if (phase === 'before') {
      var secs = Math.floor(t / 1000);
      if (cd.d) cd.d.textContent = pad2(Math.floor(secs / 86400));
      if (cd.h) cd.h.textContent = pad2(Math.floor(secs % 86400 / 3600));
      if (cd.m) cd.m.textContent = pad2(Math.floor(secs % 3600 / 60));
      if (cd.s) cd.s.textContent = pad2(secs % 60);
      if (cdWrap) cdWrap.hidden = false;
      if (nowEl) nowEl.hidden = true;
      if (openLabel) openLabel.textContent = 'Opening night: ' + fmtOpen();
      if (statusEl) statusEl.innerHTML = 'Opens <strong>' + fmtOpen() + '</strong>';
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (nowEl) { nowEl.hidden = false; nowEl.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad'; }
      if (openLabel) openLabel.textContent = phase === 'open' ? 'Feliz Navidad' : 'Gracias, familia';
      if (statusEl) statusEl.innerHTML = phase === 'open' ? '<strong>Now Open</strong>, Thursday to Sunday' : 'See you next Navidad';
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------------- hours from config ---------------- */
  var hl = $('#hours-list');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var w = doc.createElement('span'); w.className = 'wire';
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(w); li.appendChild(t); hl.appendChild(li);
    });
    if (NB.closedLine) {
      var c = doc.createElement('li'); c.className = 'closed';
      var cs = doc.createElement('span'); cs.className = 'd'; cs.textContent = NB.closedLine;
      var cw = doc.createElement('span'); cw.className = 'wire';
      c.appendChild(cs); c.appendChild(cw); hl.appendChild(c);
    }
  }
  if (hl) {
    hl.addEventListener('pointerdown', function (e) {
      var li = e.target.closest ? e.target.closest('li') : null; if (!li) return;
      var w = $('.wire', li); if (!w) return;
      w.classList.remove('twang'); void w.offsetWidth; w.classList.add('twang');
      pluck(Math.floor(Math.random() * S.length), 6);
    });
  }

  /* ---------------- location ---------------- */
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

  /* ---------------- reserve + inquire buttons ---------------- */
  function msgFor(a) { return a.parentNode ? a.parentNode.querySelector('.msg') : null; }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); return; }
    if (a.getAttribute('data-reserve') === 'hero') return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = msgFor(a); if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = msgFor(a); if (m) m.hidden = false;
    });
  });

  /* ---------------- menu ---------------- */
  var btn = $('#menu-btn'), menu = $('#menu');
  function setMenu(open) {
    if (!btn || !menu) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('is-open', open);
    menu.hidden = !open;
    menu.classList.toggle('open', open);
    if (open && !reduce) strum(5);
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    doc.addEventListener('pointerdown', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setMenu(false);
    });
  }

  /* ---------------- flags: tap wobble ---------------- */
  $$('.flag').forEach(function (f) {
    f.addEventListener('pointerdown', function () {
      f.classList.remove('tap'); void f.offsetWidth; f.classList.add('tap');
    });
  });

  /* ---------------- splash enter: strum, then go ---------------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      var href = enter.getAttribute('href');
      if (!reduce) { strum(14); root.classList.add('leaving'); }
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 520);
    });
  }
})();
