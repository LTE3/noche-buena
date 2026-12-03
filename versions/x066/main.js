(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NY = 'America/New_York';

  /* ---------- countdown ---------- */
  function initCountdown() {
    var cd = $('[data-cd]'), msg = $('[data-cd-msg]'), dateEl = $('[data-cd-date]'), label = $('[data-cd-label]');
    if (!cd) return;
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var units = {};
    $$('[data-u]', cd).forEach(function (el) { units[el.getAttribute('data-u')] = el; });
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function set(k, v) { if (units[k]) units[k].textContent = pad(v); }
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = 'Doors open ' + new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function tick() {
      var now = Date.now();
      if (!isNaN(open) && now < open) {
        var d = Math.floor((open - now) / 1000);
        set('d', Math.floor(d / 86400)); set('h', Math.floor(d % 86400 / 3600)); set('m', Math.floor(d % 3600 / 60)); set('s', d % 60);
        cd.hidden = false; if (msg) msg.hidden = true;
      } else {
        cd.hidden = true;
        if (label) label.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open'; }
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- hours ---------- */
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours) return;
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: NY, weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'l'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      if (h.day === today) {
        li.className = 'today';
        var p = document.createElement('span'); p.className = 'pill'; p.textContent = 'Today'; li.appendChild(p);
      }
      list.appendChild(li);
    });
    var c = $('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;
  }

  /* ---------- reserve buttons, inquire, maps, package ---------- */
  function initActions() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      a.setAttribute('href', url ? url : '#reserve');
      if (!url && a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var box = a.parentNode.querySelector('.soon');
          if (box) box.hidden = false;
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      a.setAttribute('href', NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '#reserve');
    });
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery);
        var am = $('[data-apple]', maps), gm = $('[data-google]', maps);
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      } else { maps.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; } }
    $$('[data-venue]').forEach(function (el) { el.textContent = NB.venue || ''; });
    $$('[data-address]').forEach(function (el) { el.textContent = NB.address || ''; });
    $$('[data-area]').forEach(function (el) { el.textContent = NB.area || ''; });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; pk.appendChild(li); });
    }
  }

  /* ---------- reveals; portholes open their dead-lights ---------- */
  function initReveal() {
    var els = $$('.rv');
    var phs = $$('.ph');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      phs.forEach(function (e) { e.classList.add('open'); });
      return;
    }
    els.forEach(function (el, i) { el.style.setProperty('--d', ((i % 4) * 70) + 'ms'); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    var po = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('open'); po.unobserve(x.target); } });
    }, { threshold: 0.4 });
    phs.forEach(function (e) { po.observe(e); });
    setTimeout(function () { phs.forEach(function (e) { e.classList.add('open'); }); }, 6000);
  }

  /* ---------- porthole nav scrollspy ---------- */
  function initSpy() {
    var nps = $$('.np[data-sec]');
    if (!nps.length) return;
    var secs = nps.map(function (a) { return document.getElementById(a.getAttribute('data-sec')); });
    var raf = 0;
    function update() {
      raf = 0;
      var y = window.scrollY + window.innerHeight * 0.35;
      var cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top + window.scrollY <= y) cur = i; });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 6) cur = secs.length - 1;
      nps.forEach(function (a, i) {
        a.classList.toggle('on', i === cur);
        if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- the steam whistle ---------- */
  function initHorn() {
    var horns = $$('[data-horn]');
    if (!horns.length) return;
    var ctx = null;
    var timer = 0;
    function blast() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        var t = ctx.currentTime;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.12);
        g.gain.setValueAtTime(0.16, t + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        g.connect(ctx.destination);
        [98, 123.5, 147].forEach(function (f) {
          var o = ctx.createOscillator();
          o.type = 'sawtooth';
          o.frequency.value = f;
          var lp = ctx.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 520;
          o.connect(lp); lp.connect(g);
          o.start(t); o.stop(t + 1.55);
        });
      } catch (e) { /* sound is optional */ }
    }
    horns.forEach(function (h) {
      h.addEventListener('click', function () {
        var host = h.closest('[data-ship]') || h.parentNode;
        var bub = $('.bubble', host), hint = $('.hint', host);
        host.classList.remove('toot');
        void host.offsetWidth;
        host.classList.add('toot');
        if (bub) bub.classList.add('on');
        if (hint) hint.classList.add('gone');
        blast();
        clearTimeout(timer);
        timer = setTimeout(function () {
          host.classList.remove('toot');
          if (bub) bub.classList.remove('on');
        }, 1900);
      });
    });
  }

  initHours();
  initActions();
  initCountdown();
  initReveal();
  initSpy();
  initHorn();
})();
