/* Noche Buena x083: glassblowing */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { var e = $(sel); if (e && v) e.textContent = v; }

  /* reserve + inquire links */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
  });

  /* countdown */
  var clock = $('[data-cd-clock]');
  if (clock) {
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var nd = $('[data-cd-d]'), nh = $('[data-cd-h]'), nm = $('[data-cd-m]'), ns = $('[data-cd-s]');
    var msg = $('[data-cd-msg]'), label0 = $('[data-cd-label]'), dateEl = $('[data-open-date]');
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
      } catch (e) { dateEl.textContent = ''; }
    }
    var tick = function () {
      var now = Date.now();
      if (isNaN(open)) return;
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        if (nd) nd.textContent = pad(Math.floor(t / 86400));
        if (nh) nh.textContent = pad(Math.floor(t % 86400 / 3600));
        if (nm) nm.textContent = pad(Math.floor(t % 3600 / 60));
        if (ns) ns.textContent = pad(t % 60);
      } else {
        clock.hidden = true;
        if (label0) label0.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = (!isNaN(close) && now > close) ? 'See you next Navidad' : 'Now Open'; }
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* hours + location */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('span'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine);
  setText('[data-venue]', NB.venue);
  setText('[data-address]', NB.address);
  setText('[data-area]', NB.area);
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var mw = $('[data-map]'), ap = $('[data-apple]'), gg = $('[data-google]');
    if (mw && ap && gg) {
      ap.href = 'https://maps.apple.com/?q=' + q;
      gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mw.hidden = false;
    }
  }
  if (NB.instagram) {
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* nav */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(o) {
    if (!burger || !menu) return;
    menu.hidden = !o;
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* reveals */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* flag ornaments (home) */
  var cap = $('[data-orncap]');
  if (cap) {
    var def = cap.getAttribute('data-default') || cap.textContent;
    var tm = 0;
    $$('.orn').forEach(function (o) {
      o.addEventListener('click', function () {
        o.classList.remove('swing'); void o.offsetWidth; o.classList.add('swing');
        cap.textContent = o.getAttribute('data-name') || '';
        cap.classList.add('pick');
        clearTimeout(tm);
        tm = setTimeout(function () { cap.textContent = def; cap.classList.remove('pick'); }, 2600);
      });
    });
  }

  /* signature: hold to blow the glass */
  var forge = $('[data-forge]'), blow = $('[data-blow]'), bs = $('[data-blobscale]'), capG = $('[data-cap]'), label = $('[data-label]');
  if (forge && blow && bs) {
    var MAX = 3.1;
    var s = 1, heat = 0.85, held = false, raf = 0, last = 0, t = 0, lastLabel = '', touched = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var setLabel = function (x) { if (label && x !== lastLabel) { label.textContent = x; lastLabel = x; } };
    var render = function () {
      var wob = (held && !reduce) ? Math.sin(t * 9) * 0.025 : 0;
      var sx = s * (1 + wob), sy = s * (1 - wob + (s > 1.8 ? 0.05 : 0));
      bs.setAttribute('transform', 'scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ')');
      if (capG) capG.setAttribute('transform', 'translate(0 ' + (-34 * sy + 4).toFixed(1) + ')');
      forge.style.setProperty('--heat', heat.toFixed(3));
      forge.style.setProperty('--s', s.toFixed(3));
    };
    var frame = function (ts) {
      raf = 0;
      var dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
      last = ts; t += dt;
      if (held) {
        heat = Math.min(1, heat + dt * 1.4);
        s = Math.min(MAX, s + dt * 0.8 * (0.5 + heat * 0.5));
      } else {
        heat = Math.max(0, heat - dt * 0.16);
      }
      var done = s >= 2.2 && !held && heat < 0.4;
      forge.classList.toggle('done', done);
      if (held) setLabel(s >= MAX - 0.02 ? 'Perfect. Let it cool' : 'Blowing... keep going');
      else if (done) setLabel('Un adorno para la casa');
      else if (heat > 0.4) setLabel('Cooling...');
      else setLabel('Hold to reheat and blow');
      render();
      if (held || heat > 0.001) raf = requestAnimationFrame(frame);
    };
    var start = function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    var press = function () { held = true; if (!touched) { touched = true; forge.classList.add('touched'); } if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} } start(); };
    var release = function () { held = false; start(); };
    blow.addEventListener('pointerdown', function (e) {
      try { blow.setPointerCapture(e.pointerId); } catch (err) {}
      press();
    });
    blow.addEventListener('pointerup', release);
    blow.addEventListener('pointercancel', release);
    blow.addEventListener('lostpointercapture', release);
    blow.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    blow.addEventListener('keydown', function (e) {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); }
    });
    blow.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { held = false; } });
    render();
  }

  root.classList.add('ready');
})();
