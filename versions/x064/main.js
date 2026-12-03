(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- menu ---------- */
  function initMenu() {
    var b = $('.burger'), m = $('.menu');
    if (!b || !m) return;
    function set(o) { b.setAttribute('aria-expanded', o ? 'true' : 'false'); m.classList.toggle('open', o); }
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    els.forEach(function (el, i) { el.style.setProperty('--d', ((i % 4) * 70) + 'ms'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- the gondola on the cable ---------- */
  function initRail() {
    var rail = $('[data-rail]'), car = $('[data-car]'), cab = $('[data-cab]'), tip = $('[data-tip]');
    if (!rail || !car || !cab) return;
    var ids = ['hero', 'about', 'reserve', 'hours', 'location'];
    var secs = ids.map(function (i) { return document.getElementById(i); });
    var sts = ids.map(function (i) { return $('[data-st="' + i + '"]'); });
    if (secs.some(function (s) { return !s; })) return;
    var PT = 22, PB = 60, n = ids.length;
    var tops = [], H = 1, ang = 0, av = 0, lastY = window.scrollY, raf = 0, cur = -1, tipT = 0, pos = 0, tgt = 0;

    function layout() {
      tops = secs.map(function (s) { return s.getBoundingClientRect().top + window.scrollY; });
      H = Math.max(40, rail.clientHeight - PT - PB);
      sts.forEach(function (s, i) { if (s) s.style.top = (PT + (1 - i / (n - 1)) * H) + 'px'; });
    }
    function target() {
      var y = window.scrollY + window.innerHeight * 0.4;
      var docH = document.documentElement.scrollHeight;
      if (window.scrollY + window.innerHeight >= docH - 6) return 1;
      if (y <= tops[0]) return 0;
      for (var i = 0; i < n - 1; i++) {
        if (y < tops[i + 1]) return (i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i])) / (n - 1);
      }
      return 1;
    }
    function frame() {
      raf = 0;
      var y = window.scrollY, dy = y - lastY; lastY = y;
      tgt = target();
      pos += (tgt - pos) * (reduce ? 1 : 0.22);
      if (Math.abs(tgt - pos) < 0.0005) pos = tgt;
      if (!reduce) {
        av += Math.max(-40, Math.min(40, dy)) * 0.045;
        av += -ang * 0.06; av *= 0.93; ang += av;
        ang = Math.max(-16, Math.min(16, ang));
      }
      car.style.transform = 'translate3d(0,' + (PT + (1 - pos) * H - 5).toFixed(1) + 'px,0)';
      cab.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      var idx = Math.round(pos * (n - 1));
      if (idx !== cur) {
        cur = idx;
        sts.forEach(function (s, i) { if (s) s.classList.toggle('on', i === idx); });
        if (tip && sts[idx]) {
          tip.textContent = sts[idx].getAttribute('data-name') || '';
          tip.classList.add('on');
          clearTimeout(tipT);
          tipT = setTimeout(function () { tip.classList.remove('on'); }, 1500);
        }
      }
      if (Math.abs(tgt - pos) > 0.0005 || Math.abs(av) > 0.05 || Math.abs(ang) > 0.05) schedule();
    }
    function schedule() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
    layout();
    pos = target(); lastY = window.scrollY;
    cur = -1; frame();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', function () { layout(); schedule(); });
    window.addEventListener('load', function () { layout(); schedule(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) schedule(); });
    setTimeout(function () { layout(); schedule(); }, 800);
  }

  initCountdown();
  initHours();
  initActions();
  initMenu();
  initReveal();
  initRail();
})();
