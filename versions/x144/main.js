(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { root.classList.add('failsafe'); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var live = $('[data-cd-live]');
    var msg = $('[data-cd-msg]');
    var title = $('[data-cd-title]');
    var dateEls = $$('[data-open-date]');
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) { if (live) live.hidden = true; return; }
    var f = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(open));
    } catch (e) { fmt = null; }
    var timer = null;

    function tick() {
      var now = Date.now();
      if (now < open) {
        if (live) live.hidden = false;
        if (msg) msg.hidden = true;
        var diff = Math.floor((open - now) / 1000);
        if (f.d) f.d.textContent = pad(Math.floor(diff / 86400));
        if (f.h) f.h.textContent = pad(Math.floor((diff % 86400) / 3600));
        if (f.m) f.m.textContent = pad(Math.floor((diff % 3600) / 60));
        if (f.s) f.s.textContent = pad(diff % 60);
        dateEls.forEach(function (el) { if (fmt) el.textContent = fmt; });
      } else {
        if (live) live.hidden = true;
        if (msg) {
          msg.hidden = false;
          msg.textContent = (isNaN(close) || now < close) ? 'Now Open' : 'See you next Navidad';
        }
        if (title) title.hidden = true;
        dateEls.forEach(function (el) { el.hidden = true; });
        if (timer) { clearInterval(timer); timer = null; }
      }
    }
    function start() { if (!timer) timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    tick();
    if (Date.now() < open) {
      start();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { stop(); } else { tick(); if (Date.now() < open) start(); }
      });
    }
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- reserve / inquire wiring ---------- */
  function showSoon(el) {
    var card = el.closest('[data-card]');
    var soon = card ? $('.soon', card) : null;
    if (soon) soon.hidden = false;
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else if (a.closest('[data-card]')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email);
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
  }

  /* ---------- flags ---------- */
  function initFlags() {
    var cap = $('[data-flagcap]');
    $$('[data-flag]').forEach(function (b) {
      b.addEventListener('click', function () {
        b.classList.remove('lit');
        void b.offsetWidth;
        b.classList.add('lit');
        if (cap) cap.textContent = b.getAttribute('data-flag') + ', feliz Navidad';
      });
    });
  }

  /* ---------- hours, location ---------- */
  function initHours() {
    var list = $('[data-hours]');
    var closed = $('[data-closed]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'moon';
        var d = document.createElement('span'); d.className = 'm-d'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 'm-t'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        list.appendChild(li);
      });
    }
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  }
  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }

  /* ---------- wishing star (signature) ---------- */
  var WISHES = [
    'May the night be long and the table be full.',
    'May every song be your song.',
    'May your familia be loud and close.',
    'May the cocktails be cold and the floor be warm.',
    'May you stay for one more dance.',
    'May this Navidad feel like home.',
    'May someone you love walk through the door.'
  ];

  function initWish() {
    var layer = $('[data-skylayer]');
    var card = $('[data-wish]');
    if (!layer) return;
    var numEl = $('[data-wishnum]');
    var textEl = $('[data-wishtext]');
    var closeBtn = $('[data-wishclose]');
    var counts = $$('[data-wishcount]');
    var pill = $('.wishpill');
    var count = 0;
    try { count = parseInt(sessionStorage.getItem('nb144wishes') || '0', 10) || 0; } catch (e) { count = 0; }
    var spawnTimer = null, hideTimer = null, respawn = null;

    function paintCount() { counts.forEach(function (c) { c.textContent = String(count); }); }
    paintCount();

    function hideCard() {
      if (card) card.hidden = true;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    }
    if (closeBtn) closeBtn.addEventListener('click', hideCard);
    if (card) $$('a', card).forEach(function (a) { a.addEventListener('click', hideCard); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideCard(); });

    function showCard() {
      if (!card) return;
      if (numEl) numEl.textContent = String(count);
      if (textEl) textEl.textContent = WISHES[(count - 1) % WISHES.length];
      card.hidden = true;
      void card.offsetWidth;
      card.hidden = false;
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(hideCard, 9000);
    }

    function burst(cx, cy) {
      var n = 12, i;
      for (i = 0; i < n; i++) {
        var sp = document.createElement('span');
        sp.className = 'sp';
        var ang = (Math.PI * 2 * i) / n + Math.random() * 0.3;
        var rad = 55 + Math.random() * 60;
        sp.style.left = cx + 'px';
        sp.style.top = cy + 'px';
        sp.style.setProperty('--sx', Math.round(Math.cos(ang) * rad) + 'px');
        sp.style.setProperty('--sy', Math.round(Math.sin(ang) * rad) + 'px');
        layer.appendChild(sp);
      }
      var ring = document.createElement('span');
      ring.className = 'ring';
      ring.style.left = cx + 'px';
      ring.style.top = cy + 'px';
      layer.appendChild(ring);
      setTimeout(function () {
        $$('.sp, .ring', layer).forEach(function (n2) { n2.remove(); });
      }, 1100);
    }

    function caught(el) {
      if (el.classList.contains('caught')) return;
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      el.style.left = cx + 'px';
      el.style.top = cy + 'px';
      el.style.transform = 'none';
      el.style.opacity = '1';
      el.classList.add('caught');
      el.tabIndex = -1;
      burst(cx, cy);
      count += 1;
      try { sessionStorage.setItem('nb144wishes', String(count)); } catch (e) { /* ignore */ }
      paintCount();
      if (pill) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
      showCard();
      setTimeout(function () { el.remove(); }, 650);
      if (reduce) { respawn = setTimeout(spawn, 5000); }
    }

    function spawn() {
      if (document.hidden) return;
      if ($$('.fs', layer).length >= 2) return;
      var vw = window.innerWidth, vh = window.innerHeight;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'fs';
      el.setAttribute('aria-label', 'Falling star. Tap to make a wish.');
      el.innerHTML = '<span class="tail"></span><svg viewBox="0 0 200 190" aria-hidden="true"><use href="#star5"/></svg>';
      var x, dx, dy, ang;
      if (reduce) {
        x = vw * (0.2 + Math.random() * 0.6);
        el.style.setProperty('--x', Math.round(x) + 'px');
        el.style.top = Math.round(vh * (0.25 + Math.random() * 0.3)) + 'px';
        el.style.setProperty('--tail', '0deg');
      } else {
        x = vw * (0.5 + Math.random() * 0.45);
        dx = -Math.min(vw * (0.25 + Math.random() * 0.25), x - 30);
        dy = vh + 120;
        ang = Math.atan2(dy, dx) * 180 / Math.PI + 180;
        el.style.setProperty('--x', Math.round(x) + 'px');
        el.style.setProperty('--dx', Math.round(dx) + 'px');
        el.style.setProperty('--dy', Math.round(dy) + 'px');
        el.style.setProperty('--t', (8 + Math.random() * 3).toFixed(1) + 's');
        el.style.setProperty('--tail', ang.toFixed(1) + 'deg');
        el.addEventListener('animationend', function (e) {
          if (e.target === el && e.animationName === 'fall') el.remove();
        });
      }
      el.addEventListener('click', function () { caught(el); });
      layer.appendChild(el);
    }

    function loop() {
      spawnTimer = setTimeout(function () {
        spawn();
        loop();
      }, 3800 + Math.random() * 2600);
    }
    function stopLoop() { if (spawnTimer) { clearTimeout(spawnTimer); spawnTimer = null; } }

    setTimeout(spawn, 1100);
    if (!reduce) {
      loop();
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { stopLoop(); } else if (!spawnTimer) { loop(); }
      });
    }
  }

  safe(initHours);
  safe(initCountdown);
  safe(initReserve);
  safe(initFlags);
  safe(initLocation);
  safe(initWish);
  safe(initReveal);
  if (window.__nbFs) { clearTimeout(window.__nbFs); }
  if (reduce) { root.classList.add('failsafe'); }
})();
