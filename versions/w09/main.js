/* Noche Buena | La Chimenea: fire flicker, embers, stockings, gifts, countdown */
(function () {
  'use strict';
  window.__nbOK = true;

  var NB = window.NB || {};
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }

  /* ---------- countdown ---------- */
  var openAt = Date.parse(NB.openingDate);
  var closeAt = Date.parse(NB.closingDate);
  var cdEls = $$('[data-cd]');
  var statusEls = $$('[data-status]');
  var lineEls = $$('[data-open-line]');
  var timer = null;

  function fmtOpen() {
    if (isNaN(openAt)) return '';
    try {
      var d = new Date(openAt);
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var tm = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return day + ' at ' + tm;
    } catch (e) { return ''; }
  }

  function tick() {
    if (isNaN(openAt)) return;
    var now = Date.now();
    var label;
    if (now < openAt) {
      var diff = Math.floor((openAt - now) / 1000);
      var d = Math.floor(diff / 86400);
      var h = Math.floor((diff % 86400) / 3600);
      var m = Math.floor((diff % 3600) / 60);
      var s = diff % 60;
      cdEls.forEach(function (c) {
        c.hidden = false;
        setText($('[data-d]', c), pad(d));
        setText($('[data-h]', c), pad(h));
        setText($('[data-m]', c), pad(m));
        setText($('[data-s]', c), pad(s));
      });
      label = 'Opening night: ' + fmtOpen();
      statusEls.forEach(function (e) { setText(e, label); });
      lineEls.forEach(function (e) { setText(e, label); });
    } else if (!isNaN(closeAt) && now >= closeAt) {
      cdEls.forEach(function (c) { c.hidden = true; });
      statusEls.forEach(function (e) { setText(e, 'See you next Navidad'); });
      lineEls.forEach(function (e) { setText(e, 'See you next Navidad'); });
    } else {
      cdEls.forEach(function (c) { c.hidden = true; });
      statusEls.forEach(function (e) { setText(e, 'Now Open'); });
      lineEls.forEach(function (e) { setText(e, 'Now Open'); });
    }
  }
  function startTimer() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  startTimer();

  /* ---------- nav ---------- */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- facts from config ---------- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (row) {
      var li = document.createElement('li');
      li.className = 'hrow' + (row.day === today ? ' today' : '');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = row.day;
      var t = document.createElement('span'); t.className = 't'; t.textContent = row.time;
      li.appendChild(d); li.appendChild(t);
      hoursEl.appendChild(li);
    });
  }
  setText($('[data-closed]'), NB.closedLine || 'Monday – Wednesday: closed');

  var venueEl = $('[data-venue-line]');
  if (venueEl && NB.venue) setText(venueEl, 'Hosted at ' + NB.venue);
  var addrEl = $('[data-address-line]');
  if (addrEl && NB.address) setText(addrEl, NB.address);
  setText($('[data-area]'), NB.area || 'New York City');

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map-apple]'), gg = $('[data-map-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---------- reserve + email buttons ---------- */
  function showSoon(btn) {
    var box = btn.closest ? btn.closest('.tag') : null;
    var note = box ? $('.soon', box) : null;
    if (note) { note.hidden = false; return true; }
    return false;
  }
  function goReserve() {
    var r = $('#reserve');
    if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else if (a.hasAttribute('data-gift')) {
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });
  $$('[data-email]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (!showSoon(a)) goReserve();
      });
    }
  });

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  function popGift(el) {
    if (!el.classList.contains('gift')) return;
    setTimeout(function () { el.classList.add('pop'); setTimeout(function () { el.classList.remove('pop'); }, 1000); }, 350);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); popGift(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- stockings ---------- */
  var capEl = $('[data-cap]');
  var stks = $$('.stk');
  function swing(stk, dir, amp, delay) {
    var sw = $('.sway', stk);
    if (!sw) return;
    setTimeout(function () {
      sw.classList.remove('swing', 'swing2');
      void sw.offsetWidth;
      sw.style.setProperty('--dir', dir);
      sw.classList.add(amp < 1 ? 'swing2' : 'swing');
    }, delay);
  }
  stks.forEach(function (stk, i) {
    var sw = $('.sway', stk);
    if (sw) sw.addEventListener('animationend', function (e) {
      if (e.animationName === 'swing') sw.classList.remove('swing', 'swing2');
    });
    stk.addEventListener('click', function (e) {
      var r = stk.getBoundingClientRect();
      var dir = (e.clientX && e.clientX < r.left + r.width / 2) ? -1 : 1;
      swing(stk, dir, 1, 0);
      stks.forEach(function (o, j) {
        var dist = Math.abs(i - j);
        if (dist > 0 && dist <= 2) swing(o, dir, .5, dist * 110);
      });
      if (capEl) {
        capEl.textContent = '';
        var b = document.createElement('b');
        b.textContent = stk.getAttribute('data-name') || '';
        capEl.appendChild(b);
        capEl.appendChild(document.createTextNode('. Feliz Navidad!'));
      }
      burstAt(stk.closest('section') || document.body, r.left + r.width / 2, r.top + r.height * .8, 10, true);
    });
  });

  /* ---------- gifts ---------- */
  $$('[data-bow]').forEach(function (bow) {
    bow.addEventListener('click', function () {
      var gift = bow.closest('.gift');
      if (!gift) return;
      gift.classList.remove('pop');
      void gift.offsetWidth;
      gift.classList.add('pop');
      setTimeout(function () { gift.classList.remove('pop'); }, 1000);
      if (reduce) return;
      var bw = bow.offsetWidth, ox = bow.offsetLeft + bw / 2;
      for (var i = 0; i < 9; i++) {
        var sp = document.createElement('i');
        sp.className = 'spark';
        var a = Math.PI * (1 + i / 8);
        var dist = 36 + Math.random() * 40;
        sp.style.left = ox + 'px';
        sp.style.setProperty('--dx', (Math.cos(a) * dist) + 'px');
        sp.style.setProperty('--dy', (Math.sin(a) * dist - 10) + 'px');
        gift.appendChild(sp);
        (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900); })(sp);
      }
    });
  });

  /* ---------- fire flicker (opacity only) ---------- */
  var flick = $$('[data-flick]').map(function (el) {
    var p = (el.getAttribute('data-flick') || '0.6,1').split(',');
    var lo = parseFloat(p[0]), hi = parseFloat(p[1]);
    if (isNaN(lo)) lo = .6;
    if (isNaN(hi)) hi = 1;
    return { el: el, lo: lo, hi: hi, ph: Math.random() * 20 };
  });
  function flickNow(t) {
    for (var i = 0; i < flick.length; i++) {
      var f = flick[i];
      var n = .5 + .5 * (Math.sin(t * 7.3 + f.ph) * .5 + Math.sin(t * 12.9 + f.ph * 2) * .3 + Math.sin(t * 3.1 + f.ph) * .2);
      n = Math.max(0, Math.min(1, n + (Math.random() - .5) * .22));
      f.el.style.opacity = (f.lo + (f.hi - f.lo) * n).toFixed(3);
    }
  }

  /* ---------- embers ---------- */
  var engines = [];
  function Engine(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext ? canvas.getContext('2d') : null;
    this.parent = canvas.parentElement;
    this.fire = this.parent ? $('[data-fire]', this.parent) : null;
    this.parts = [];
    this.visible = true;
    this.w = 0; this.h = 0; this.dpr = 1;
    this.ex = 0; this.ey = 0; this.fw = 200;
    this.acc = 0; this.pos = 0;
    var self = this;
    this.resize = function () {
      if (!self.parent) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = self.parent.clientWidth, h = self.parent.clientHeight;
      if (!w || !h) return;
      self.dpr = dpr; self.w = w; self.h = h;
      self.c.width = Math.round(w * dpr);
      self.c.height = Math.round(h * dpr);
      if (self.ctx) self.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      self.locate();
    };
    this.locate = function () {
      if (!self.fire || !self.parent) return;
      var fr = self.fire.getBoundingClientRect();
      var pr = self.parent.getBoundingClientRect();
      self.ex = fr.left - pr.left + fr.width / 2;
      self.ey = fr.top - pr.top + fr.height * .55;
      self.fw = fr.width;
    };
    this.spawn = function (x, y, spread, up) {
      if (self.parts.length > 110) return;
      self.parts.push({
        x: x + (Math.random() - .5) * spread, y: y,
        vx: (Math.random() - .5) * (up ? 60 : 16),
        vy: -(26 + Math.random() * 50) * (up ? 1.7 : 1),
        life: 0, max: 2 + Math.random() * 2.4,
        r: .8 + Math.random() * 1.7, ph: Math.random() * 6.28
      });
    };
  }
  $$('canvas[data-embers]').forEach(function (c) {
    if (!c.getContext) return;
    var en = new Engine(c);
    c.__eng = en;
    engines.push(en);
    en.resize();
    if ('IntersectionObserver' in window && en.parent) {
      new IntersectionObserver(function (es) { en.visible = es[0].isIntersecting; }, { threshold: 0 }).observe(en.parent);
    }
    if (en.fire) {
      en.fire.addEventListener('click', function (e) {
        en.locate();
        var pr = en.parent.getBoundingClientRect();
        for (var i = 0; i < 34; i++) en.spawn(e.clientX - pr.left, e.clientY - pr.top, 30, true);
        var svg = $('.fire', en.fire);
        if (svg) { svg.classList.add('flare'); setTimeout(function () { svg.classList.remove('flare'); }, 380); }
      });
    }
  });
  window.addEventListener('resize', function () { engines.forEach(function (e) { e.resize(); }); });
  window.addEventListener('load', function () { engines.forEach(function (e) { e.resize(); }); });

  function burstAt(parent, cx, cy, n, up) {
    if (reduce) return;
    var en = null;
    for (var i = 0; i < engines.length; i++) if (engines[i].parent === parent) en = engines[i];
    if (!en) return;
    var pr = parent.getBoundingClientRect();
    for (var k = 0; k < n; k++) en.spawn(cx - pr.left, cy - pr.top, 24, up);
  }

  var last = 0, lastFlick = 0, running = false, locT = 0;
  function frame(ts) {
    if (!running) return;
    var dt = Math.min((ts - last) / 1000 || 0, .05);
    last = ts;
    if (ts - lastFlick > 70) { lastFlick = ts; flickNow(ts / 1000); }
    locT += dt;
    for (var i = 0; i < engines.length; i++) {
      var en = engines[i];
      if (!en.visible || !en.ctx) continue;
      if (locT > .5) en.locate();
      en.acc += dt * 20;
      while (en.acc >= 1) { en.acc -= 1; en.spawn(en.ex, en.ey, en.fw * .45, false); }
      var ctx = en.ctx;
      ctx.clearRect(0, 0, en.w, en.h);
      en.pos += dt;
      var ps = en.parts;
      for (var j = ps.length - 1; j >= 0; j--) {
        var p = ps[j];
        p.life += dt;
        if (p.life >= p.max) { ps.splice(j, 1); continue; }
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(en.pos * 2.2 + p.ph) * 14) * dt;
        p.vx *= .995;
        var k = p.life / p.max;
        var a = Math.pow(1 - k, 1.3);
        ctx.fillStyle = 'rgba(255,' + ((205 - 140 * k) | 0) + ',' + ((90 - 70 * k) | 0) + ',' + a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 - k * .4), 0, 6.283);
        ctx.fill();
      }
    }
    if (locT > .5) locT = 0;
    requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduce) return;
    running = true; last = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }
  if (reduce) {
    flickNow(1);
  } else {
    start();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stop(); stopTimer(); } else { start(); startTimer(); }
  });
})();
