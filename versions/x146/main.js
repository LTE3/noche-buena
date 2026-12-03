/* Noche Buena x146: the last dance as dawn comes up */
(function () {
  'use strict';
  if (window.__nbFail) clearTimeout(window.__nbFail);
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- reserve + inquire links ---------- */
  function showSoon(el) {
    var card = el.closest ? el.closest('.door,.note-card') : null;
    var note = card ? $('.door__soon', card) : null;
    if (note) note.hidden = false;
    return !!note;
  }
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl);
      a.removeAttribute('target');
    } else {
      a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email);
    } else {
      a.addEventListener('click', function (e) { if (showSoon(a)) e.preventDefault(); });
    }
  });

  /* ---------- countdown ---------- */
  (function () {
    var roots = $$('[data-countdown]');
    var shorts = $$('[data-cd-short]');
    if (!roots.length && !shorts.length) return;
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var fmt = null, fmtShort = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      fmtShort = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
    } catch (e) { fmt = null; fmtShort = null; }
    function tick() {
      var now = Date.now();
      var state = isNaN(open.getTime()) || now < open.getTime() ? 'before' : (now < close.getTime() ? 'open' : 'after');
      var diff = Math.max(0, Math.floor((open.getTime() - now) / 1000));
      if (isNaN(diff)) diff = 0;
      var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      roots.forEach(function (r) {
        var cells = $('[data-cd-cells]', r), st = $('[data-cd-status]', r), dt = $('[data-cd-date]', r), lb = $('[data-cd-label]', r);
        if (state === 'before') {
          if (cells) cells.hidden = false;
          if (st) st.hidden = true;
          if (lb) lb.hidden = false;
          if (dt) { dt.hidden = false; dt.textContent = fmt && !isNaN(open.getTime()) ? fmt.format(open) + ' ET' : 'Date coming soon'; }
          var e;
          if ((e = $('[data-d]', r))) e.textContent = pad(d);
          if ((e = $('[data-h]', r))) e.textContent = pad(h);
          if ((e = $('[data-m]', r))) e.textContent = pad(m);
          if ((e = $('[data-s]', r))) e.textContent = pad(s);
        } else {
          if (cells) cells.hidden = true;
          if (lb) lb.hidden = true;
          if (dt) dt.hidden = true;
          if (st) { st.hidden = false; st.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad'; }
        }
      });
      shorts.forEach(function (p) {
        if (state === 'before') {
          p.textContent = 'Opening night ' + (fmtShort && !isNaN(open.getTime()) ? fmtShort.format(open) + ' • ' : '') + d + 'd ' + pad(h) + 'h ' + pad(m) + 'm';
        } else {
          p.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
        }
      });
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- menu ---------- */
  (function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(o) {
      panel.hidden = !o;
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    }
    burger.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- scroll reveals ---------- */
  (function () {
    var els = $$('.rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- hours from config ---------- */
  (function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var re = /(\d{1,2})(?::\d\d)?\s*(AM|PM)\s*[–\-]\s*(\d{1,2})(?::\d\d)?\s*(AM|PM)/i;
      var to24 = function (h, ap) { h = parseInt(h, 10) % 12; return /pm/i.test(ap) ? h + 12 : h; };
      var spans = NB.hours.map(function (x) {
        var m = re.exec(x.time || '');
        if (!m) return 0;
        var len = (to24(m[3], m[4]) - to24(m[1], m[2]) + 24) % 24;
        return len || 24;
      });
      var max = Math.max.apply(null, spans.concat([1]));
      list.innerHTML = '';
      NB.hours.forEach(function (x, i) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = x.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = x.time;
        li.appendChild(d); li.appendChild(t);
        if (spans[i]) {
          var bar = document.createElement('i'); bar.className = 'bar';
          var b = document.createElement('b'); b.style.setProperty('--r', (spans[i] / max).toFixed(3));
          bar.appendChild(b); li.appendChild(bar);
        }
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  })();

  /* ---------- location from config ---------- */
  (function () {
    var v = $('[data-venue]'), a = $('[data-address]'), ar = $('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.address) a.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (q && ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (q && gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.textContent = '@' + NB.instagram; ig.hidden = false; }
  })();

  /* ---------- the sun: drag it up, dawn follows ---------- */
  (function () {
    var scene = $('[data-scene]'), sun = $('[data-sun]');
    if (!scene || !sun) return;
    var dawn = 0.4, RANGE = 220;
    function set(v) {
      dawn = Math.max(0, Math.min(1, v));
      root.style.setProperty('--dawn', dawn.toFixed(3));
      sun.setAttribute('aria-valuenow', String(Math.round(dawn * 100)));
    }
    set(dawn);
    var dragging = false, startY = 0, startD = 0, moved = 0;
    sun.addEventListener('pointerdown', function (e) {
      dragging = true; startY = e.clientY; startD = dawn; moved = 0;
      scene.classList.add('touched');
      try { sun.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      e.preventDefault();
    });
    sun.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dy = startY - e.clientY;
      moved = Math.max(moved, Math.abs(dy));
      set(startD + dy / RANGE);
    });
    function end(e) {
      if (!dragging) return;
      dragging = false;
      try { sun.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (moved < 6) set(dawn > 0.85 ? 0.1 : dawn + 0.3);
    }
    sun.addEventListener('pointerup', end);
    sun.addEventListener('pointercancel', function (e) { dragging = false; try { sun.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ } });
    sun.addEventListener('keydown', function (e) {
      var k = e.key, used = true;
      if (k === 'ArrowUp' || k === 'ArrowRight') set(dawn + 0.1);
      else if (k === 'ArrowDown' || k === 'ArrowLeft') set(dawn - 0.1);
      else if (k === 'Home') set(0);
      else if (k === 'End') set(1);
      else used = false;
      if (used) { e.preventDefault(); scene.classList.add('touched'); }
    });
  })();

  /* ---------- sky and clock follow the scroll ---------- */
  (function () {
    var dusk = $('[data-dusk]'), ember = $('[data-ember]'), clock = $('[data-clock]'), ct = $('[data-clock-t]');
    if (!dusk && !ember && !clock) return;
    var ticking = false;
    function clockText(p) {
      if (p >= 0.985) return 'Amanecer';
      var mins = 17 * 60 + Math.round(p * 9 * 60);
      var h24 = Math.floor(mins / 60) % 24, mm = mins % 60;
      var ap = h24 >= 12 ? 'PM' : 'AM';
      var h12 = h24 % 12; if (h12 === 0) h12 = 12;
      return h12 + ':' + pad(mm) + ' ' + ap;
    }
    function update() {
      ticking = false;
      var max = Math.max(1, (document.documentElement.scrollHeight || 1) - window.innerHeight);
      var p = Math.max(0, Math.min(1, (window.pageYOffset || document.documentElement.scrollTop || 0) / max));
      if (dusk) dusk.style.opacity = Math.min(1, p * 1.6).toFixed(3);
      if (ember) ember.style.opacity = Math.max(0, (p - 0.45) * 1.9).toFixed(3);
      if (clock) clock.style.setProperty('--p', p.toFixed(3));
      if (ct) ct.textContent = clockText(p);
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  })();
})();
