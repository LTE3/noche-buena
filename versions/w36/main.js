/* Noche Buena w36: the after-dinner coffee. Shared by splash and home. */
(function () {
  'use strict';
  window.__nbOk = 1;
  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- countdown / status ---------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    var lines = $$('[data-cd-line]');
    if (!wrap && !lines.length) return;
    var open = new Date(NB.openingDate || '').getTime();
    var close = new Date(NB.closingDate || '').getTime();
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var dateText = '';
    try {
      dateText = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
    } catch (e) { dateText = ''; }
    function setLines(t) { lines.forEach(function (l) { l.textContent = t; }); }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { if (wrap) wrap.hidden = true; setLines(''); return; }
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        if (wrap) wrap.hidden = false;
        if (cells.d) cells.d.textContent = pad(Math.floor(s / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(s % 60);
        setLines(dateText ? 'Opens ' + dateText : 'Opening night is coming');
      } else if (isNaN(close) || now < close) {
        if (wrap) wrap.hidden = true;
        setLines('Now Open');
      } else {
        if (wrap) wrap.hidden = true;
        setLines('See you next Navidad');
      }
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { clearInterval(timer); timer = 0; }
      else if (!timer) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- splash: steam puff, ripple-to-enter ---------- */
  function initSplash() {
    var pot = $('#potBtn');
    if (pot) pot.addEventListener('click', function () {
      pot.classList.remove('puff');
      void pot.offsetWidth;
      pot.classList.add('puff');
      setTimeout(function () { pot.classList.remove('puff'); }, 2500);
    });
    var enter = $('#enter'), rip = $('#ripple');
    if (enter && rip && !reduce) {
      enter.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var href = enter.getAttribute('href');
        var r = enter.getBoundingClientRect();
        var x = e.clientX || (r.left + r.width / 2);
        var y = e.clientY || (r.top + r.height / 2);
        rip.style.setProperty('--x', x + 'px');
        rip.style.setProperty('--y', y + 'px');
        rip.classList.add('go');
        void rip.offsetWidth;
        setTimeout(function () { window.location.href = href; }, 750);
      });
      window.addEventListener('pageshow', function (e) { if (e.persisted) rip.classList.remove('go'); });
    }
  }

  /* ---------- nav ---------- */
  function initNav() {
    var btn = $('#menuBtn'), panel = $('#menuPanel');
    if (!btn || !panel) return;
    function set(openIt) {
      panel.hidden = !openIt;
      btn.setAttribute('aria-expanded', openIt ? 'true' : 'false');
      btn.setAttribute('aria-label', openIt ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  }

  /* ---------- facts from config ---------- */
  function showSoon(a) {
    var scope = a.closest('.napkin') || a.parentNode;
    var note = $('[data-soon]', scope);
    if (note) note.hidden = false;
  }
  function initFacts() {
    var hasUrl = !!NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      var inCard = a.getAttribute('data-reserve') === 'card';
      if (hasUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (inCard) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      if (a.closest('#reserve')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });

    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var d = doc.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var dots = doc.createElement('i'); dots.className = 'dots';
        var t = doc.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;

    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), go = $('[data-google]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.textContent = '@' + NB.instagram; ig.hidden = false; }
  }

  /* ---------- saucers: tap names the nation ---------- */
  function initSaucers() {
    var who = $('#who');
    var all = $$('.saucer');
    all.forEach(function (s) {
      s.addEventListener('click', function () {
        all.forEach(function (o) { if (o !== s) { o.classList.remove('on'); o.setAttribute('aria-pressed', 'false'); } });
        s.classList.add('on');
        s.setAttribute('aria-pressed', 'true');
        if (who) who.textContent = s.getAttribute('data-name') || '';
        s.classList.remove('clink');
        void s.offsetWidth;
        s.classList.add('clink');
        setTimeout(function () { s.classList.remove('clink'); }, 600);
      });
    });
  }

  /* ---------- cups: tap to stir ---------- */
  function initCups() {
    $$('.cup').forEach(function (c) {
      var t = 0;
      c.addEventListener('click', function () {
        c.classList.remove('stir');
        void c.offsetWidth;
        c.classList.add('stir');
        clearTimeout(t);
        t = setTimeout(function () { c.classList.remove('stir'); }, 2400);
      });
    });
  }

  /* ---------- scroll reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- signature: pot tilts, coffee fills the cup with scroll ---------- */
  function initPour() {
    var scene = $('#pourScene'), about = $('#about');
    var liquid = $('#liquid'), stream = $('#stream'), potG = $('#potG'), btn = $('#pourBtn');
    if (!scene || !about || !liquid || !stream) return;
    var RANGE = 72, SURF = 172, TILT = 24, CX = 217;
    var PX = 100, PY = 200, TX = 70, TY = -132; /* spout tip offset from pivot */
    var level = 0, tilt = 0, forceUntil = 0, visible = false, raf = 0;

    function apply(pouring) {
      liquid.setAttribute('transform', 'translate(0,' + ((1 - level) * RANGE).toFixed(1) + ')');
      if (potG) potG.setAttribute('transform', 'rotate(' + tilt.toFixed(1) + ' ' + PX + ' ' + PY + ')');
      var th = tilt * Math.PI / 180;
      var tipX = PX + TX * Math.cos(th) - TY * Math.sin(th);
      var tipY = PY + TX * Math.sin(th) + TY * Math.cos(th);
      var surf = SURF + (1 - level) * RANGE;
      var on = pouring && tilt > TILT * 0.7;
      stream.setAttribute('x', (tipX - 2.5).toFixed(1));
      stream.setAttribute('y', tipY.toFixed(1));
      stream.setAttribute('height', Math.max(4, surf - tipY).toFixed(1));
      stream.classList.toggle('on', on);
      scene.classList.toggle('full', level > 0.9);
    }
    function target(now) {
      if (now < forceUntil) return 1;
      var r = about.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      return clamp((vh * 0.8 - r.top) / (r.height * 0.8), 0, 1);
    }
    function frame(now) {
      raf = 0;
      var t = target(now);
      var diff = t - level;
      var pouring = false;
      if (Math.abs(diff) < 0.003) level = t;
      else { level += diff * 0.07; pouring = diff > 0; }
      tilt += ((pouring ? TILT : 0) - tilt) * 0.12;
      if (Math.abs(tilt) < 0.05) tilt = 0;
      apply(pouring);
      var busy = pouring || tilt > 0.1;
      if (visible && !doc.hidden && busy) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !doc.hidden) raf = requestAnimationFrame(frame); }

    if (reduce) {
      level = 1; tilt = 0; apply(false);
      if (btn) btn.addEventListener('click', function () { level = level > 0.9 ? 0.3 : 1; apply(false); });
      return;
    }
    if (btn) btn.addEventListener('click', function () {
      if (level > 0.9) level = 0.08;
      forceUntil = performance.now() + 3200;
      visible = true;
      start();
    });
    var svg = $('svg', scene);
    if (svg) svg.addEventListener('click', function () { if (btn) btn.click(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '10% 0px' }).observe(scene);
    } else { visible = true; start(); }
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) start(); });
    window.addEventListener('scroll', start, { passive: true });
    apply(false);
  }

  function boot() {
    initCountdown();
    initSplash();
    initNav();
    initFacts();
    initSaucers();
    initCups();
    initReveal();
    initPour();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
