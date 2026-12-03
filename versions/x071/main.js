(function () {
  'use strict';
  var D = document, NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function nyFmt(d, o) { try { return d.toLocaleString('en-US', Object.assign({ timeZone: 'America/New_York' }, o)); } catch (e) { return ''; } }

  /* ---------- countdown ---------- */
  (function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var wrap = q('[data-cdwrap]'), status = q('[data-status]');
    var el = { d: q('[data-cd="d"]'), h: q('[data-cd="h"]'), m: q('[data-cd="m"]'), s: q('[data-cd="s"]') };
    if (!status && !wrap) return;
    var timer = null;
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime())) { if (wrap) wrap.hidden = true; return; }
      if (now < open.getTime()) {
        var t = Math.floor((open.getTime() - now) / 1000);
        if (el.d) el.d.textContent = Math.floor(t / 86400);
        if (el.h) el.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (el.m) el.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (el.s) el.s.textContent = pad(t % 60);
        if (wrap) wrap.hidden = false;
        if (status) status.textContent = 'Opening night: ' + nyFmt(open, { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + nyFmt(open, { hour: 'numeric', minute: '2-digit' });
      } else if (!isNaN(close.getTime()) && now < close.getTime()) {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'Now Open';
      } else {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'See you next Navidad';
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    D.addEventListener('visibilitychange', function () { D.hidden ? stop() : start(); });
    start();
  })();

  /* ---------- hours ---------- */
  (function () {
    var box = q('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      var today = nyFmt(new Date(), { weekday: 'long' });
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = D.createElement('li');
        if (h.day === today) li.className = 'today';
        li.innerHTML = '<span class="day"></span><span class="time"></span>';
        li.firstChild.textContent = h.day;
        li.lastChild.textContent = h.time;
        box.appendChild(li);
      });
    }
    var c = q('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;
  })();

  /* ---------- reserve, inquire, location bits ---------- */
  qa('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
    else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.plate'), s = card && q('.soon', card);
        if (s) { e.preventDefault(); s.hidden = false; }
      });
    }
  });
  qa('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
    else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.plate, .pane'), s = card && q('.soon', card);
        e.preventDefault();
        if (s) s.hidden = false;
      });
    }
  });
  (function () {
    var v = q('[data-venue]'), ad = q('[data-address]'), ar = q('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ad && NB.address) ad.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var m = q('[data-maps]');
    if (m) {
      if (NB.mapsQuery) {
        var enc = encodeURIComponent(NB.mapsQuery);
        var a = q('[data-map="apple"]', m), g = q('[data-map="google"]', m);
        if (a) a.href = 'https://maps.apple.com/?q=' + enc;
        if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
        m.hidden = false;
      } else m.hidden = true;
    }
    var ig = q('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true; }
    var pk = q('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = D.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
  })();

  /* ---------- nav ---------- */
  (function () {
    var bar = q('[data-bar]'), btn = q('[data-nav-btn]');
    if (!bar || !btn) return;
    function set(o) { bar.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    qa('[data-nav-panel] a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- reveal ---------- */
  (function () {
    var els = qa('[data-r]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- SIGNATURE: roll the ink, press the paper, pull the print ---------- */
  (function () {
    var stage = q('[data-stage]');
    if (!stage) return;
    var roller = q('[data-roller]', stage), win = q('[data-inkwin]', stage), inn = q('[data-inkin]', stage);
    var hint = q('[data-hint]'), again = q('[data-again]');
    if (!roller || !win || !inn) { stage.setAttribute('data-state', 'pulled'); return; }
    var RW = 44, p = 0, state = 'idle', busy = false, autoT = null, raf = 0;

    function say(t) { if (hint) hint.textContent = t; }
    function render() {
      var W = stage.clientWidth, x = p * Math.max(0, W - RW), rev = x + RW;
      roller.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
      win.style.transform = 'translateX(' + (rev - W).toFixed(1) + 'px)';
      inn.style.transform = 'translateX(' + (W - rev).toFixed(1) + 'px)';
    }
    function setState(s) {
      state = s; stage.setAttribute('data-state', s);
      if (again) again.hidden = (s !== 'pulled');
    }
    function complete() {
      if (state !== 'idle') return;
      p = 1; render(); setState('down');
      say('Pressing the paper...');
      setTimeout(function () { setState('pulled'); say('Pulled by hand, just for you.'); }, reduce ? 0 : 520);
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function autoRoll() {
      if (state !== 'idle' || busy) return;
      busy = true; clearTimeout(autoT);
      var from = p, dur = 1100 * (1 - p) + 150, t0 = 0;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        p = from + (1 - from) * ease(k); render();
        if (k < 1) raf = requestAnimationFrame(step); else { busy = false; complete(); }
      }
      raf = requestAnimationFrame(step);
    }
    function reset() {
      cancelAnimationFrame(raf); busy = false; p = 0; render();
      setState('idle'); say('Drag the roller across the block, or tap to roll');
    }

    if (reduce) { p = 1; render(); setState('pulled'); say('Pulled by hand, just for you.'); }
    else {
      render(); setState('idle'); say('Drag the roller across the block, or tap to roll');
      autoT = setTimeout(autoRoll, 1700);
      var down = false, moved = false, sx = 0;
      function setP(e) {
        var r = stage.getBoundingClientRect(), W = r.width;
        p = Math.max(0, Math.min(1, (e.clientX - r.left - RW / 2) / Math.max(1, W - RW)));
        render();
      }
      stage.addEventListener('pointerdown', function (e) {
        if (state !== 'idle' || busy) return;
        down = true; moved = false; sx = e.clientX; clearTimeout(autoT);
        try { stage.setPointerCapture(e.pointerId); } catch (x) {}
      });
      stage.addEventListener('pointermove', function (e) {
        if (!down || state !== 'idle' || busy) return;
        if (!moved && Math.abs(e.clientX - sx) > 6) moved = true;
        if (moved) setP(e);
      });
      function up() {
        if (!down) return; down = false;
        if (!moved) autoRoll();
        else if (p > 0.96) complete();
      }
      stage.addEventListener('pointerup', up);
      stage.addEventListener('pointercancel', function () { down = false; });
      roller.addEventListener('click', function () { clearTimeout(autoT); autoRoll(); });
      roller.style.pointerEvents = 'none';
      if (again) again.addEventListener('click', function () { reset(); });
      window.addEventListener('resize', render);
    }
  })();

  window.__nbOk = 1;
})();
