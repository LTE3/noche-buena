/* Noche Buena x004: boombox. Countdown, reveals, reserve wiring, and the beat engine
   (speakers thump, gold equaliser bars and the flags ride the music; tap play for a tiny dembow). */
(function () {
  'use strict';
  clearTimeout(window.__nbT);
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) return;
    var wraps = $$('[data-cd-wrap]'), lines = $$('[data-cd-line]'), labels = $$('[data-cd-label]'), chips = $$('[data-status]');
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = $$('[data-cd="' + k + '"]'); });
    var dateText = '';
    try {
      dateText = open.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { dateText = open.toDateString(); }
    function put(list, txt) { list.forEach(function (el) { el.textContent = txt; }); }
    function tick() {
      var now = Date.now(), t;
      if (now < open.getTime()) {
        t = Math.floor((open.getTime() - now) / 1000);
        put(parts.d, pad(Math.floor(t / 86400))); put(parts.h, pad(Math.floor(t % 86400 / 3600)));
        put(parts.m, pad(Math.floor(t % 3600 / 60))); put(parts.s, pad(t % 60));
        wraps.forEach(function (w) { w.hidden = false; });
        put(labels, 'Opening Night'); put(lines, dateText);
        put(chips, 'Opens in ' + Math.floor(t / 86400) + 'd');
      } else {
        wraps.forEach(function (w) { w.hidden = true; });
        var over = !isNaN(close.getTime()) && now >= close.getTime();
        put(labels, over ? 'See you next Navidad' : 'Now Open');
        put(lines, over ? '' : 'Feliz Navidad, la casa is open');
        put(chips, over ? 'See you next Navidad' : 'Now Open');
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- reserve buttons ---------- */
  function initReserve() {
    function scrollToReserve() { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    function showSoon(a) {
      var card = a.closest('[data-card]'), m = card && $('[data-soon]', card);
      if (m) { m.hidden = false; } else { scrollToReserve(); }
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else a.addEventListener('click', function (e) { if (a.closest('[data-card]')) { e.preventDefault(); showSoon(a); } else { e.preventDefault(); scrollToReserve(); } });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      else a.addEventListener('click', function (e) { e.preventDefault(); if (a.closest('[data-card]')) showSoon(a); else scrollToReserve(); });
    });
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
        maps.hidden = false;
      } else maps.hidden = true;
    }
    $$('[data-venue]').forEach(function (el) { el.textContent = NB.venue || ''; });
    $$('[data-area]').forEach(function (el) { el.textContent = NB.area || ''; });
    $$('[data-address]').forEach(function (el) { el.textContent = NB.address || ''; });
    $$('[data-closed]').forEach(function (el) { if (NB.closedLine) el.textContent = NB.closedLine; });
    $$('[data-ig]').forEach(function (a) { if (NB.instagram) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; } else a.hidden = true; });
  }

  /* ---------- hours as level bars ---------- */
  function initHours() {
    var ul = $('[data-hours]');
    if (!ul || !NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) {}
    function dur(s) {
      var m = /(\d+)(?::\d+)?\s*(AM|PM)\s*[^\dA-Za-z]+\s*(\d+)(?::\d+)?\s*(AM|PM)/i.exec(s);
      if (!m) return 8;
      var a = +m[1] % 12 + (/pm/i.test(m[2]) ? 12 : 0), b = +m[3] % 12 + (/pm/i.test(m[4]) ? 12 : 0);
      var d = b - a; if (d <= 0) d += 24; return d;
    }
    ul.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      if (h.day === today) li.className = 'today';
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day.slice(0, 3);
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      var b = document.createElement('span'); b.className = 'bar'; var i = document.createElement('i');
      i.style.setProperty('--w', Math.min(1, dur(h.time) / 10).toFixed(2)); b.appendChild(i);
      li.appendChild(d); li.appendChild(t); li.appendChild(b); ul.appendChild(li);
    });
  }

  /* ---------- reveals + active deck key ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      els.forEach(function (e) { io.observe(e); });
    }
    var keys = $$('.deck a[href^="#"]');
    if (keys.length && 'IntersectionObserver' in window) {
      var map = {};
      keys.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && map[e.target.id]) { keys.forEach(function (k) { k.classList.remove('on'); }); map[e.target.id].classList.add('on'); }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
    }
  }

  /* ---------- beat engine ---------- */
  var BPM = 96, BEAT = 60 / BPM;
  var actx = null, playing = false, startAt = 0, nextT = 0, step = 0, timer = 0, noiseBuf = null, master = null;
  var cones = $$('[data-cone]'), eqWrap = $('[data-eq]'), bars = [];
  var flagLis = $$('[data-flags] li');
  var flagParts = flagLis.map(function (li) { return { img: $('img', li), bar: $('.b', li) }; });
  if (eqWrap) {
    for (var n = 0; n < 26; n++) { var i = document.createElement('i'); eqWrap.appendChild(i); bars.push(i); }
  }
  var playBtn = $('[data-play]'), playLabel = $('[data-play-label]');

  function ensureCtx() {
    if (actx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      actx = new AC();
      master = actx.createGain(); master.gain.value = 0.55; master.connect(actx.destination);
      var len = actx.sampleRate * 0.3, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
      for (var k = 0; k < len; k++) d[k] = Math.random() * 2 - 1;
      noiseBuf = buf;
    } catch (e) { actx = null; return false; }
    return true;
  }
  function kick(t) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.95, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.36);
  }
  function hiss(t, dur, vol, hp) {
    var s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  function conga(t) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(210, t + 0.1);
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.16);
  }
  function schedule(s, t) {
    if (s % 4 === 0) kick(t);
    if (s === 3 || s === 6 || s === 11 || s === 14) hiss(t, 0.14, 0.32, 1500);
    if (s % 2 === 1) hiss(t, 0.04, 0.1, 7000);
    if (s === 2 || s === 10 || s === 15) conga(t);
  }
  function pump() {
    while (nextT < actx.currentTime + 0.14) { schedule(step, nextT); nextT += BEAT / 4; step = (step + 1) % 16; }
  }
  function setPlaying(on) {
    if (on) {
      if (!ensureCtx()) return;
      if (actx.state === 'suspended' && actx.resume) actx.resume();
      playing = true; step = 0; nextT = actx.currentTime + 0.08; startAt = nextT;
      clearInterval(timer); timer = setInterval(pump, 25); pump();
    } else {
      playing = false; clearInterval(timer);
    }
    if (playBtn) playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (playLabel) playLabel.textContent = playing ? 'Stop' : 'Hit play';
  }
  if (playBtn) playBtn.addEventListener('click', function () { setPlaying(!playing); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) setPlaying(false); });

  function clock() { return playing && actx ? Math.max(0, actx.currentTime - startAt) : performance.now() / 1000; }
  function frame() {
    if (document.hidden) { raf = requestAnimationFrame(frame); return; }
    var t = clock(), ph = (t / BEAT) % 1, kk = Math.exp(-4.2 * ph), amp = playing ? 1 : 0.55, c;
    var sc = 1 + amp * 0.07 * kk, cs = 'scale(' + sc.toFixed(3) + ')';
    for (c = 0; c < cones.length; c++) cones[c].style.transform = cs;
    var lvl = function (idx, N) {
      var v = 0.3 + amp * (0.34 * kk * (0.65 + 0.35 * Math.sin(idx * 1.9 + 1)) + 0.26 * (0.5 + 0.5 * Math.sin(t * (2.3 + idx * 0.41) + idx * 1.3)));
      return Math.max(0.18, Math.min(1, v));
    };
    for (c = 0; c < bars.length; c++) bars[c].style.transform = 'scaleY(' + lvl(c, bars.length).toFixed(3) + ')';
    for (c = 0; c < flagParts.length; c++) {
      var h = lvl(c + 3, 9), p = flagParts[c];
      if (p.bar) p.bar.style.transform = 'scaleY(' + h.toFixed(3) + ')';
      if (p.img) p.img.style.transform = 'translateY(' + ((h - 1) * 60).toFixed(1) + 'px)';
    }
    raf = requestAnimationFrame(frame);
  }
  var raf = 0;
  if (!reduce && (cones.length || bars.length || flagParts.length)) raf = requestAnimationFrame(frame);

  initCountdown(); initReserve(); initHours(); initReveal();
})();
