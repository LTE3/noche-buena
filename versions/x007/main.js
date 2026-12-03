/* Noche Buena x007: the page keeps time. One shared clock drives the arm,
   the flag sequencer, the clave and the section reveals. */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var D = document;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = !!D.getElementById('hero');

  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmt(d, o) {
    try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/New_York' }, o)).format(d); }
    catch (e) { return ''; }
  }

  /* ---------- metronome art ---------- */
  var metroN = 0;
  var metros = [];
  function metroSVG() {
    var n = ++metroN;
    var ticks = '';
    for (var i = 0; i < 10; i++) {
      var y = 62 + i * 17;
      ticks += '<line x1="112" x2="' + (i % 3 === 0 ? 124 : 118) + '" y1="' + y + '" y2="' + y + '" stroke="#F6CE7C" stroke-width="1.6" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 200 300" role="img" aria-label="A metronome ticking">' +
      '<defs>' +
      '<linearGradient id="mb' + n + '" x1="0" x2="1"><stop offset="0" stop-color="#E23A48"/><stop offset=".42" stop-color="#B3111F"/><stop offset="1" stop-color="#5A0914"/></linearGradient>' +
      '<linearGradient id="mg' + n + '" x1="0" x2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".5" stop-color="#E8AD48"/><stop offset="1" stop-color="#A86A1E"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="100" cy="296" rx="78" ry="5" fill="rgba(0,0,0,.4)"/>' +
      '<path d="M46 284 L76 36 Q100 26 124 36 L154 284 Z" fill="url(#mb' + n + ')" stroke="url(#mg' + n + ')" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M80 44 L56 268" stroke="rgba(255,255,255,.22)" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="93" y="50" width="14" height="196" rx="7" fill="#150103" stroke="#7A0C1A" stroke-width="1.5"/>' +
      ticks +
      '<g class="arm" transform="rotate(0 100 250)">' +
      '<rect x="98" y="12" width="4" height="242" rx="2" fill="url(#mg' + n + ')"/>' +
      '<g class="wt" transform="translate(0 100)"><rect x="86" y="0" width="28" height="28" rx="6" fill="url(#mg' + n + ')" stroke="#8A5416" stroke-width="1.5"/><rect x="90" y="4" width="20" height="5" rx="2.5" fill="rgba(255,255,255,.55)"/></g>' +
      '</g>' +
      '<path d="M34 284 H166 a6 6 0 0 1 6 6 V292 a6 6 0 0 1 -6 6 H34 a6 6 0 0 1 -6 -6 V290 a6 6 0 0 1 6 -6 Z" fill="url(#mg' + n + ')" stroke="#8A5416" stroke-width="1.2"/>' +
      '<circle cx="100" cy="250" r="10" fill="url(#mg' + n + ')" stroke="#8A5416" stroke-width="1.5"/><circle cx="100" cy="250" r="4" fill="#5A0914"/>' +
      '</svg>';
  }
  function mountMetros() {
    qa('[data-metro]').forEach(function (box) {
      box.innerHTML = metroSVG();
      var svg = box.querySelector('svg');
      if (svg) metros.push({ arm: svg.querySelector('.arm'), wt: svg.querySelector('.wt') });
    });
  }
  var AMP = 24;
  function setArm(a) {
    var t = 'rotate(' + a.toFixed(2) + ' 100 250)';
    for (var i = 0; i < metros.length; i++) if (metros[i].arm) metros[i].arm.setAttribute('transform', t);
  }
  function setWeight(bpm) {
    var y = 40 + (bpm - 56) / 88 * 150;
    for (var i = 0; i < metros.length; i++) if (metros[i].wt) metros[i].wt.setAttribute('transform', 'translate(0 ' + y.toFixed(1) + ')');
  }

  /* ---------- countdown / status ---------- */
  function state() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return { s: 'before', left: 0 };
    if (now < o) return { s: 'before', left: Math.floor((o - now) / 1000), date: new Date(o) };
    if (!isNaN(c) && now >= c) return { s: 'after', left: 0 };
    return { s: 'open', left: 0 };
  }
  function setCd(k, v) {
    qa('[data-cd="' + k + '"]').forEach(function (e) { var t = pad(v); if (e.textContent !== t) e.textContent = t; });
  }
  var lastStatus = '';
  function renderCountdown() {
    var st = state();
    if (st.s === 'before') {
      var s = st.left;
      setCd('d', Math.floor(s / 86400)); setCd('h', Math.floor(s % 86400 / 3600));
      setCd('m', Math.floor(s % 3600 / 60)); setCd('s', s % 60);
    }
    var txt;
    if (st.s === 'before') {
      var when = fmt(st.date, { weekday: 'long', month: 'long', day: 'numeric' });
      txt = isHome ? 'Opening night, ' + when : 'Opening Night • ' + when;
    } else if (st.s === 'open') txt = 'Now Open';
    else txt = 'See you next Navidad';
    if (txt !== lastStatus) {
      lastStatus = txt;
      qa('[data-status]').forEach(function (e) { e.textContent = txt; });
      qa('[data-cd-wrap]').forEach(function (e) { e.classList.toggle('off', st.s !== 'before'); });
    }
  }

  /* ---------- splash ---------- */
  function splash() {
    mountMetros();
    setWeight(60);
    var cells = qa('[data-cd-wrap] li');
    var lastSec = -1;
    if (RM) {
      setArm(10); renderCountdown();
      setInterval(renderCountdown, 1000);
      return;
    }
    function frame() {
      var t = Date.now();
      setArm(AMP * Math.cos(Math.PI * t / 1000));
      var sec = Math.floor(t / 1000);
      if (sec !== lastSec) {
        lastSec = sec;
        renderCountdown();
        var b = sec % 4;
        for (var i = 0; i < cells.length; i++) cells[i].classList.toggle('beat', i === b);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setInterval(function () { if (D.hidden) renderCountdown(); }, 1000);
  }

  /* ---------- home ---------- */
  function home() {
    var bpm = 96, phase = 0, beatN = -1, soundOn = false, ac = null;
    var clockOn = !RM;
    var flagLis = qa('.flags li');
    var flagNames = qa('.flags img').map(function (i) { return i.getAttribute('alt'); });
    var cap = q('[data-cap]');
    var minis = qa('[data-mini]');
    var claveEls = qa('[data-clave] i');
    var HITS = [0, 3, 6, 10, 12];
    var curStep = -1, lastClave = -1;

    mountMetros();
    renderCountdown();
    setInterval(renderCountdown, 1000);

    claveEls.forEach(function (e, i) { if (HITS.indexOf(i) > -1) e.classList.add('hit'); });

    /* tempo */
    function setBpm(v) {
      bpm = Math.max(56, Math.min(144, Math.round(v)));
      qa('[data-bpm-out]').forEach(function (e) { e.textContent = bpm; });
      qa('[data-bpm]').forEach(function (e) { e.value = bpm; });
      setWeight(bpm);
    }
    setBpm(96);
    qa('[data-bpm]').forEach(function (r) { r.addEventListener('input', function () { setBpm(parseFloat(r.value)); }); });
    var dec = q('[data-bpm-dec]'), inc = q('[data-bpm-inc]'), tap = q('[data-tap]'), snd = q('[data-sound]');
    if (dec) dec.addEventListener('click', function () { setBpm(bpm - 4); });
    if (inc) inc.addEventListener('click', function () { setBpm(bpm + 4); });
    var taps = [];
    if (tap) tap.addEventListener('click', function () {
      var now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
      taps.push(now);
      if (taps.length > 6) taps.shift();
      if (taps.length >= 2) {
        var span = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
        setBpm(60000 / span);
        /* snap the arm to the player's tap so it feels immediate */
        phase = Math.round(phase);
      }
    });
    if (snd) snd.addEventListener('click', function () {
      soundOn = !soundOn;
      snd.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      snd.textContent = soundOn ? 'Click on' : 'Click off';
      if (soundOn) {
        try {
          ac = ac || new (window.AudioContext || window.webkitAudioContext)();
          if (ac.state === 'suspended') ac.resume();
        } catch (e) { soundOn = false; }
      }
    });
    function click(accent) {
      if (!soundOn || !ac) return;
      try {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = 'square'; o.frequency.value = accent ? 1500 : 1000;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.1, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + 0.06);
      } catch (e) { /* ignore */ }
    }

    /* flag sequencer */
    function setStep(i) {
      if (i === curStep || !flagLis.length) return;
      if (flagLis[curStep]) flagLis[curStep].classList.remove('on');
      curStep = i;
      flagLis[i].classList.add('on');
      if (cap) cap.textContent = flagNames[i] || '';
    }
    qa('.flag').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-step'), 10) || 0;
        setStep(i);
        beatN = Math.floor(phase) - 0; /* hold until the next beat advances from here */
        seqBase = i - (Math.floor(phase) % 9);
      });
    });
    var seqBase = 0;

    /* reveal on the beat */
    var pending = [];
    function show(el, delay) {
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      setTimeout(function () { el.style.transitionDelay = ''; }, delay + 900);
    }
    function flush() {
      for (var i = 0; i < pending.length; i++) show(pending[i], i * 70);
      pending = [];
    }
    var targets = qa('[data-r]');
    function observeAll() {
      if (!('IntersectionObserver' in window)) { targets.forEach(function (e) { e.classList.add('in'); }); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          var el = en.target;
          if (!clockOn) { show(el, 0); return; }
          pending.push(el);
          setTimeout(function () { if (!el.classList.contains('in')) { var k = pending.indexOf(el); if (k > -1) pending.splice(k, 1); show(el, 0); } }, 1300);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      targets.forEach(function (e) { io.observe(e); });
    }

    /* hours (note lengths) */
    function parseHour(str) {
      var m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi, out = [], r;
      while ((r = m.exec(str))) {
        var h = parseInt(r[1], 10) % 12;
        if (/pm/i.test(r[3])) h += 12;
        out.push(h + (r[2] ? parseInt(r[2], 10) / 60 : 0));
      }
      return out;
    }
    function renderHours() {
      var ul = q('[data-hours]');
      if (!ul || !NB.hours) return;
      var today = fmt(new Date(), { weekday: 'long' });
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var p = parseHour(h.time), w = 70;
        if (p.length >= 2) { var d = p[1] - p[0]; if (d <= 0) d += 24; w = Math.max(20, Math.min(100, d / 10 * 100)); }
        var li = D.createElement('li');
        li.className = 'hr' + (h.day === today ? ' today' : '');
        li.setAttribute('data-r', '');
        li.innerHTML = '<span class="d"></span><span class="len"><i style="--w:' + w + '%"></i></span><span class="t"></span>';
        li.querySelector('.d').textContent = h.day;
        li.querySelector('.t').textContent = h.time;
        ul.appendChild(li);
      });
      var cl = q('[data-closed]');
      if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    }

    /* wiring: reserve, inquire, location, nav */
    function wire() {
      qa('[data-rlink]').forEach(function (a) { if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl); });
      function soon(a) {
        var c = a.closest('[data-card]'), s = c && c.querySelector('[data-soon]');
        if (s) s.hidden = false;
      }
      qa('[data-rcard]').forEach(function (a) {
        if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl);
        else a.addEventListener('click', function (e) { e.preventDefault(); soon(a); });
      });
      qa('[data-inquire]').forEach(function (a) {
        if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
        if (a.getAttribute('data-inquire') === 'card') a.addEventListener('click', function (e) { e.preventDefault(); soon(a); });
      });
      var v = q('[data-venue]'), ad = q('[data-address]'), ar = q('[data-area]');
      if (v && NB.venue) v.textContent = NB.venue;
      if (ad && NB.address) ad.textContent = NB.address;
      if (ar && NB.area) ar.textContent = NB.area;
      if (NB.mapsQuery) {
        var enc = encodeURIComponent(NB.mapsQuery);
        var ap = q('[data-map="apple"]'), go = q('[data-map="google"]');
        if (ap) { ap.href = 'https://maps.apple.com/?q=' + enc; ap.hidden = false; }
        if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + enc; go.hidden = false; }
      }
      var ig = q('[data-ig]');
      if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

      var burger = q('[data-burger]'), panel = q('[data-panel]');
      function closeMenu() {
        if (!panel || !burger) return;
        panel.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
      }
      if (burger && panel) {
        burger.addEventListener('click', function () {
          var open = panel.hidden;
          panel.hidden = !open;
          burger.setAttribute('aria-expanded', open ? 'true' : 'false');
          burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        qa('a', panel).forEach(function (a) { a.addEventListener('click', closeMenu); });
        D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
        window.addEventListener('resize', function () { if (window.innerWidth >= 900) closeMenu(); });
      }
    }

    renderHours();
    targets = qa('[data-r]');
    wire();
    observeAll();

    /* the clock */
    if (!flagLis.length) return;
    if (RM) {
      setArm(14); setStep(0);
      return;
    }
    var last = performance.now();
    function onBeat(b) {
      D.body.setAttribute('data-b', String(b % 4));
      setStep(((b + seqBase) % 9 + 9) % 9);
      flush();
      click(b % 4 === 0);
    }
    function frame(now) {
      var dt = now - last; last = now;
      if (dt > 250 || dt < 0) dt = 16;
      phase += dt / (60000 / bpm);
      var b = Math.floor(phase);
      if (b !== beatN) { beatN = b; onBeat(b); }
      setArm(AMP * Math.cos(Math.PI * phase));
      var a = AMP * Math.cos(Math.PI * phase);
      for (var i = 0; i < minis.length; i++) minis[i].style.transform = 'rotate(' + a.toFixed(1) + 'deg)';
      if (claveEls.length) {
        var s = Math.floor(phase * 4) % 16;
        if (s !== lastClave) {
          if (claveEls[lastClave]) claveEls[lastClave].classList.remove('cur');
          claveEls[s].classList.add('cur');
          lastClave = s;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    D.addEventListener('visibilitychange', function () { last = performance.now(); });
  }

  if (isHome) home(); else splash();
})();
