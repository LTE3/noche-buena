/* Noche Buena v25: countdown, nav, reveals, cinnamon dust, the pouring bottle, swinging tags. */
(function () {
  'use strict';
  var NB = window.NB || {};
  if (window.__nbFail) { clearTimeout(window.__nbFail); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- countdown and status ---------- */
  safe(function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) { return; }
    var cd = $('[data-countdown]'), lab = $('[data-cd-label]'), od = $('[data-open-date]');
    var statuses = $$('[data-status]');
    var v = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var timer = null;
    function fmt(d) {
      try {
        return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
      } catch (e) { return d.toDateString(); }
    }
    function put(el, t) { if (el) { el.textContent = t; } }
    function tick() {
      var now = new Date();
      var text;
      if (now < open) {
        var s = Math.max(0, Math.floor((open - now) / 1000));
        put(v.d, pad(Math.floor(s / 86400)));
        put(v.h, pad(Math.floor(s % 86400 / 3600)));
        put(v.m, pad(Math.floor(s % 3600 / 60)));
        put(v.s, pad(s % 60));
        if (cd) { cd.hidden = false; }
        put(lab, 'Opening Night');
        put(od, fmt(open));
        text = 'Opening night: ' + fmt(open);
      } else if (isNaN(close.getTime()) || now < close) {
        if (cd) { cd.hidden = true; }
        put(lab, 'Now Open');
        put(od, 'Feliz Navidad, la casa is open.');
        text = 'Now Open';
      } else {
        if (cd) { cd.hidden = true; }
        put(lab, 'See you next Navidad');
        put(od, '');
        text = 'See you next Navidad';
      }
      statuses.forEach(function (el) { el.textContent = text; });
    }
    function start() { tick(); if (!timer) { timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
    start();
  });

  /* ---------- cinnamon dust on tap ---------- */
  safe(function () {
    var layer = $('.dust');
    if (!layer || reduce || !layer.animate) { return; }
    var colors = ['#7A3E1E', '#9A5530', '#B07A4E', '#C98B5A', '#5B2E1A', '#E2C79B'];
    function burst(x, y) {
      var n = 16;
      for (var i = 0; i < n; i++) {
        var p = document.createElement('span');
        var size = 2 + Math.random() * 3;
        p.className = 'speck';
        p.style.width = p.style.height = size + 'px';
        p.style.background = colors[(Math.random() * colors.length) | 0];
        layer.appendChild(p);
        var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        var d = 24 + Math.random() * 56;
        var dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        var anim = p.animate([
          { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 1 },
          { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px)', opacity: 1, offset: 0.4 },
          { transform: 'translate(' + (x + dx * 1.2) + 'px,' + (y + dy + 46 + Math.random() * 30) + 'px)', opacity: 0 }
        ], { duration: 800 + Math.random() * 500, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
        anim.onfinish = (function (el) { return function () { if (el.parentNode) { el.parentNode.removeChild(el); } }; })(p);
      }
    }
    document.addEventListener('pointerdown', function (e) {
      if (layer.childNodes.length > 90) { return; }
      burst(e.clientX, e.clientY);
    });
  });

  /* ---------- everything below is home page only ---------- */
  var isHome = !!$('#hero');
  if (!isHome) { return; }

  /* hours, closed line, location */
  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li'); li.className = 'hrow';
        var d = document.createElement('span'); d.className = 'day'; d.textContent = h.day;
        var dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
        var t = document.createElement('span'); t.className = 'time'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

    var venue = $('[data-venue]');
    if (venue && NB.venue) { venue.innerHTML = 'Hosted at <strong></strong>.'; venue.querySelector('strong').textContent = NB.venue; }
    var addr = $('[data-address]');
    if (addr && NB.address) { addr.innerHTML = '<strong>Address:</strong> <span></span>'; addr.querySelector('span').textContent = NB.address; }
    var area = $('[data-area]');
    if (area && NB.area) { area.textContent = NB.area; }

    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a = $('[data-apple]', maps), g = $('[data-google]', maps);
      if (a) { a.href = 'https://maps.apple.com/?q=' + q; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var l = $('[data-ig-link]', ig);
      if (l) { l.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); }
      ig.hidden = false;
    }
  });

  /* reserve and inquire buttons */
  safe(function () {
    $$('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      if (NB.reserveUrl) {
        a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener';
        return;
      }
      if (kind === 'table' || kind === 'package') {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var tag = a.closest('.tag');
          var s = tag ? $('.soon', tag) : null;
          if (s) { s.hidden = false; }
        });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.href = 'mailto:' + NB.email; return; }
      var tag = a.closest('.tag');
      if (tag) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var s = $('.soon', tag);
          if (s) { s.hidden = false; }
        });
      }
    });
  });

  /* nav panel */
  safe(function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) { return; }
    function set(openIt) {
      panel.classList.toggle('open', openIt);
      burger.setAttribute('aria-expanded', openIt ? 'true' : 'false');
      burger.setAttribute('aria-label', openIt ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('pointerdown', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !burger.contains(e.target)) { set(false); }
    });
  });

  /* scroll reveals */
  safe(function () {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  });

  /* flag seals: tap or hover shows the country */
  safe(function () {
    var out = $('[data-seal-name]');
    if (!out) { return; }
    var def = out.getAttribute('data-default') || out.textContent;
    var back = null;
    function show(btn) {
      out.textContent = btn.getAttribute('data-name') || '';
      clearTimeout(back);
      back = setTimeout(function () { out.textContent = def; }, 3200);
    }
    $$('.cap').forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(btn);
        if (!reduce) {
          btn.classList.remove('wob'); void btn.offsetWidth; btn.classList.add('wob');
        }
      });
      btn.addEventListener('animationend', function () { btn.classList.remove('wob'); });
      btn.addEventListener('mouseenter', function () { show(btn); });
      btn.addEventListener('focus', function () { show(btn); });
    });
  });

  /* tags swing when touched */
  safe(function () {
    $$('.tagwrap').forEach(function (w) {
      var sw = $('.swing', w);
      if (!sw) { return; }
      w.addEventListener('pointerdown', function () {
        if (reduce) { return; }
        sw.classList.remove('kick'); void sw.offsetWidth; sw.classList.add('kick');
      });
      sw.addEventListener('animationend', function (e) { if (e.animationName === 'kick') { sw.classList.remove('kick'); } });
    });
  });

  /* signature: the bottle tilts and pours into the glass as you scroll */
  safe(function () {
    var bottle = $('[data-pour-bottle]'), stream = $('[data-pour-stream]'), stream2 = $('[data-pour-stream2]');
    var fill = $('[data-pour-fill]'), cin = $('[data-pour-cin]');
    if (!bottle || !stream || !fill) { return; }
    var target = 0, cur = 0, raf = 0;
    function progress() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      return h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
    }
    function render(p) {
      var t = p < 0.1 ? p / 0.1 : (p > 0.93 ? (1 - p) / 0.07 : 1);
      t = clamp(t, 0, 1); t = t * t * (3 - 2 * t);
      var deg = t * 110;
      bottle.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' 52 50)');
      var f = clamp((p - 0.1) / 0.83, 0, 1);
      var drop = (1 - f) * 58;
      fill.setAttribute('transform', 'translate(0,' + drop.toFixed(1) + ')');
      var len = 0;
      if (deg > 96 && p < 0.97) { len = Math.max(0, (150 + drop) - 66) * clamp((deg - 96) / 10, 0, 1); }
      stream.setAttribute('height', len.toFixed(1));
      if (stream2) { stream2.setAttribute('height', len.toFixed(1)); }
      if (cin) { cin.classList.toggle('on', f > 0.97); }
    }
    function loop() {
      cur += (target - cur) * 0.16;
      if (Math.abs(target - cur) < 0.0005) { cur = target; raf = 0; render(cur); return; }
      render(cur);
      raf = requestAnimationFrame(loop);
    }
    function onScroll() {
      target = progress();
      if (reduce) { cur = target; render(cur); return; }
      if (!raf) { raf = requestAnimationFrame(loop); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; cur = target; render(cur); }
    });
    onScroll();
  });
})();
