/* Noche Buena x053: phone booth. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  /* ---- countdown ---- */
  var wraps = $$('[data-cd-wrap]');
  if (wraps.length && NB.openingDate) {
    var opens = new Date(NB.openingDate).getTime();
    var closes = new Date(NB.closingDate || NB.openingDate).getTime();
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(opens));
    } catch (e) { dateText = ''; }
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var setCd = function (k, v) { $$('[data-cd="' + k + '"]').forEach(function (el) { el.textContent = v; }); };
    var tick = function () {
      var now = Date.now(), state, msg;
      if (now < opens) {
        state = 'before';
        var t = Math.floor((opens - now) / 1000);
        setCd('d', String(Math.floor(t / 86400)));
        setCd('h', pad(Math.floor(t % 86400 / 3600)));
        setCd('m', pad(Math.floor(t % 3600 / 60)));
        setCd('s', pad(t % 60));
        msg = 'Opening night' + (dateText ? ': ' + dateText : '');
      } else if (now < closes) {
        state = 'open'; msg = 'Now Open';
      } else {
        state = 'closed'; msg = 'See you next Navidad';
      }
      wraps.forEach(function (w) {
        w.setAttribute('data-state', state);
        var m = $('[data-cd-msg]', w);
        if (m) m.textContent = msg;
      });
    };
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---- reserve buttons ---- */
  var url = NB.reserveUrl || '';
  $$('[data-reserve]').forEach(function (a) { if (url) a.setAttribute('href', url); });
  if (!url) {
    $$('[data-needs-url]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var s = a.parentNode && $('[data-soon]', a.parentNode);
        if (s) s.hidden = false;
      });
    });
  }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: party inquiry'));
  });

  /* ---- facts from config ---- */
  var hoursEl = $('[data-hours]');
  if (hoursEl && Array.isArray(NB.hours) && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var d = document.createElement('i');
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(d); li.appendChild(b); hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;
  var pk = $('[data-package-list]');
  if (pk && Array.isArray(NB.packageIncludes) && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }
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

  /* ---- menu ---- */
  var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
  if (btn && panel) {
    var setMenu = function (open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- scroll reveals ---- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- signature: the rotary dial ---- */
  var svg = $('[data-dial]');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg';
    var nums = $('[data-nums]'), wheel = $('[data-wheel]');
    var lcdNum = $('[data-lcd-num]'), lcdMsg = $('[data-lcd-msg]'), phone = $('[data-phone]');
    var STOP = 120, R = 92;                       /* finger stop at 4 o'clock, hole centre radius */
    var DEFAULT_MSG = 'Pull a hole round to the stop';
    var MAP = {
      1: ['about', 'About'], 2: ['expect', 'What to expect'], 3: ['hours', 'Hours'], 4: ['reserve', 'Reserve'],
      5: ['salsa', 'Salsa nights'], 6: ['private', 'Private parties'], 7: ['location', 'Location'],
      8: ['hero', 'The flags'], 9: ['footer', 'Feliz Navidad'], 0: ['reserve', 'Operator, reserve']
    };
    var travelOf = function (i) { return 30 + 28 * (i - 1); };      /* degrees to the stop, i = 1..10 */
    var angOf = function (i) { return STOP - travelOf(i); };
    var pt = function (a, r) { var t = a * Math.PI / 180; return [r * Math.sin(t), -r * Math.cos(t)]; };
    var norm = function (x) { return ((x % 360) + 540) % 360 - 180; };
    var el = function (name, attrs, parent) {
      var n = document.createElementNS(NS, name);
      for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };

    /* build fixed numerals and the wheel with its ten holes */
    var d = 'M-128 0a128 128 0 1 0 256 0a128 128 0 1 0 -256 0Z M-58 0a58 58 0 1 0 116 0a58 58 0 1 0 -116 0Z';
    var i, p, t;
    for (i = 1; i <= 10; i++) {
      p = pt(angOf(i), R);
      d += 'M' + (p[0] - 20).toFixed(2) + ' ' + p[1].toFixed(2) + 'a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z';
      if (nums) {
        t = el('text', { x: p[0].toFixed(2), y: (p[1] + 9).toFixed(2), 'text-anchor': 'middle', 'font-size': '28', fill: '#8E0B20' }, nums);
        t.textContent = String(i % 10);
      }
    }
    if (wheel) {
      el('path', { d: d, 'fill-rule': 'evenodd', fill: 'url(#dWheel)' }, wheel);
      el('circle', { r: '127', fill: 'none', stroke: '#FBE3A4', 'stroke-width': '3', opacity: '.85' }, wheel);
      for (i = 1; i <= 10; i++) {
        p = pt(angOf(i), R);
        el('circle', { cx: p[0].toFixed(2), cy: p[1].toFixed(2), r: '20', fill: 'none', stroke: '#E3AE48', 'stroke-width': '2.5' }, wheel);
      }
    }

    var rot = 0, drag = null, busy = false, buf = '', idle = null, resetT = null;
    var setRot = function (deg, ms, ease) {
      if (!wheel) return;
      wheel.style.transition = ms ? 'transform ' + ms + 'ms ' + (ease || 'cubic-bezier(.4,.1,.45,1)') : 'none';
      wheel.style.transform = 'rotate(' + deg + 'deg)';
    };
    var showNum = function () { if (lcdNum) lcdNum.textContent = (buf + '_____').slice(0, 5); };
    var say = function (m) { if (lcdMsg) lcdMsg.textContent = m; };
    var resetLater = function (ms) {
      clearTimeout(resetT);
      resetT = setTimeout(function () { buf = ''; showNum(); say(DEFAULT_MSG); }, ms);
    };

    var go = function (digit) {
      var m = MAP[digit];
      if (!m) return;
      say('Connecting: ' + m[1]);
      setTimeout(function () {
        var target = document.getElementById(m[0]);
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, reduce ? 0 : 380);
      resetLater(2600);
    };
    var party = function () {
      say('Feliz Navidad!');
      if (phone) phone.classList.add('ring');
      document.body.classList.add('party');
      var h = document.getElementById('hero');
      if (h && h.scrollIntoView) setTimeout(function () { h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, reduce ? 0 : 500);
      setTimeout(function () {
        document.body.classList.remove('party');
        if (phone) phone.classList.remove('ring');
      }, 4200);
      resetLater(4200);
    };
    var commit = function () {
      var b = buf;
      idle = null;
      if (b === '66243') { buf = ''; showNum(); party(); }
      else if (b.length === 1) { go(Number(b)); }
      else if (b.length > 1) { say('Wrong number. Try one digit, or spell NOCHE: 66243'); resetLater(3200); }
    };
    var dialed = function (digit, immediate) {
      buf = (buf + String(digit)).slice(-5);
      showNum();
      say('Dialing...');
      clearTimeout(resetT);
      clearTimeout(idle);
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } }
      if (immediate) commit(); else idle = setTimeout(commit, 850);
    };
    var returnWheel = function (from) {
      busy = true;
      var ms = reduce ? 0 : Math.max(220, Math.round(from * 4.4));
      setRot(0, ms);
      rot = 0;
      setTimeout(function () { busy = false; }, ms + 40);
    };
    var autoDial = function (digit, immediate) {
      if (busy || drag) return;
      var i2 = digit === 0 ? 10 : digit;
      var tr = travelOf(i2);
      busy = true;
      setRot(0, 0);
      if (wheel) wheel.getBoundingClientRect();          /* flush so the transition runs */
      var out = reduce ? 0 : Math.round(tr * 2.4);
      setRot(tr, out, 'cubic-bezier(.3,.7,.3,1)');
      setTimeout(function () {
        dialed(digit, immediate);
        busy = false;
        returnWheel(tr);
      }, out + (reduce ? 0 : 90));
    };

    var pointerAngle = function (cx, cy) {
      var r = svg.getBoundingClientRect();
      var mx = r.left + r.width / 2, my = r.top + r.height / 2;
      var dx = cx - mx, dy = cy - my;
      return { a: Math.atan2(dx, -dy) * 180 / Math.PI, r: Math.sqrt(dx * dx + dy * dy) * (300 / r.width) };
    };
    var hitHole = function (cx, cy) {
      var pa = pointerAngle(cx, cy);
      if (pa.r < 62 || pa.r > 134) return null;
      var best = 0, bd = 999, k;
      for (k = 1; k <= 10; k++) {
        var df = Math.abs(norm(pa.a - angOf(k)));
        if (df < bd) { bd = df; best = k; }
      }
      return bd < 16 ? { i: best, a: pa.a } : null;
    };

    svg.addEventListener('touchstart', function (e) {
      var tt = e.touches && e.touches[0];
      if (tt && !busy && hitHole(tt.clientX, tt.clientY)) e.preventDefault();
    }, { passive: false });
    svg.addEventListener('pointerdown', function (e) {
      if (busy || drag) return;
      var h = hitHole(e.clientX, e.clientY);
      if (!h) return;
      drag = { i: h.i, last: h.a, travel: travelOf(h.i), id: e.pointerId };
      rot = 0;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      clearTimeout(resetT);
      say('Pull to the stop...');
      setRot(0, 0);
    });
    svg.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var pa = pointerAngle(e.clientX, e.clientY);
      var df = norm(pa.a - drag.last);
      drag.last = pa.a;
      rot = Math.min(Math.max(rot + df, 0), drag.travel);
      setRot(rot, 0);
    });
    var release = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var dg = drag;
      drag = null;
      if (rot < 6) { rot = 0; setRot(0, 0); autoDial(dg.i === 10 ? 0 : dg.i, false); return; }
      if (rot >= dg.travel - 10) dialed(dg.i === 10 ? 0 : dg.i, false);
      else say('Not far enough. Pull to the stop.');
      returnWheel(rot);
    };
    svg.addEventListener('pointerup', release);
    svg.addEventListener('pointercancel', release);

    $$('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { autoDial(Number(b.getAttribute('data-go')), true); });
    });
  }

  /* failsafe: if reveals never fire, show everything */
  setTimeout(function () {
    if (rvs.some(function (r) { return !r.classList.contains('in') && r.getBoundingClientRect().top < window.innerHeight; })) {
      root.classList.add('show-all');
    }
  }, 3000);
})();
