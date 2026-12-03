/* Noche Buena v12 : La Pinata. Shared by the entrance and the home page. */
(function () {
  'use strict';
  if (window.__nbFS) clearTimeout(window.__nbFS);

  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function reduced() { return !!mq.matches; }
  var EASE = 'cubic-bezier(.23,1,.32,1)';

  /* ---------------------------------------------------------------
     The pinata, drawn: seven tissue-fringed points, rosette, streamers
  --------------------------------------------------------------- */
  var COLS = [
    { b: '#D6293E', l: '#F25A6E', d: '#8E1424' },
    { b: '#1E9B53', l: '#5BD28D', d: '#0C4A26' },
    { b: '#FFF4E0', l: '#FFFFFF', d: '#D3BE9C' }
  ];
  var SEQ = [0, 1, 2, 0, 1, 2, 1];
  var RIB = ['#D6293E', '#FFF4E0', '#1E9B53'];
  function r1(n) { return Math.round(n * 10) / 10; }

  function pinataSVG() {
    var N = 7, R = 125, ri = 58, cx = 150, cy = 150;
    var hw = ri * Math.sin(Math.PI / N), by = -ri * Math.cos(Math.PI / N);
    var pieces = '', streams = '', k, j, i;
    var ys = [-108, -92, -76, -60], Ls = [14, 18, 20, 22];
    for (k = 0; k < N; k++) {
      var deg = k * 360 / N;
      var th = deg * Math.PI / 180;
      var c = COLS[SEQ[k]], c2 = COLS[(SEQ[k] + 1) % 3], c3 = COLS[(SEQ[k] + 2) % 3];
      var tierCols = [c2, c, c3, c2];
      var g = '';
      g += '<polygon points="' + r1(-hw) + ',' + r1(by) + ' 0,' + (-R) + ' ' + r1(hw) + ',' + r1(by) + ' 0,0" fill="' + c.b + '"/>';
      g += '<polygon points="0,' + (-R) + ' ' + r1(hw) + ',' + r1(by) + ' 0,0" fill="' + c.d + '" opacity=".38"/>';
      for (j = 0; j < 4; j++) {
        var y = ys[j];
        var w = hw * (R + y) / (R + by);
        var n = Math.max(2, Math.round(w * 2 / 7));
        var pitch = 2 * w / n, tw = pitch * 0.62;
        var tc = tierCols[j];
        for (i = 0; i < n; i++) {
          var x = -w + pitch * (i + 0.5);
          var L = Ls[j] + ((i * 7 + k * 3 + j) % 4) * 2;
          var fill = (i % 2) ? tc.l : tc.b;
          g += '<polygon points="' + r1(x - tw) + ',' + y + ' ' + r1(x + tw) + ',' + y + ' ' + r1(x + ((i % 3) - 1) * 1.6) + ',' + (y - L) + '" fill="' + fill + '"/>';
        }
        g += '<rect x="' + r1(-w) + '" y="' + (y - 2) + '" width="' + r1(2 * w) + '" height="4" rx="2" fill="' + tc.d + '" opacity=".55"/>';
      }
      var dx = Math.round(Math.sin(th) * 210), dy = Math.round(-Math.cos(th) * 210 + 40);
      var rot = (k % 2 ? 1 : -1) * (40 + k * 11);
      pieces += '<g class="pc" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--r:' + rot + 'deg"><g transform="translate(' + cx + ' ' + cy + ') rotate(' + r1(deg) + ')">' + g + '</g></g>';

      if (k > 0) {
        var tx = cx + (R + 4) * Math.sin(th), ty = cy - (R + 4) * Math.cos(th);
        var seg = [0, 18, 21, 16, 20, 17, 22][k];
        streams += '<g class="sw" style="transform-origin:' + r1(tx) + 'px ' + r1(ty) + 'px;animation-delay:-' + (k * 0.55).toFixed(2) + 's">' +
          '<path d="M' + r1(tx) + ' ' + r1(ty) + ' q7 ' + (seg / 2) + ' 0 ' + seg + ' t0 ' + seg + ' t0 ' + seg + '" fill="none" stroke="' + RIB[k % 3] + '" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M' + r1(tx - 2) + ' ' + r1(ty) + ' q7 ' + (seg / 2) + ' 0 ' + seg + ' t0 ' + seg + ' t0 ' + seg + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/></g>';
      }
    }
    var rosette =
      '<g class="pc" style="--dx:0px;--dy:-30px;--r:0deg">' +
      '<circle cx="150" cy="150" r="30" fill="#FFF4E0"/><circle cx="150" cy="150" r="30" fill="none" stroke="#D3BE9C" stroke-width="2"/>' +
      '<circle cx="150" cy="150" r="22" fill="#1E9B53"/><circle cx="150" cy="150" r="14" fill="#D6293E"/>' +
      '<circle cx="150" cy="150" r="5.5" fill="#FFF4E0"/>' +
      '<ellipse cx="137" cy="132" rx="14" ry="6" fill="#fff" opacity=".4" transform="rotate(-35 137 132)"/></g>';
    var shine = '<g class="pc" style="--dx:0px;--dy:0px;--r:0deg"><ellipse cx="108" cy="104" rx="40" ry="17" fill="#fff" opacity=".13" transform="rotate(-38 108 104)"/></g>';
    var bow =
      '<g class="bowg"><line x1="150" y1="0" x2="150" y2="17" stroke="#EBD9B4" stroke-width="3.5"/>' +
      '<g transform="translate(150 15)">' +
      '<path d="M0 4 C-22 -13 -33 -1 -27 9 C-21 17 -6 11 0 4Z" fill="#D6293E"/>' +
      '<path d="M0 4 C22 -13 33 -1 27 9 C21 17 6 11 0 4Z" fill="#D6293E"/>' +
      '<path d="M-3 8 L-13 25 L-5 22 L-1 28Z" fill="#FFF4E0"/><path d="M3 8 L13 25 L5 22 L1 28Z" fill="#FFF4E0"/>' +
      '<circle cx="0" cy="5" r="5" fill="#FFF4E0"/><circle cx="-1.2" cy="3.8" r="1.6" fill="#fff"/></g></g>';
    return '<svg viewBox="0 0 300 340" aria-hidden="true" focusable="false">' + pieces + rosette + shine +
      '<g class="streams">' + streams + '</g>' + bow + '</svg>';
  }

  /* ---------------------------------------------------------------
     Confetti and wrapped candies (one canvas, capped, off when reduced)
  --------------------------------------------------------------- */
  var cv = document.createElement('canvas');
  cv.className = 'confetti';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70';
  document.body.appendChild(cv);
  var ctx = cv.getContext ? cv.getContext('2d') : null;
  var W = 0, H = 0;
  function sizeCanvas() {
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  var MAX = 170;
  var parts = [], cRaf = 0, cLast = 0;
  var CONF = ['#D6293E', '#FFF4E0', '#1E9B53', '#FF7A8A', '#7EE0A6'];
  var WRAP = ['#D6293E', '#17803F', '#FFF4E0'];

  function spawn(x, y, nConf, nCandy, power) {
    if (reduced() || !ctx) return;
    var i, a, sp, p;
    for (i = 0; i < nConf + nCandy; i++) {
      if (parts.length >= MAX) break;
      var candy = i >= nConf;
      a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35;
      sp = (160 + Math.random() * 360) * power * (candy ? 0.85 : 1);
      p = {
        x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9,
        age: 0, life: candy ? 3.2 + Math.random() : 2.6 + Math.random() * 1.2,
        candy: candy,
        s: candy ? 6.5 + Math.random() * 3 : 0,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
        col: candy ? WRAP[(Math.random() * 3) | 0] : CONF[(Math.random() * CONF.length) | 0],
        fl: 6 + Math.random() * 6, ph: Math.random() * 6
      };
      parts.push(p);
    }
    startConf();
  }
  function startConf() {
    if (!cRaf && !document.hidden) { cLast = performance.now(); cRaf = requestAnimationFrame(confFrame); }
  }
  function confFrame(t) {
    cRaf = 0;
    if (document.hidden || !ctx) return;
    var dt = Math.min((t - cLast) / 1000 || 0.016, 0.033);
    cLast = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.age += dt;
      if (p.candy) { p.vy += 900 * dt; p.vx *= 1 - 0.5 * dt; }
      else { p.vy += 420 * dt; p.vy *= 1 - 1.5 * dt; p.vx *= 1 - 1.2 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > H + 40 || p.age > p.life) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.life - p.age) / 0.6);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.candy) {
        var s = p.s;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.62, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = p.col === '#FFF4E0' ? '#D6293E' : '#FFF4E0';
        ctx.beginPath();
        ctx.moveTo(-s * 0.8, 0); ctx.lineTo(-s * 1.75, -s * 0.72); ctx.lineTo(-s * 1.75, s * 0.72); ctx.closePath();
        ctx.moveTo(s * 0.8, 0); ctx.lineTo(s * 1.75, -s * 0.72); ctx.lineTo(s * 1.75, s * 0.72); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * 0.2, s * 0.45, s * 0.13, -0.3, 0, 6.283); ctx.fill();
      } else {
        ctx.scale(1, Math.cos(p.age * p.fl + p.ph));
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (parts.length) cRaf = requestAnimationFrame(confFrame);
    else ctx.clearRect(0, 0, W, H);
  }

  /* ---------------------------------------------------------------
     Pinata controller: pendulum swing, three taps, burst, reform
  --------------------------------------------------------------- */
  var pins = [];
  var pRaf = 0, pLast = 0, pClock = 0;

  function pinLoop(ts) {
    pRaf = 0;
    if (document.hidden || reduced()) return;
    var dt = Math.min((ts - pLast) / 1000 || 0.016, 0.033);
    pLast = ts; pClock += dt;
    var any = false;
    pins.forEach(function (s) {
      if (!s.visible) return;
      any = true;
      s.vel += (-9 * s.ang - 0.5 * s.vel) * dt;
      s.ang += s.vel * dt;
      if (s.ang > 0.7) { s.ang = 0.7; s.vel *= -0.5; }
      if (s.ang < -0.7) { s.ang = -0.7; s.vel *= -0.5; }
      var idle = 0.05 * Math.sin(pClock * 2.1 + s.seed);
      s.el.style.transform = 'rotate(' + (s.ang + idle).toFixed(4) + 'rad)';
    });
    if (any) pRaf = requestAnimationFrame(pinLoop);
  }
  function wake() {
    if (!pRaf && !reduced() && !document.hidden) { pLast = performance.now(); pRaf = requestAnimationFrame(pinLoop); }
  }
  document.addEventListener('visibilitychange', function () { wake(); if (parts.length) startConf(); });

  function initPin(el) {
    var host = $('[data-pinata]', el), hit = $('.pin-hit', el);
    if (!host || !hit) return;
    host.innerHTML = pinataSVG();
    var svg = host.firstChild;
    var anchor = el.parentNode;
    var prize = el.getAttribute('data-prize') ? document.getElementById(el.getAttribute('data-prize')) : null;
    var scope = el.closest('section') || document;
    var pips = $$('[data-pip]', scope);
    var msg = $('[data-tapmsg]', scope);
    var tag = $('[data-taghint]', scope);
    var s = { el: el, ang: 0, vel: 0, visible: true, taps: 0, burst: false, seed: Math.random() * 6, timer: 0 };
    pins.push(s);

    function say(t) { if (msg) msg.textContent = t; }
    function setPips(n) { pips.forEach(function (p, i) { p.classList.toggle('on', i < n); }); }
    function origin() {
      var r = svg.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.5 };
    }
    function kick(amount) {
      var d = s.vel >= 0 ? 1 : -1;
      if (Math.abs(s.vel) < 0.15) d = Math.random() < 0.5 ? -1 : 1;
      s.vel += d * amount;
      wake();
    }
    function squish() {
      if (reduced() || !svg.animate) return;
      svg.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.07,.93)', offset: 0.3 },
        { transform: 'scale(.98,1.03)', offset: 0.65 },
        { transform: 'scale(1)' }
      ], { duration: 340, easing: EASE });
    }
    function reform() {
      clearTimeout(s.timer);
      if (prize && !prize.hidden) {
        prize.classList.add('out');
        setTimeout(function () { prize.hidden = true; prize.classList.remove('show', 'out'); }, 260);
      }
      el.classList.remove('burst');
      s.burst = false; s.taps = 0;
      setPips(0);
      say('It hung itself back up. Tap the piñata three times to break it open.');
      kick(2.4);
    }
    function breakOpen() {
      s.burst = true;
      el.classList.add('burst');
      var o = origin();
      spawn(o.x, o.y, 78, 24, 1.4);
      kick(2.6);
      say('¡Se rompió! Your reserve button just fell out.');
      if (prize) {
        prize.hidden = false;
        prize.classList.remove('out');
        void prize.offsetWidth;
        prize.classList.add('show');
      }
      s.timer = setTimeout(reform, prize ? 11000 : 2600);
    }
    function tap() {
      if (s.burst) return;
      s.taps++;
      if (tag) tag.classList.add('gone');
      setPips(s.taps);
      squish();
      if (s.taps >= 3) { breakOpen(); return; }
      var o = origin();
      kick(1.7 + s.taps * 0.9);
      spawn(o.x, o.y, 12 + s.taps * 8, 3 + s.taps * 3, 0.8 + s.taps * 0.3);
      say(s.taps === 1 ? 'One down. Two more.' : 'Almost. One more.');
    }
    hit.addEventListener('click', tap);

    var rehang = $('[data-rehang]', scope);
    if (rehang) rehang.addEventListener('click', reform);
    if (prize) $$('a', prize).forEach(function (a) { a.addEventListener('click', function () { setTimeout(reform, 700); }); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        s.visible = es[0].isIntersecting;
        if (s.visible) wake();
      }, { threshold: 0 }).observe(anchor);
    }
    if (!reduced()) {
      setTimeout(function () { s.vel = 1.5; wake(); }, 350);
    }
  }
  $$('[data-pin]').forEach(initPin);
  if (mq.addEventListener) mq.addEventListener('change', function () {
    if (reduced()) pins.forEach(function (s) { s.el.style.transform = ''; });
    else wake();
  });

  /* ---------------------------------------------------------------
     Flags as pennants on the rope
  --------------------------------------------------------------- */
  var base = document.body.getAttribute('data-assets') || '';
  var flagCap = $('[data-flagcap]');
  var capText = flagCap ? flagCap.textContent : '';
  var capTimer = 0;
  $$('[data-flags]').forEach(function (box) {
    var range = box.getAttribute('data-flags').split('-');
    var a = parseInt(range[0], 10), b = parseInt(range[1], 10);
    (NB.flags || []).slice(a, b).forEach(function (f, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pennant';
      btn.style.setProperty('--i', a + i);
      btn.setAttribute('aria-label', f.name);
      var inner = document.createElement('span');
      inner.className = 'pennant__in';
      var img = new Image();
      img.src = base + '/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 60; img.height = 40;
      img.decoding = 'async';
      inner.appendChild(img);
      btn.appendChild(inner);
      btn.addEventListener('click', function () {
        btn.classList.add('wave');
        setTimeout(function () { btn.classList.remove('wave'); }, 1800);
        if (flagCap) {
          flagCap.textContent = f.name;
          clearTimeout(capTimer);
          capTimer = setTimeout(function () { flagCap.textContent = capText; }, 2400);
        }
      });
      box.appendChild(btn);
    });
  });

  /* ---------------------------------------------------------------
     Countdown, status
  --------------------------------------------------------------- */
  var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
  var dFmt, tFmt;
  try {
    dFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
    tFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
  } catch (e) { dFmt = null; }
  function openLabel() {
    if (!dFmt || isNaN(openAt)) return '';
    return dFmt.format(openAt) + ' at ' + tFmt.format(openAt).replace(':00', '') + ' ET';
  }
  var cdWrap = $('[data-cd-wrap]'), cdDate = $('[data-open-date]'), cdState = $('[data-status]'), badge = $('[data-status-badge]');
  var cdLabel = $('[data-cd-label]');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var now = new Date();
    var phase = isNaN(openAt) ? 'before' : (now < openAt ? 'before' : (now < closeAt ? 'open' : 'after'));
    if (cdWrap) cdWrap.hidden = phase !== 'before';
    if (cdLabel) cdLabel.hidden = phase !== 'before';
    if (cdDate) { cdDate.hidden = phase !== 'before'; cdDate.textContent = openLabel(); }
    if (cdState) {
      cdState.hidden = phase === 'before';
      cdState.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad';
    }
    if (badge) {
      badge.textContent = phase === 'before' ? ('Opens ' + (dFmt ? dFmt.format(openAt) : 'soon')) : (phase === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    if (phase === 'before' && cdWrap) {
      var diff = Math.max(0, Math.floor((openAt - now) / 1000));
      var vals = { d: Math.floor(diff / 86400), h: Math.floor(diff % 86400 / 3600), m: Math.floor(diff % 3600 / 60), s: diff % 60 };
      Object.keys(vals).forEach(function (k) {
        var el = $('[data-cd="' + k + '"]');
        if (el) el.textContent = k === 'd' ? String(vals[k]) : pad(vals[k]);
      });
    }
  }
  if (cdWrap || cdDate || cdState || badge) { tick(); setInterval(function () { if (!document.hidden) tick(); }, 1000); }

  /* ---------------------------------------------------------------
     Hours, location
  --------------------------------------------------------------- */
  var hoursUl = $('[data-hours]');
  if (hoursUl && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'America/New_York' }).format(new Date()); } catch (e2) {}
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      li.className = 'hr';
      var d = document.createElement('span'); d.className = 'hr__day'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 'hr__time'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      if (h.day === today) {
        var n = document.createElement('span'); n.className = 'hr__now'; n.textContent = 'Today';
        li.appendChild(n);
      }
      hoursUl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl) closedEl.textContent = NB.closedLine || '';
  var venueEl = $('[data-venue]');
  if (venueEl) venueEl.textContent = 'Hosted at ' + (NB.venue || NB.area || 'our casa');
  var addrEl = $('[data-address]');
  if (addrEl) addrEl.textContent = NB.address || 'Address coming soon';
  var areaEl = $('[data-area]');
  if (areaEl) areaEl.textContent = NB.area || 'New York City';
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var maps = $('[data-maps]');
    if (maps) {
      maps.hidden = false;
      var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
      if (am) am.href = 'https://maps.apple.com/?q=' + q;
      if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    }
    var soon = $('[data-loc-soon]');
    if (soon) soon.hidden = true;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.hidden = false; ig.href = 'https://instagram.com/' + NB.instagram; }

  /* ---------------------------------------------------------------
     Reserve wiring
  --------------------------------------------------------------- */
  $$('a[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; }
  });
  function showState(btn) {
    var holder = btn.parentNode;
    var st = $('[data-state]', holder);
    if (st) { st.hidden = false; }
  }
  $$('[data-bag]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-bag');
      if (kind === 'large') {
        if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
      } else if (NB.reserveUrl) {
        window.location.href = NB.reserveUrl; return;
      }
      showState(btn);
    });
  });

  /* ---------------------------------------------------------------
     Menu
  --------------------------------------------------------------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target)) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------
     Scroll reveals
  --------------------------------------------------------------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
})();
