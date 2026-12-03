/* Noche Buena v29: Serpentinas. Ribbons that unroll, tap confetti, party horns, countdown, nav. */
(function () {
  'use strict';
  var D = document, W = window, NB = W.NB || {};
  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  var reduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var C = { pink: '#FF6FB2', yellow: '#FFCE2E', turq: '#19D3C5', orange: '#FF8A2B', purple: '#7A3FE0', lilac: '#B596FF', cream: '#FFF4E6' };
  var uid = 0;

  /* ---------- art ---------- */
  function hornSVG(bc, tc) {
    var id = 'h' + (uid++);
    var cone = 'M10 22L80 43V57L10 78Z';
    var td = 'M89 50C112 50 116 28 138 30C160 32 162 64 144 68C128 71 122 52 136 51C146 50 148 60 140 61';
    return '<svg class="horn-svg" viewBox="0 0 170 100" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + id + '"><path d="' + cone + '"/></clipPath>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2A0610" stop-opacity=".35"/></linearGradient></defs>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="tg" pathLength="1" d="' + td + '" stroke="' + tc + '" stroke-width="10"/>' +
      '<path class="tg" pathLength="1" d="' + td + '" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" transform="translate(0 -2)"/></g>' +
      '<path d="' + cone + '" fill="' + bc + '"/>' +
      '<g clip-path="url(#' + id + ')">' +
      '<path d="M-2 0L8 0L24 100L14 100Z" fill="#FFF4E6" opacity=".9"/>' +
      '<path d="M26 0L38 0L54 100L42 100Z" fill="#FFF4E6" opacity=".9"/>' +
      '<path d="M54 0L66 0L82 100L70 100Z" fill="#FFF4E6" opacity=".9"/>' +
      '<rect width="90" height="100" fill="url(#' + id + 'g)"/></g>' +
      '<rect x="80" y="44" width="10" height="12" rx="3" fill="#FFCE2E"/>' +
      '<ellipse cx="10" cy="50" rx="8" ry="28" fill="' + bc + '" stroke="#FFF4E6" stroke-width="2.5"/>' +
      '<ellipse cx="9" cy="50" rx="4.5" ry="21" fill="#4F0615"/></svg>';
  }
  function hatSVG(c) {
    var id = 't' + (uid++), cone = 'M40 14L72 90Q40 100 8 90Z';
    var band = c === C.yellow ? '#FFF4E6' : '#FFCE2E';
    return '<svg class="hat-svg" viewBox="0 0 80 104" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + id + '"><path d="' + cone + '"/></clipPath>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2A0610" stop-opacity=".35"/></linearGradient></defs>' +
      '<path d="' + cone + '" fill="' + c + '"/>' +
      '<g clip-path="url(#' + id + ')">' +
      '<path d="M0 66L80 44L80 54L0 76Z" fill="#FFF4E6" opacity=".92"/>' +
      '<path d="M0 36L80 14L80 22L0 44Z" fill="#FFF4E6" opacity=".92"/>' +
      '<circle cx="34" cy="56" r="3" fill="#2A0610" opacity=".5"/><circle cx="50" cy="76" r="3" fill="#2A0610" opacity=".5"/><circle cx="26" cy="80" r="3" fill="#2A0610" opacity=".5"/><circle cx="46" cy="38" r="2.6" fill="#2A0610" opacity=".5"/>' +
      '<rect width="80" height="104" fill="url(#' + id + 'g)"/></g>' +
      '<path d="M8 90Q40 100 72 90L71 83Q40 93 9 83Z" fill="' + band + '"/>' +
      '<circle cx="40" cy="13" r="9" fill="#FFF4E6"/><circle cx="34" cy="9" r="4" fill="#FFF4E6" stroke="#E9CFAE"/><circle cx="46" cy="10" r="4" fill="#FFF4E6" stroke="#E9CFAE"/><circle cx="40" cy="18" r="4" fill="#FFF4E6" stroke="#E9CFAE"/></svg>';
  }
  qsa('[data-horn]').forEach(function (el) {
    el.classList.add('horn');
    el.innerHTML = hornSVG(C[el.getAttribute('data-c')] || C.pink, C[el.getAttribute('data-t')] || C.yellow);
    var tm = 0;
    el._play = function (ms) {
      el.classList.add('on'); clearTimeout(tm);
      tm = setTimeout(function () { el.classList.remove('on'); }, ms || 2400);
    };
    el.addEventListener('pointerenter', function () { el._play(2200); });
    el.addEventListener('click', function () { el._play(2200); });
  });
  qsa('[data-hat]').forEach(function (el) { el.innerHTML = hatSVG(C[el.getAttribute('data-hat')] || C.pink); });
  qsa('.invite').forEach(function (card) {
    card.addEventListener('pointerenter', function () { var h = qs('[data-horn]', card); if (h && h._play) h._play(2200); });
  });

  /* ---------- confetti on tap (capped) ---------- */
  var cv = qs('canvas[data-confetti]'), ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  var parts = [], cRaf = 0, last = 0, CAP = 90, vw = 0, vh = 0;
  var PAL = [C.pink, C.yellow, C.turq, C.orange, C.lilac, C.cream];
  function sizeCanvas() {
    if (!ctx) return;
    var d = Math.min(W.devicePixelRatio || 1, 2);
    vw = W.innerWidth; vh = W.innerHeight;
    cv.width = Math.round(vw * d); cv.height = Math.round(vh * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function burst(x, y) {
    if (reduce || !ctx) return;
    for (var i = 0; i < 16; i++) {
      if (parts.length >= CAP) parts.shift();
      var a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 4 + Math.random() * 7, k = Math.random();
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
        w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: PAL[(Math.random() * PAL.length) | 0], t: 0, life: 70 + Math.random() * 40,
        kind: k < .22 ? 0 : (k < .45 ? 1 : 2) });
    }
    if (!cRaf && !D.hidden) { last = 0; cRaf = requestAnimationFrame(cStep); }
  }
  function cStep(now) {
    cRaf = 0;
    var dt = last ? Math.min(2.5, (now - last) / 16.7) : 1; last = now;
    ctx.clearRect(0, 0, vw, vh);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.t += dt; p.vy += .22 * dt; p.vx *= Math.pow(.985, dt); p.vy *= Math.pow(.99, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.t >= p.life || p.y > vh + 20) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.life - p.t) / 20);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      if (p.kind === 0) { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(0, 0, p.h * .8, 0, 6.2832); ctx.fill(); }
      else if (p.kind === 1) {
        ctx.strokeStyle = p.c; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-3.5, -6, 0, 0); ctx.quadraticCurveTo(3.5, 6, 7, 0); ctx.stroke();
      } else { ctx.fillStyle = p.c; ctx.scale(1, Math.cos(p.t * .25)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      ctx.restore();
    }
    if (parts.length && !D.hidden) cRaf = requestAnimationFrame(cStep); else ctx.clearRect(0, 0, vw, vh);
  }
  if (ctx) {
    sizeCanvas();
    D.addEventListener('pointerdown', function (e) { burst(e.clientX, e.clientY); });
  }
  D.addEventListener('visibilitychange', function () {
    if (D.hidden) { if (cRaf) { cancelAnimationFrame(cRaf); cRaf = 0; } }
    else if (parts.length && ctx && !cRaf) { last = 0; cRaf = requestAnimationFrame(cStep); }
  });

  /* ---------- ribbons that unroll ---------- */
  var rib = [], ribTgt = 0, ribRaf = 0, isHome = D.body.getAttribute('data-page') === 'home';
  function buildRibbons() {
    var wrap = qs('[data-ribbons]'); if (!wrap) return;
    var iw = W.innerWidth, ih = W.innerHeight, w = iw < 700 ? 26 : (iw < 1200 ? 44 : 72);
    var prev = rib.map(function (r) { return r.cur; });
    rib = [];
    qsa('svg[data-side]', wrap).forEach(function (svg) {
      var left = svg.getAttribute('data-side') === 'l';
      svg.setAttribute('width', w); svg.setAttribute('height', ih); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + ih);
      var specs = left ? [['pink', 96, 0, 5], ['turq', 132, 2.1, 4], ['yellow', 176, 4.2, 3.5]]
                       : [['orange', 104, 1, 5], ['lilac', 140, 3.3, 4], ['yellow', 166, 5.1, 3.5]];
      var html = '', A = w / 2 - 4;
      specs.forEach(function (s) {
        var d = '';
        for (var y = 0; y <= ih + 6; y += 5) { d += (y ? 'L' : 'M') + (w / 2 + A * Math.sin(y / s[1] * 6.2832 + s[2])).toFixed(1) + ' ' + y + ' '; }
        html += '<g><path class="rp" pathLength="1" d="' + d + '" stroke="' + C[s[0]] + '" stroke-width="' + s[3] + '"/>' +
          '<path class="rh" pathLength="1" d="' + d + '" transform="translate(-1 0)"/>' +
          '<circle class="rt" r="4.5" fill="none" stroke="' + C[s[0]] + '" stroke-width="2.4"/></g>';
      });
      svg.innerHTML = html;
      qsa('g', svg).forEach(function (g) {
        var p = qs('.rp', g), n = rib.length;
        rib.push({ p: p, h: qs('.rh', g), t: qs('.rt', g), len: p.getTotalLength(), cur: prev[n] || 0, k: .05 + .018 * (n % 6) });
      });
    });
    if (reduce) { ribTgt = 1; rib.forEach(function (r) { r.cur = 1; }); }
    ribStep();
  }
  function ribStep() {
    ribRaf = 0; var busy = false;
    rib.forEach(function (it, i) {
      var t = Math.min(1, ribTgt * (1 - .04 * (i % 3))), d = t - it.cur;
      if (Math.abs(d) > .0008) { it.cur += d * it.k * 3; busy = true; } else { it.cur = t; }
      var o = (1 - it.cur).toFixed(4);
      it.p.style.strokeDashoffset = o; it.h.style.strokeDashoffset = o;
      var pt = it.p.getPointAtLength(it.cur * it.len);
      it.t.setAttribute('cx', pt.x.toFixed(1)); it.t.setAttribute('cy', pt.y.toFixed(1));
      it.t.style.opacity = it.cur > .01 ? 1 : 0;
    });
    if (busy) ribRaf = requestAnimationFrame(ribStep);
  }
  function ribGo() { if (!ribRaf) ribRaf = requestAnimationFrame(ribStep); }
  function onScroll() {
    var max = Math.max(1, D.documentElement.scrollHeight - W.innerHeight);
    var p = Math.min(1, Math.max(0, (W.pageYOffset || 0) / max));
    ribTgt = reduce ? 1 : .22 + .78 * p; ribGo();
  }
  buildRibbons();
  if (isHome) { W.addEventListener('scroll', onScroll, { passive: true }); setTimeout(onScroll, 250); }
  else { ribTgt = 1; setTimeout(ribGo, 200); }
  var rz = 0;
  W.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () { sizeCanvas(); buildRibbons(); if (isHome) onScroll(); else { ribTgt = 1; ribGo(); } }, 150);
  });

  /* ---------- horns: play on reveal and on a slow loop ---------- */
  var horns = qsa('[data-horn]');
  if ('IntersectionObserver' in W) {
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target._play && e.target._play(2600); hio.unobserve(e.target); } });
    }, { threshold: .6 });
    horns.forEach(function (h) { hio.observe(h); });
  } else { horns.forEach(function (h) { h._play && h._play(2600); }); }
  if (!reduce) {
    setInterval(function () {
      if (D.hidden) return;
      qsa('[data-loop]').forEach(function (h) { h._play && h._play(2400); });
    }, 7000);
  }

  /* ---------- reveals ---------- */
  var rv = qsa('.rv');
  if ('IntersectionObserver' in W && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- countdown ---------- */
  var openT = Date.parse(NB.openingDate), closeT = Date.parse(NB.closingDate);
  var cd = qs('[data-cd]'), cdLabel = qs('[data-cd-label]'), cdDate = qs('[data-open-date]'), stat = qs('[data-status]');
  var nD = qs('[data-cd-d]'), nH = qs('[data-cd-h]'), nM = qs('[data-cd-m]'), nS = qs('[data-cd-s]');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  if (cdDate && openT) {
    try {
      cdDate.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(openT)) + ' ET';
    } catch (err) { cdDate.textContent = ''; }
  }
  function tick() {
    var now = Date.now(), live = qs('[data-live]');
    if (openT && now < openT) {
      var s = Math.floor((openT - now) / 1000);
      if (nD) nD.textContent = pad(Math.floor(s / 86400));
      if (nH) nH.textContent = pad(Math.floor(s % 86400 / 3600));
      if (nM) nM.textContent = pad(Math.floor(s % 3600 / 60));
      if (nS) nS.textContent = pad(s % 60);
      if (cd) cd.hidden = false; if (cdLabel) cdLabel.hidden = false; if (cdDate) cdDate.hidden = false;
      if (stat) stat.hidden = true;
      if (live) { live.textContent = 'Opens soon'; }
    } else {
      if (cd) cd.hidden = true; if (cdLabel) cdLabel.hidden = true; if (cdDate) cdDate.hidden = true;
      var msg = (closeT && now >= closeT) ? 'See you next Navidad' : 'Now Open';
      if (stat) { stat.hidden = false; stat.textContent = msg; }
      if (live) live.textContent = msg;
    }
  }
  if (cd || stat || qs('[data-live]')) { tick(); setInterval(function () { if (!D.hidden) tick(); }, 1000); }
  var liveEl = qs('[data-live]');
  if (liveEl && openT && Date.now() < openT) {
    try { liveEl.textContent = 'Opens ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(new Date(openT)); } catch (e2) {}
  }

  /* ---------- nav ---------- */
  var burger = qs('[data-burger]'), menu = qs('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    qsa('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    W.addEventListener('resize', function () { if (W.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- config-driven bits ---------- */
  var hl = qs('[data-hours]');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = D.createElement('li'), a = D.createElement('span'), b = D.createElement('span');
      a.className = 'd'; a.textContent = h.day; b.className = 't'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  var cl = qs('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var vEl = qs('[data-venue]'); if (vEl && NB.venue) vEl.textContent = NB.venue;
  var aEl = qs('[data-address]'); if (aEl && NB.address) aEl.textContent = NB.address;
  qsa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  var mapsBox = qs('[data-maps]');
  if (mapsBox) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = qs('[data-map="apple"]', mapsBox), go = qs('[data-map="google"]', mapsBox);
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mapsBox.hidden = false;
    } else { mapsBox.hidden = true; }
  }
  var ig = qs('[data-ig]');
  if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; } }

  /* ---------- reserve ---------- */
  qsa('[data-reserve-link]').forEach(function (a) { if (NB.reserveUrl) a.href = NB.reserveUrl; });
  function showSoon(key) {
    qsa('[data-soon]').forEach(function (p) { p.hidden = p.getAttribute('data-soon') !== key; });
  }
  qsa('[data-reserve]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-reserve');
      if (k === 'large') {
        if (NB.email) { W.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party inquiry'); return; }
        showSoon('large'); return;
      }
      if (NB.reserveUrl) { W.location.href = NB.reserveUrl; return; }
      showSoon(k);
    });
  });
  var pv = qs('[data-private-btn]');
  if (pv) pv.addEventListener('click', function (e) {
    if (NB.email) { pv.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private party inquiry'); return; }
    e.preventDefault();
    var r = qs('#reserve'), big = qs('.inv-3');
    if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    showSoon('large');
    if (big && !reduce) { big.classList.remove('flash'); void big.offsetWidth; big.classList.add('flash'); }
  });

  W.__nbReady = true;
})();
