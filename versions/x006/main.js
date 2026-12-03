/* Noche Buena x006: ribbon mic in a spotlight. The beam follows your finger or pointer,
   the mic head leans toward it, tap the mic for a sound check. */
(function () {
  'use strict';
  clearTimeout(window.__nbT);
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    if (isNaN(open.getTime())) return;
    var wraps = $$('[data-cd-wrap]'), lines = $$('[data-cd-line]'), labels = $$('[data-cd-label]');
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = $$('[data-cd="' + k + '"]'); });
    var dateText = '';
    try {
      dateText = open.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { dateText = open.toDateString(); }
    function put(list, txt) { list.forEach(function (x) { x.textContent = txt; }); }
    function tick() {
      var now = Date.now(), t;
      if (now < open.getTime()) {
        t = Math.floor((open.getTime() - now) / 1000);
        put(parts.d, pad(Math.floor(t / 86400))); put(parts.h, pad(Math.floor(t % 86400 / 3600)));
        put(parts.m, pad(Math.floor(t % 3600 / 60))); put(parts.s, pad(t % 60));
        wraps.forEach(function (w) { w.hidden = false; });
        put(labels, 'Opening Night'); put(lines, dateText);
      } else {
        wraps.forEach(function (w) { w.hidden = true; });
        var over = !isNaN(close.getTime()) && now >= close.getTime();
        put(labels, over ? 'See you next Navidad' : 'Now Open');
        put(lines, over ? '' : 'Feliz Navidad, la casa is open');
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- reserve + facts ---------- */
  function initReserve() {
    function scrollToReserve() { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    function showSoon(a) {
      var card = a.closest('[data-card]'), m = card && $('[data-soon]', card);
      if (m) m.hidden = false; else scrollToReserve();
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else a.addEventListener('click', function (e) { e.preventDefault(); if (a.closest('[data-card]')) showSoon(a); else scrollToReserve(); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      else a.addEventListener('click', function (e) { e.preventDefault(); if (a.closest('[data-card]')) showSoon(a); else scrollToReserve(); });
    });
    var maps = $('[data-maps]');
    if (maps) {
      if (NB.mapsQuery) {
        var q = encodeURIComponent(NB.mapsQuery), am = $('[data-apple]', maps), gm = $('[data-google]', maps);
        if (am) am.href = 'https://maps.apple.com/?q=' + q;
        if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
        maps.hidden = false;
      } else maps.hidden = true;
    }
    $$('[data-venue]').forEach(function (x) { x.textContent = NB.venue || ''; });
    $$('[data-area]').forEach(function (x) { x.textContent = NB.area || ''; });
    $$('[data-address]').forEach(function (x) { x.textContent = NB.address || ''; });
    $$('[data-closed]').forEach(function (x) { if (NB.closedLine) x.textContent = NB.closedLine; });
  }

  /* ---------- hours: marquee board ---------- */
  function initHours() {
    if (!NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) {}
    $$('[data-board]').forEach(function (ul) {
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = el('li', h.day === today ? 'today' : '');
        li.appendChild(el('span', 'd', h.day)); li.appendChild(el('span', 't', h.time));
        ul.appendChild(li);
      });
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var top = $('[data-top]'), btn = $('[data-burger]');
    if (!top || !btn) return;
    function set(on) { top.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); }
    btn.addEventListener('click', function () { set(!top.classList.contains('open')); });
    $$('.menu a', top).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) { if (top.classList.contains('open') && !top.contains(e.target)) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- sound check ---------- */
  function initSoundCheck() {
    var mics = $$('[data-mic]');
    if (!mics.length) return;
    var lines = ['Check, one, two', 'Testing, testing', 'Feliz Navidad', 'Dos, tres, cuatro', 'Can you hear me in the back?'];
    var n = 0, timer = 0;
    var says = $$('[data-say]'), airs = $$('[data-onair]');
    function fire(m) {
      m.classList.add('live'); document.body.classList.add('live-on');
      airs.forEach(function (a) { a.classList.add('lit'); });
      says.forEach(function (s) {
        s.textContent = lines[n % lines.length];
        s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
      });
      n++;
      clearTimeout(timer);
      timer = setTimeout(function () {
        m.classList.remove('live'); document.body.classList.remove('live-on');
        airs.forEach(function (a) { a.classList.remove('lit'); });
      }, 2400);
    }
    mics.forEach(function (m) {
      m.addEventListener('click', function () { fire(m); });
      m.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(m); }
      });
    });
  }

  /* ---------- spotlight ---------- */
  function initSpotlight() {
    var beam = $('[data-beam]'), pool = $('[data-pool]');
    if (!beam || !pool) return;
    var heads = $$('[data-head]');
    var W = window.innerWidth, H = window.innerHeight;
    var tx = W / 2, ty = H * 0.5, cx = tx, cy = ty, touched = false, lastMove = 0;
    function size() { W = window.innerWidth; H = window.innerHeight; }
    window.addEventListener('resize', size);
    function place() {
      var dx = cx - W / 2, dist = Math.max(60, Math.hypot(dx, cy));
      var ang = Math.atan2(dx, cy) * 180 / Math.PI;
      beam.style.transform = 'rotate(' + (-ang).toFixed(2) + 'deg) scaleY(' + (dist / H).toFixed(3) + ')';
      var pw = pool.offsetWidth || 300, ph = pool.offsetHeight || 120;
      pool.style.transform = 'translate(' + (cx - pw / 2).toFixed(1) + 'px,' + (cy - ph / 2).toFixed(1) + 'px)';
    }
    function tilt() {
      for (var i = 0; i < heads.length; i++) {
        var r = heads[i].ownerSVGElement ? heads[i].ownerSVGElement.getBoundingClientRect() : null;
        if (!r || r.bottom < 0 || r.top > H) continue;
        var a = Math.max(-14, Math.min(14, (cx - (r.left + r.width / 2)) / W * 40));
        heads[i].setAttribute('transform', 'rotate(' + a.toFixed(2) + ' 100 118)');
      }
    }
    function aim(x, y) { tx = x; ty = y; touched = true; lastMove = performance.now(); }
    window.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointerdown', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
    if (reduce) { place(); tilt(); window.addEventListener('pointermove', function () { cx = tx; cy = ty; place(); tilt(); }, { passive: true }); return; }
    function loop(now) {
      if (!document.hidden) {
        if (!touched || now - lastMove > 4000) {
          var t = now / 1000;
          tx = W / 2 + Math.sin(t * 0.5) * W * 0.28;
          ty = H * 0.5 + Math.sin(t * 0.37 + 1) * H * 0.12;
        }
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        place(); tilt();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  initCountdown(); initReserve(); initHours(); initMenu(); initReveal(); initSoundCheck(); initSpotlight();
})();
