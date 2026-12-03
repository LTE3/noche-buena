/* Noche Buena x005: backstage pass. Countdown, menu, reveals, reserve wiring, call sheet,
   and the swinging lanyard pass (drag it, let go, it swings; tap it to flip it over). */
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

  /* ---------- hours: call sheet and the back of the pass ---------- */
  function initHours() {
    if (!NB.hours || !NB.hours.length) return;
    var today = '';
    try { today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' }); } catch (e) {}
    function split(s) {
      var m = /(\d{1,2}(?::\d{2})?\s*[AP]M)\s*[^\dA-Za-z]+\s*(\d{1,2}(?::\d{2})?\s*[AP]M)/i.exec(s);
      return m ? [m[1], m[2]] : [s, ''];
    }
    $$('[data-hours-mini]').forEach(function (ul) {
      ul.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = el('li', h.day === today ? 'today' : ''); li.appendChild(el('span', '', h.day)); li.appendChild(el('span', '', h.time)); ul.appendChild(li);
      });
    });
    var sheet = $('[data-sheet]');
    if (sheet) {
      sheet.innerHTML = '';
      var hd = el('div', 'row h'); hd.appendChild(el('span', '', 'Day')); hd.appendChild(el('span', '', 'Doors')); hd.appendChild(el('span', '', 'Last call')); sheet.appendChild(hd);
      NB.hours.forEach(function (h) {
        var p = split(h.time), r = el('div', 'row' + (h.day === today ? ' today' : ''));
        r.appendChild(el('span', 'dd', h.day)); r.appendChild(el('span', '', p[0])); r.appendChild(el('span', '', p[1] || '')); sheet.appendChild(r);
      });
    }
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

  /* ---------- the swinging pass ---------- */
  function initSwing() {
    var sw = $('[data-swing]'), pass = sw && $('[data-pass]', sw);
    if (!sw || !pass) return;
    var sheens = $$('[data-sheen]', sw);
    var a = 0, v = 0, drag = false, lastX = 0, lastT = 0, vel = 0, moved = 0, inView = true, last = performance.now();
    function flip() { pass.classList.toggle('flip'); }
    function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

    sw.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button')) return;
      if (moved < 8) flip();
    });
    pass.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
    if (reduce) return;

    sw.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button')) return;
      drag = true; moved = 0; lastX = e.clientX; lastT = e.timeStamp; vel = 0; v = 0;
      try { sw.setPointerCapture(e.pointerId); } catch (x) {}
    });
    sw.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - lastX, dt = Math.max(8, e.timeStamp - lastT) / 1000;
      moved += Math.abs(dx); lastX = e.clientX; lastT = e.timeStamp;
      var da = dx * 0.2;
      a = clamp(a + da, -18, 18);
      vel = clamp(da / dt, -260, 260);
    });
    function end() { if (!drag) return; drag = false; v = vel; }
    sw.addEventListener('pointerup', end);
    sw.addEventListener('pointercancel', end);
    sw.addEventListener('lostpointercapture', end);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(sw);
    }
    function loop(now) {
      var dt = Math.min(0.04, (now - last) / 1000); last = now;
      if (inView && !document.hidden) {
        if (!drag) {
          var ideal = Math.sin(now / 1000 * 0.7) * 1.8;
          var acc = -42 * (a - ideal) - 3.2 * v;
          v += acc * dt; a += v * dt;
        }
        sw.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
        var sx = (a * 9).toFixed(1) + 'px';
        for (var i = 0; i < sheens.length; i++) sheens[i].style.transform = 'translateX(' + sx + ')';
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  initCountdown(); initReserve(); initHours(); initMenu(); initReveal(); initSwing();
})();
