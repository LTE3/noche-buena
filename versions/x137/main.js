/* Noche Buena x137: beach bonfire. Sparks, stoking, countdown, wiring. */
window.__nbOK = true;
(function () {
  'use strict';
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- shared svg defs + fire art ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="nbFlOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a2b"/><stop offset=".45" stop-color="#e0262f"/><stop offset="1" stop-color="#8e0f26"/></linearGradient>' +
    '<linearGradient id="nbFlMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9a2b"/></linearGradient>' +
    '<linearGradient id="nbFlIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#ffd36b"/></linearGradient>' +
    '<linearGradient id="nbLog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a2418"/><stop offset="1" stop-color="#2a0c0a"/></linearGradient>' +
    '</defs></svg>';

  var FIRE_HTML =
    '<div class="glow" data-glow></div>' +
    '<svg class="flames" data-flame viewBox="0 0 160 220" aria-hidden="true" focusable="false">' +
    '<path class="fl fl-a" d="M40 208C18 188 14 156 30 128C32 146 42 156 50 164C44 182 48 198 40 208Z" fill="url(#nbFlOut)"/>' +
    '<path class="fl fl-b" d="M120 208C142 188 146 156 130 128C128 146 118 156 110 164C116 182 112 198 120 208Z" fill="url(#nbFlOut)"/>' +
    '<path class="fl fl-c" d="M80 4C84 34 112 52 122 88C132 124 124 160 112 184C104 200 94 212 80 214C66 212 56 200 48 184C36 160 28 124 38 90C44 70 58 58 66 38C70 28 78 22 80 4Z" fill="url(#nbFlOut)"/>' +
    '<path class="fl fl-d" d="M80 60C84 84 104 100 108 130C112 164 100 196 80 212C60 196 48 164 52 130C56 102 76 92 80 60Z" fill="url(#nbFlMid)"/>' +
    '<path class="fl fl-e" d="M80 118C84 134 94 144 94 164C94 184 88 200 80 208C72 200 66 184 66 164C66 146 76 136 80 118Z" fill="url(#nbFlIn)"/>' +
    '</svg>' +
    '<svg class="logs" viewBox="0 0 260 96" aria-hidden="true" focusable="false">' +
    '<ellipse cx="130" cy="86" rx="120" ry="8" fill="#000" opacity=".5"/>' +
    '<g transform="rotate(-8 130 64)"><rect x="24" y="50" width="212" height="28" rx="14" fill="url(#nbLog)"/><rect x="30" y="53" width="196" height="6" rx="3" fill="#fff" opacity=".08"/><path d="M40 76H216" stroke="#ff6a2b" stroke-width="2" opacity=".55" stroke-linecap="round"/><ellipse cx="232" cy="64" rx="7" ry="13" fill="#7a2c1a"/><ellipse cx="232" cy="64" rx="3.5" ry="7" fill="none" stroke="#3a120c" stroke-width="1.5"/></g>' +
    '<g transform="rotate(8 130 64)"><rect x="24" y="50" width="212" height="28" rx="14" fill="url(#nbLog)"/><rect x="30" y="53" width="196" height="6" rx="3" fill="#fff" opacity=".08"/><path d="M44 76H220" stroke="#ff6a2b" stroke-width="2" opacity=".55" stroke-linecap="round"/><ellipse cx="28" cy="64" rx="7" ry="13" fill="#7a2c1a"/><ellipse cx="28" cy="64" rx="3.5" ry="7" fill="none" stroke="#3a120c" stroke-width="1.5"/></g>' +
    '<circle class="em" cx="92" cy="68" r="2.4" fill="#ff8a3b"/><circle class="em" cx="130" cy="62" r="2" fill="#ffd36b"/><circle class="em" cx="168" cy="70" r="2.4" fill="#ff8a3b"/><circle class="em" cx="118" cy="74" r="1.8" fill="#ffd36b"/>' +
    '<g fill="#3a1a22" stroke="#6a2d3a" stroke-width="1.5"><ellipse cx="16" cy="82" rx="16" ry="10"/><ellipse cx="52" cy="89" rx="15" ry="8"/><ellipse cx="208" cy="89" rx="15" ry="8"/><ellipse cx="244" cy="82" rx="16" ry="10"/><ellipse cx="130" cy="91" rx="16" ry="6"/></g>' +
    '</svg>';

  safe(function () {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
    $$('[data-fire-art]').forEach(function (el) {
      el.innerHTML = FIRE_HTML;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'Stoke the fire');
    });
  });

  /* ---------- spark engine ---------- */
  var COLORS = ['#ffe08a', '#f7d98a', '#e8b04a', '#ff9a2b', '#ff6a2b', '#ffb36b', '#e0283f'];

  function Fire(root) {
    var cv = $('[data-sparks]', root);
    var art = $('[data-fire-art]', root);
    if (!cv || !art) return;
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    var flame = $('[data-flame]', art), glow = $('[data-glow]', art), hint = $('[data-hint]', root);
    var W = 1, H = 1, dpr = 1, ox = 0, oy = 0, aw = 100;
    var parts = [], heat = 0, holding = false, wind = 0, windT = 0, last = 0;
    var run = false, vis = true, raf = 0, acc = 0;

    function measure() {
      var r = root.getBoundingClientRect();
      var a = art.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      aw = a.width || 100;
      ox = a.left - r.left + a.width / 2;
      oy = a.top - r.top + a.height * 0.46;
    }

    function spawn(n, burst) {
      for (var i = 0; i < n; i++) {
        if (parts.length > 170) break;
        var a = (Math.random() - 0.5) * 0.9;
        var sp = 60 + Math.random() * (burst ? 230 : 120) * (1 + heat * 0.2);
        parts.push({
          x: ox + (Math.random() - 0.5) * aw * 0.26,
          y: oy + Math.random() * 16,
          vx: Math.sin(a) * sp * 0.5 + wind * 0.4,
          vy: -Math.cos(a) * sp - 30,
          life: 0,
          max: 1.6 + Math.random() * 2.2,
          r: 0.8 + Math.random() * 2.2,
          ph: Math.random() * 6.28,
          c: COLORS[(Math.random() * COLORS.length) | 0]
        });
      }
    }

    function step(dt) {
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life += dt;
        if (p.life >= p.max || p.y < -20) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        p.vx += (wind * 0.8 + Math.sin(p.life * 4 + p.ph) * 50 - p.vx) * dt * 0.8;
        p.vy = p.vy * (1 - 0.15 * dt) - 18 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var k = 1 - p.life / p.max;
        var tw = 0.7 + 0.3 * Math.sin(p.life * 18 + p.ph);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.min(1, k * 1.4) * tw;
        var rr = p.r * (0.6 + k * 0.6);
        ctx.beginPath();
        ctx.arc(p.x, p.y, rr, 0, 6.283);
        ctx.fill();
        if (p.r > 1.8) {
          ctx.globalAlpha *= 0.18;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rr * 3, 0, 6.283);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function applyArt(t) {
      if (flame) flame.style.transform = 'scale(' + (1 + heat * 0.07).toFixed(3) + ')';
      if (glow) glow.style.opacity = Math.min(1, 0.62 + heat * 0.12 + 0.05 * Math.sin(t / 140)).toFixed(3);
    }

    function frame(t) {
      raf = 0;
      if (!run) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      heat *= Math.pow(0.5, dt / 1.4);
      if (holding) heat = Math.min(3, heat + dt * 2.2);
      windT *= 1 - Math.min(1, dt * 0.8);
      wind += (windT - wind) * Math.min(1, dt * 3);
      acc += (12 + heat * 34) * dt;
      var n = acc | 0;
      if (n > 0) { acc -= n; spawn(n, false); }
      step(dt);
      draw();
      applyArt(t);
      raf = requestAnimationFrame(frame);
    }

    function sync() {
      var should = vis && !document.hidden && !reduce;
      if (should && !run) {
        run = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!should && run) {
        run = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    function stoke() {
      heat = Math.min(3, heat + 1);
      spawn(26, true);
      if (hint) hint.classList.add('gone');
      if (navigator.vibrate) { try { navigator.vibrate(6); } catch (e) { /* ignore */ } }
      if (reduce) { /* no motion: nothing else to do */ }
    }

    art.addEventListener('pointerdown', function () { holding = true; stoke(); });
    window.addEventListener('pointerup', function () { holding = false; });
    window.addEventListener('pointercancel', function () { holding = false; });
    art.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stoke(); }
    });
    root.addEventListener('pointermove', function (e) {
      var r = root.getBoundingClientRect();
      windT = Math.max(-120, Math.min(120, (e.clientX - r.left - ox) * 0.5));
    });
    root.addEventListener('pointerleave', function () { windT = 0; });

    measure();
    window.addEventListener('resize', measure);
    setTimeout(measure, 900);
    setTimeout(measure, 2200);
    if (window.ResizeObserver) { try { new ResizeObserver(measure).observe(root); } catch (e) { /* ignore */ } }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(root);
    }
    document.addEventListener('visibilitychange', sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    sync();
  }

  safe(function () { $$('[data-fire]').forEach(function (r) { safe(function () { Fire(r); }); }); });

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms, opts) {
    try { return new Intl.DateTimeFormat('en-US', opts).format(new Date(ms)); } catch (e) { return ''; }
  }
  function phase() {
    var now = Date.now(), o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    if (isNaN(o)) return { s: 'pre', o: 0, left: 0 };
    if (now < o) return { s: 'pre', o: o, left: o - now };
    if (!isNaN(c) && now >= c) return { s: 'post', o: o, left: 0 };
    return { s: 'open', o: o, left: 0 };
  }
  function tickCountdown() {
    var ph = phase();
    $$('[data-cd]').forEach(function (w) {
      var label = $('[data-cd-label]', w), units = $('[data-cd-units]', w), date = $('[data-cd-date]', w);
      if (ph.s === 'pre') {
        var t = Math.floor(ph.left / 1000);
        var d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
        var vals = { d: d, h: pad(h), m: pad(m), s: pad(s) };
        Object.keys(vals).forEach(function (k) { var e = $('[data-cd-' + k + ']', w); if (e) e.textContent = vals[k]; });
        if (label) label.textContent = 'Opening Night';
        if (units) units.hidden = false;
        if (date) date.textContent = fmt(ph.o, { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
      } else if (ph.s === 'open') {
        if (label) label.textContent = 'Now Open';
        if (units) units.hidden = true;
        if (date) date.textContent = 'Feliz Navidad, la casa is open.';
      } else {
        if (label) label.textContent = 'See you next Navidad';
        if (units) units.hidden = true;
        if (date) date.textContent = 'Thank you for celebrating with us.';
      }
    });
    $$('[data-open-line]').forEach(function (e) {
      if (ph.s === 'pre') e.textContent = 'Opens ' + fmt(ph.o, { timeZone: 'America/New_York', month: 'short', day: 'numeric' }) + ' • Thursday to Sunday';
      else if (ph.s === 'open') e.textContent = 'Now Open • Thursday to Sunday';
      else e.textContent = 'See you next Navidad';
    });
  }
  safe(function () {
    tickCountdown();
    setInterval(function () { if (!document.hidden) tickCountdown(); }, 1000);
  });

  /* ---------- reserve + inquire wiring ---------- */
  function showSoon(el) {
    var box = el.closest('article') || el.parentNode;
    var s = box && $('[data-soon]', box);
    if (s) s.hidden = false;
  }
  safe(function () {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute('href', NB.reserveUrl);
        a.removeAttribute('target');
      } else if (a.getAttribute('data-reserve') === 'card') {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
      if (gg) gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    $$('[data-ig]').forEach(function (a) {
      if (NB.instagram) { a.href = 'https://instagram.com/' + NB.instagram; a.hidden = false; }
    });
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  });

  /* ---------- hours (tide table) ---------- */
  function hr(txt) {
    var m = /(\d+)(?::\d+)?\s*(AM|PM)\s*[–\-]\s*(\d+)(?::\d+)?\s*(AM|PM)/i.exec(txt || '');
    if (!m) return 0;
    var a = (+m[1] % 12) + (/pm/i.test(m[2]) ? 12 : 0);
    var b = (+m[3] % 12) + (/pm/i.test(m[4]) ? 12 : 0);
    if (b <= a) b += 24;
    return b - a;
  }
  safe(function () {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var dur = hr(h.time);
        var s = dur ? Math.min(1, dur / 9) : 0.8;
        var li = document.createElement('li');
        li.className = 'tide-row';
        li.style.setProperty('--s', s.toFixed(2));
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        var b = document.createElement('span'); b.className = 'bar'; b.appendChild(document.createElement('i'));
        li.appendChild(d); li.appendChild(t); li.appendChild(b);
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  });

  /* ---------- menu ---------- */
  safe(function () {
    var btn = $('#menuBtn'), menu = $('#menu');
    if (!btn || !menu) return;
    function setMenu(o) {
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.classList.toggle('open', o);
      menu.hidden = !o;
    }
    btn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); }
    });
  });

  /* ---------- flags: tap to swing ---------- */
  safe(function () {
    var cap = $('[data-flag-cap]');
    var base = cap ? cap.textContent : '';
    var btns = $$('.flag');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (o) { o.classList.remove('lit'); });
        b.classList.remove('swing');
        void b.offsetWidth;
        b.classList.add('swing', 'lit');
        if (cap) cap.textContent = b.getAttribute('data-name') || base;
      });
      b.addEventListener('animationend', function (e) {
        if (e.animationName === 'swing') b.classList.remove('swing');
      });
    });
  });

  /* ---------- scroll reveal ---------- */
  safe(function () {
    var els = $$('.rv');
    if (!els.length) return;
    function all() { els.forEach(function (e) { e.classList.add('in'); }); }
    if (!window.IntersectionObserver) { all(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  });

  safe(function () {
    var y = $('[data-year]');
    if (y) y.textContent = String(new Date().getFullYear() > 2026 ? new Date().getFullYear() : 2026);
  });
})();
