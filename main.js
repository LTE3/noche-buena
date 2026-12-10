/* Noche Buena v09 "Pirotecnia" */
(function () {
  'use strict';
  if (window.__nbFail) clearTimeout(window.__nbFail);
  var NB = window.NB || {};
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var isHome = document.body.classList.contains('page-home');

  /* ---------- skyline art (injected once per page) ---------- */
  var SKY = '<svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
    '<defs>' +
    '<pattern id="pw" width="16" height="22" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="8" height="11" fill="#0d2419"/></pattern>' +
    '<pattern id="pl1" width="96" height="66" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="8" height="11" fill="#F5E0C3"/><rect x="52" y="27" width="8" height="11" fill="#ff8a70"/><rect x="20" y="49" width="8" height="11" fill="#F5E0C3"/><rect x="84" y="5" width="8" height="11" fill="#9bf0bd"/><rect x="68" y="49" width="8" height="11" fill="#F5E0C3"/></pattern>' +
    '<pattern id="pl2" width="80" height="88" patternUnits="userSpaceOnUse"><rect x="36" y="5" width="8" height="11" fill="#F5E0C3"/><rect x="4" y="27" width="8" height="11" fill="#9bf0bd"/><rect x="52" y="49" width="8" height="11" fill="#ff8a70"/><rect x="20" y="71" width="8" height="11" fill="#F5E0C3"/><rect x="68" y="27" width="8" height="11" fill="#F5E0C3"/></pattern>' +
    '<pattern id="pf" width="42" height="46" patternUnits="userSpaceOnUse"><path d="M0 40H42" stroke="#2e5a46" stroke-width="2.5"/><path d="M0 26H42M5 26V40M21 26V40M37 26V40" stroke="#234a38" stroke-width="1.3" fill="none"/><path d="M8 40L34 0" stroke="#2e5a46" stroke-width="1.6"/></pattern>' +
    '<clipPath id="cp"><rect x="20" y="212" width="130" height="94"/><rect x="170" y="166" width="105" height="140"/><rect x="295" y="222" width="95" height="84"/><rect x="410" y="176" width="150" height="130"/><rect x="580" y="230" width="80" height="76"/><rect x="680" y="156" width="130" height="150"/><rect x="830" y="212" width="100" height="94"/><rect x="950" y="166" width="120" height="140"/><rect x="1090" y="220" width="100" height="86"/></clipPath>' +
    '<g id="wt"><path d="M-24 0L-18 -44M24 0L18 -44M-8 0L-6 -44M8 0L6 -44" stroke="#030a06" stroke-width="3.5" fill="none"/><path d="M-22 -4L20 -40M22 -4L-20 -40" stroke="#030a06" stroke-width="1.6"/>' +
    '<rect x="-34" y="-90" width="68" height="48" rx="5" fill="#0a1c14"/><path d="M-34 -78H34M-34 -58H34" stroke="#030a06" stroke-width="2.5"/><path d="M-30 -88V-44" stroke="rgba(245,224,195,.22)" stroke-width="2"/>' +
    '<path d="M-39 -90L0 -114L39 -90Z" fill="#06130d"/><path d="M-39 -90L0 -114" stroke="rgba(245,224,195,.22)" stroke-width="1.5"/><path d="M0 -114V-124" stroke="#030a06" stroke-width="2"/></g>' +
    '</defs>' +
    /* back layer */
    '<g fill="#0d241a"><rect x="0" y="150" width="110" height="170"/><rect x="100" y="110" width="90" height="210"/><rect x="190" y="170" width="80" height="150"/><rect x="270" y="130" width="100" height="190"/><rect x="370" y="180" width="90" height="140"/><rect x="460" y="120" width="110" height="200"/><rect x="570" y="160" width="80" height="160"/><rect x="650" y="100" width="100" height="220"/><rect x="750" y="150" width="90" height="170"/><rect x="840" y="120" width="110" height="200"/><rect x="950" y="170" width="90" height="150"/><rect x="1040" y="110" width="80" height="210"/><rect x="1120" y="140" width="80" height="180"/></g>' +
    /* front layer */
    '<g fill="#050f0a"><rect x="10" y="196" width="150" height="124"/><rect x="160" y="150" width="125" height="170"/><rect x="285" y="206" width="115" height="114"/><rect x="400" y="160" width="170" height="160"/><rect x="570" y="214" width="100" height="106"/><rect x="670" y="140" width="150" height="180"/><rect x="820" y="196" width="120" height="124"/><rect x="940" y="150" width="140" height="170"/><rect x="1080" y="204" width="120" height="116"/>' +
    '<rect x="700" y="116" width="20" height="26"/><rect x="1010" y="128" width="18" height="24"/></g>' +
    '<path d="M10 196h150M160 150h125M285 206h115M400 160h170M570 214h100M670 140h150M820 196h120M940 150h140M1080 204h120" stroke="#1d4a36" stroke-width="2" fill="none"/>' +
    /* windows */
    '<g clip-path="url(#cp)"><rect width="1200" height="320" fill="url(#pw)"/><rect class="l1" width="1200" height="320" fill="url(#pl1)"/><rect class="l2" width="1200" height="320" fill="url(#pl2)"/></g>' +
    /* fire escape */
    '<rect x="694" y="162" width="106" height="150" fill="url(#pf)"/>' +
    /* water towers + antenna */
    '<use href="#wt" transform="translate(485 160)"/><use href="#wt" transform="translate(222 150) scale(.62)"/>' +
    '<path d="M545 160V98M537 112H553M540 124H550" stroke="#030a06" stroke-width="2"/><circle class="beacon" cx="545" cy="95" r="3.2" fill="#ff4a3d"/>' +
    '<circle class="beacon" cx="1010" cy="124" r="2.6" fill="#ff4a3d"/>' +
    /* string lights between rooftops */
    '<path d="M552 170Q612 214 672 150" stroke="#020604" fill="none" stroke-width="1.4"/>' +
    '<g><circle class="bulb" cx="570" cy="181" r="3.2" fill="#ff4a3d"/><circle class="bulb" cx="588" cy="187" r="3.2" fill="#9bf0bd"/><circle class="bulb" cx="606" cy="188" r="3.2" fill="#F5E0C3"/><circle class="bulb" cx="624" cy="184" r="3.2" fill="#ff4a3d"/><circle class="bulb" cx="642" cy="175" r="3.2" fill="#9bf0bd"/><circle class="bulb" cx="660" cy="162" r="3.2" fill="#F5E0C3"/></g>' +
    '</svg>';
  $$('[data-skyline]').forEach(function (el) { el.innerHTML = SKY; });

  /* ---------- fireworks ---------- */
  var fx = $('#fx'), ctx = null, W = 0, H = 0, DPR = 1;
  if (fx && fx.getContext && !RM) { ctx = fx.getContext('2d'); }
  var parts = [], rockets = [], flashes = [], MAXP = 420;
  var spark = { on: false };
  var PAL = {
    red: ['#ff3b30', '#ff6a55', '#ffb0a4'],
    green: ['#22c36b', '#6dffa8', '#c4ffdc'],
    white: ['#ffffff', '#fff1dc', '#f5e0c3']
  };
  var GLOW = { red: '255,70,55', green: '60,230,130', white: '255,240,220' };
  var KEYS = ['red', 'green', 'white'];
  var raf = 0, last = 0, ambT = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    if (!fx || !ctx) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    fx.width = Math.round(W * DPR); fx.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function room(n) { if (parts.length + n > MAXP) parts.splice(0, parts.length + n - MAXP); }

  function burst(x, y, strong) {
    if (!ctx) return;
    var k1 = KEYS[(Math.random() * 3) | 0], k2 = KEYS[(Math.random() * 3) | 0];
    var r = Math.random(), kind = r < 0.4 ? 'peony' : (r < 0.75 ? 'ring' : 'willow');
    var n = strong ? 58 : 46, S = 120 + Math.min(W, H) * 0.28;
    room(n);
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.2832 + rnd(-0.05, 0.05);
      var v = kind === 'ring' ? S : S * rnd(0.3, 1);
      var key = (kind === 'ring' ? (i % 2 ? k1 : k2) : (Math.random() < 0.7 ? k1 : k2));
      var pal = PAL[key];
      parts.push({
        x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: kind === 'willow' ? rnd(1.6, 2.4) : rnd(0.9, 1.5), age: 0,
        col: pal[(Math.random() * 3) | 0], g: kind === 'willow' ? 120 : 70, sz: rnd(1.5, 2.6)
      });
    }
    flashes.push({ x: x, y: y, age: 0, rgb: GLOW[k1] });
    kick();
  }

  function launch(tx, ty) {
    if (!ctx || document.hidden) return;
    rockets.push({ x0: tx + rnd(-40, 40), y0: H + 10, tx: tx, ty: ty, age: 0, dur: rnd(0.55, 0.8), x: tx, y: H });
    kick();
  }
  function launchRandom() { launch(rnd(W * 0.12, W * 0.88), rnd(H * 0.1, H * 0.42)); }

  function frame(t) {
    raf = 0;
    if (!ctx) return;
    var dt = Math.min((t - last) / 1000, 0.05); last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    var i, p;
    for (i = flashes.length - 1; i >= 0; i--) {
      var f = flashes[i]; f.age += dt;
      if (f.age > 0.5) { flashes.splice(i, 1); continue; }
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 150);
      var al = 0.32 * (1 - f.age / 0.5);
      g.addColorStop(0, 'rgba(' + f.rgb + ',' + al + ')'); g.addColorStop(1, 'rgba(' + f.rgb + ',0)');
      ctx.fillStyle = g; ctx.fillRect(f.x - 150, f.y - 150, 300, 300);
    }
    for (i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i]; r.age += dt;
      var a = Math.min(r.age / r.dur, 1), e = 1 - Math.pow(1 - a, 3);
      r.x = r.x0 + (r.tx - r.x0) * a; r.y = r.y0 + (r.ty - r.y0) * e;
      if (parts.length < MAXP) {
        parts.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: rnd(-18, 18), vy: rnd(20, 60), life: 0.4, age: 0, col: '#ffe9c9', g: 40, sz: 1.6 });
      }
      if (a >= 1) { rockets.splice(i, 1); burst(r.tx, r.ty, true); }
    }
    var drag = Math.pow(0.14, dt);
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.age += dt;
      if (p.age >= p.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      p.px = p.x; p.py = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= drag; p.vy *= drag;
      var t1 = p.age / p.life, al2 = Math.pow(1 - t1, 1.4);
      if (t1 > 0.55) al2 *= 0.65 + Math.random() * 0.35;
      ctx.globalAlpha = al2; ctx.strokeStyle = p.col; ctx.lineWidth = p.sz;
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (spark.on) {
      var now = performance.now(), pr = (now - spark.t0) / spark.dur;
      if (pr >= 1) { spark.on = false; }
      else if (pr >= 0) {
        var sx = spark.l + spark.w * pr, sy = spark.t + spark.h * (0.55 + 0.17 * Math.sin(pr * 38));
        room(4);
        for (var k = 0; k < 4; k++) {
          var ang = rnd(0, 6.2832), sp = rnd(40, 170);
          parts.push({ x: sx, y: sy, px: sx, py: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 20, life: rnd(0.3, 0.7), age: 0,
            col: ['#ffffff', '#ffe9c9', '#ff8a70'][(Math.random() * 3) | 0], g: 220, sz: rnd(1, 1.9) });
        }
        var gg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 16);
        gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.3, 'rgba(255,170,130,.6)'); gg.addColorStop(1, 'rgba(255,90,60,0)');
        ctx.fillStyle = gg; ctx.fillRect(sx - 16, sy - 16, 32, 32);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    if (parts.length || rockets.length || flashes.length || spark.on) { raf = requestAnimationFrame(frame); }
    else { ctx.clearRect(0, 0, W, H); }
  }
  function kick() {
    if (!ctx || raf || document.hidden) return;
    last = performance.now(); raf = requestAnimationFrame(frame);
  }

  function inView() { return !isHome || window.scrollY < window.innerHeight * 0.9; }
  function ambient() {
    clearTimeout(ambT);
    if (!ctx || document.hidden) return;
    ambT = setTimeout(function () { if (inView()) launchRandom(); ambient(); }, rnd(2600, 5000));
  }

  function startSparkler() {
    var m = $('.mark svg');
    if (!m || !ctx) return;
    var r = m.getBoundingClientRect();
    spark = { on: true, t0: performance.now() + 250, dur: 1300, l: r.left, t: r.top, w: r.width, h: r.height };
    kick();
  }

  if (ctx) {
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; clearTimeout(ambT); }
      else { kick(); ambient(); }
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a,button,input,textarea,select,label,.bar')) return;
      burst(e.clientX, e.clientY, true);
    });
    startSparkler();
    setTimeout(function () { launchRandom(); }, 1700);
    setTimeout(ambient, 2200);
  }

  /* ---------- countdown ---------- */
  var cdWraps = $$('[data-cd]');
  var msgs = $$('[data-cd-msg]');
  if (cdWraps.length || msgs.length) {
    var openT = Date.parse(NB.openingDate), closeT = Date.parse(NB.closingDate), lastMin = -1;
    var dateTxt = '';
    try {
      var o = new Date(openT);
      dateTxt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(o) +
        ' at ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(o);
    } catch (err) { dateTxt = ''; }
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var setAll = function (sel, val) { $$(sel).forEach(function (el) { el.textContent = val; }); };
    var tick = function () {
      var now = Date.now();
      var state = now < openT ? 'before' : (now < closeT ? 'open' : 'after');
      cdWraps.forEach(function (w) { w.hidden = state !== 'before'; });
      $$('[data-cd-label]').forEach(function (w) { w.hidden = state !== 'before'; });
      var msg = state === 'before' ? dateTxt : (state === 'open' ? 'Now Open' : 'See you next Navidad');
      msgs.forEach(function (m) { m.textContent = msg; });
      if (state === 'before') {
        var s = Math.max(0, Math.floor((openT - now) / 1000));
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
        setAll('[data-cd-d]', pad(d)); setAll('[data-cd-h]', pad(h)); setAll('[data-cd-m]', pad(m)); setAll('[data-cd-s]', pad(sec));
        var total = Math.floor(s / 60);
        if (lastMin !== -1 && total !== lastMin) {
          $$('[data-cd-m]').forEach(function (el) {
            var c = el.parentNode; if (!c) return;
            c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse');
          });
          if (ctx && !document.hidden) launchRandom();
        }
        lastMin = total;
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- menu ---------- */
  var burger = $('[data-menu-btn]'), menu = $('#menu');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !e.target.closest('.bar')) setMenu(false);
    });
  }

  /* ---------- Santa's sleigh towing the flags, like a beach banner plane ---------- */
  (function () {
    var flags = NB.flags || [];
    if (!flags.length) return;
    var base = (isHome ? '../' : '') + 'assets/flags/';
    var el = document.createElement('div');
    el.className = 'sleigh'; el.setAttribute('aria-hidden', 'true');
    var h = '<div class="sleigh-in"><div class="tow">';
    flags.forEach(function (f, i) {
      h += '<img src="' + base + f.code + '.' + f.ext + '" alt="" width="30" height="20" style="--i:' + (flags.length - i) + '">';
    });
    h += '</div><span class="towrope"></span>' +
      '<svg class="sled" viewBox="0 0 150 50" width="120" height="40" focusable="false">' +
      '<path d="M44 19C70 15 96 17 122 21" stroke="#F5E0C3" stroke-width=".9" fill="none"/>' +
      '<circle cx="17" cy="15" r="9" fill="#1e8f55"/><path d="M12 9q5-4 10 0" stroke="#7dffb0" stroke-width="1.2" fill="none"/>' +
      '<path d="M25 26q0-13 9-13q9 0 9 13z" fill="#d3142f"/><circle cx="35" cy="10" r="4.6" fill="#f2c9a0"/>' +
      '<path d="M30.5 9q4.5-9 9 0z" fill="#d3142f"/><circle cx="30" cy="4.5" r="1.9" fill="#fff"/><path d="M31 11q4 6 8 0z" fill="#fff"/>' +
      '<path d="M7 16q-3 15 9 17h32q11 0 13-11v-6h-9q-2 8-10 8H24q-8 0-9-8z" fill="#b3122b" stroke="#ff8a7d" stroke-width="1"/>' +
      '<path d="M5 42h48q9 0 11-8M18 33v9M42 33v9" stroke="#F5E0C3" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<g stroke="#c79a68" stroke-linecap="round" fill="none"><path class="lg a" d="M121 28l8 9M106 27l-9 7" stroke-width="2.4"/><path class="lg b" d="M118 28l2 11M108 28l-2 11" stroke-width="2.4"/>' +
      '<path d="M121 22l10-8" stroke-width="5.5"/></g>' +
      '<ellipse cx="113" cy="24" rx="12" ry="6" fill="#c79a68"/><ellipse cx="134" cy="13" rx="5.6" ry="3.6" fill="#c79a68"/>' +
      '<path d="M131 10l-2-7M130 6l-4-1M133 10l3-7M135 5l4 0" stroke="#F5E0C3" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
      '<circle class="nose" cx="139.5" cy="13.5" r="2.4" fill="#ff4a3d"/></svg></div>';
    el.innerHTML = h;
    document.body.appendChild(el);
  })();

  if (!isHome) return;

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if (RM || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---------- hours from config ---------- */
  var hl = $('[data-hours]');
  if (hl) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e1) { }
    var openNow = Date.now() >= Date.parse(NB.openingDate) && Date.now() < Date.parse(NB.closingDate);
    (NB.hours || []).forEach(function (h, i) {
      var li = document.createElement('li');
      li.className = 'pane rv' + (openNow && h.day === today ? ' is-now' : '');
      li.style.setProperty('--i', i);
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      if (openNow && h.day === today) { var tg = document.createElement('span'); tg.className = 'tag-now'; tg.textContent = 'Tonight'; li.appendChild(tg); }
      hl.appendChild(li);
      if (RM || !('IntersectionObserver' in window)) li.classList.add('in'); else io.observe(li);
    });
    var cl = $('[data-closed]'); if (cl) cl.textContent = NB.closedLine || '';
  }

  /* ---------- reserve + inquire buttons ---------- */
  $$('[data-reserve],[data-reserve-nav],[data-reserve-hero]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    a.addEventListener('click', function (e) {
      var card = a.closest('.board');
      var soon = card && $('.soon', card);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (e) {
      var card = a.closest('.board');
      var soon = card && $('.soon', card);
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });

  /* ---------- this-weekend-elsewhere banners ---------- */
  var awayEnd = NB.awayUntil ? Date.parse(NB.awayUntil) : 0;
  $$('[data-away]').forEach(function (el) { if (!awayEnd || Date.now() > awayEnd) el.hidden = true; });
  if (NB.opentableUrl) $$('[data-away-book]').forEach(function (a) { a.href = NB.opentableUrl; a.hidden = false; });

  /* ---------- location + footer ---------- */
  $$('[data-venue]').forEach(function (el) { el.textContent = NB.venue || ''; });
  $$('[data-address]').forEach(function (el) { el.textContent = NB.address || ''; });
  $$('[data-area]').forEach(function (el) { el.textContent = NB.area || ''; });
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
    if (am) am.href = 'https://maps.apple.com/?q=' + q;
    if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
})();
