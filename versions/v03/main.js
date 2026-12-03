/* Noche Buena v03 - La Parranda. Vanilla JS, no deps. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- Hand-drawn instruments (inline SVG) ---------------- */
  var K = 'stroke="#1b0b0c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var INSTR = {
    guiro:
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g ' + K + '>' +
      '<path d="M10 80C6 63 26 51 58 47c30-3 52 3 54 16 2 14-22 27-54 30C30 96 12 94 10 80z" fill="#6f9d3d"/>' +
      '<path d="M16 86c10 8 28 10 48 8" fill="none" stroke="#3d6a26" stroke-width="4" opacity=".7"/>' +
      '<path d="M18 68c12-9 30-14 50-15" fill="none" stroke="#c4e089" stroke-width="4" opacity=".9"/>' +
      '<path d="M28 60c-3 12 0 24 6 32M40 56c-3 14 0 28 6 36M52 54c-3 15 0 30 6 38M64 53c-3 15 0 30 6 38M76 53c-3 14 0 28 6 36M88 55c-2 12 0 24 5 32" fill="none" stroke="#2f5a1f" stroke-width="3.2"/>' +
      '<path d="M10 34L110 74" fill="none" stroke="#1b0b0c" stroke-width="9"/>' +
      '<path d="M10 34L110 74" fill="none" stroke="#f6ead4" stroke-width="4.4"/>' +
      '<circle cx="10" cy="34" r="5" fill="#c8212f"/></g></svg>',
    maracas:
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g ' + K + '>' +
      '<path d="M40 66L28 108" fill="none" stroke="#1b0b0c" stroke-width="11"/><path d="M40 66L28 108" fill="none" stroke="#e9d5ad" stroke-width="5.5"/>' +
      '<path d="M88 68L100 108" fill="none" stroke="#1b0b0c" stroke-width="11"/><path d="M88 68L100 108" fill="none" stroke="#e9d5ad" stroke-width="5.5"/>' +
      '<circle cx="40" cy="42" r="26" fill="#c8212f"/>' +
      '<path d="M16 34c10 9 24 11 48 1" fill="none" stroke="#f6ead4" stroke-width="4"/>' +
      '<path d="M15 50c12 10 32 12 50 1" fill="none" stroke="#1f7a52" stroke-width="4"/>' +
      '<ellipse cx="29" cy="29" rx="5" ry="9" fill="#fff" opacity=".4" transform="rotate(30 29 29)" stroke="none"/>' +
      '<circle cx="40" cy="42" r="26" fill="none"/>' +
      '<circle cx="86" cy="50" r="23" fill="#1f7a52"/>' +
      '<path d="M64 42c10 8 25 10 44 0" fill="none" stroke="#f6ead4" stroke-width="4"/>' +
      '<path d="M64 58c12 9 28 9 44 0" fill="none" stroke="#c8212f" stroke-width="4"/>' +
      '<ellipse cx="77" cy="38" rx="5" ry="8" fill="#fff" opacity=".4" transform="rotate(28 77 38)" stroke="none"/>' +
      '<circle cx="86" cy="50" r="23" fill="none"/></g></svg>',
    tambora:
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g ' + K + '>' +
      '<path d="M22 50C16 66 18 86 24 102c4 6 12 8 36 8s32-2 36-8c6-16 8-36 2-52z" fill="#8a4a22"/>' +
      '<path d="M29 62c-2 14 0 28 4 38" fill="none" stroke="#c07a3e" stroke-width="5"/>' +
      '<path d="M26 56L36 106L46 56L56 106L66 56L76 106L86 56L96 106L102 56" fill="none" stroke="#f6ead4" stroke-width="3"/>' +
      '<ellipse cx="60" cy="50" rx="40" ry="12" fill="#f6ead4"/>' +
      '<ellipse cx="60" cy="50" rx="31" ry="8" fill="none" stroke="#c9b48c" stroke-width="2"/>' +
      '<path d="M36 6L58 42" fill="none" stroke="#1b0b0c" stroke-width="7"/><path d="M36 6L58 42" fill="none" stroke="#f6ead4" stroke-width="3.4"/>' +
      '<path d="M88 4L68 42" fill="none" stroke="#1b0b0c" stroke-width="7"/><path d="M88 4L68 42" fill="none" stroke="#f6ead4" stroke-width="3.4"/>' +
      '<circle cx="36" cy="6" r="5" fill="#c8212f"/><circle cx="88" cy="4" r="5" fill="#c8212f"/></g></svg>',
    trumpet:
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g ' + K + '>' +
      '<path d="M30 62V86H80V68" fill="none" stroke="#1b0b0c" stroke-width="10"/><path d="M30 62V86H80V68" fill="none" stroke="#d6dfdb" stroke-width="5"/>' +
      '<path d="M10 62H84" fill="none" stroke="#1b0b0c" stroke-width="10"/><path d="M10 62H84" fill="none" stroke="#d6dfdb" stroke-width="5"/>' +
      '<path d="M46 62V44M57 62V44M68 62V44" fill="none" stroke="#1b0b0c" stroke-width="8"/><path d="M46 62V44M57 62V44M68 62V44" fill="none" stroke="#d6dfdb" stroke-width="3.6"/>' +
      '<circle cx="46" cy="40" r="5" fill="#c8212f"/><circle cx="57" cy="40" r="5" fill="#c8212f"/><circle cx="68" cy="40" r="5" fill="#c8212f"/>' +
      '<path d="M82 55C96 53 104 43 110 28L114 96C104 82 96 72 82 69z" fill="#d6dfdb"/>' +
      '<ellipse cx="112" cy="62" rx="5.5" ry="34" fill="#5e0b17"/>' +
      '<path d="M14 59H78" fill="none" stroke="#fff" stroke-width="1.8" opacity=".75"/>' +
      '<path d="M86 56C96 54 102 46 106 38" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>' +
      '<circle cx="8" cy="62" r="5.5" fill="#f6ead4"/></g></svg>',
    cuatro:
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g transform="rotate(14 60 60)" ' + K + '>' +
      '<rect x="55" y="12" width="10" height="56" rx="2" fill="#2b1710"/>' +
      '<path d="M55 22h10M55 31h10M55 40h10M55 49h10M55 58h10" fill="none" stroke="#f6ead4" stroke-width="1.4"/>' +
      '<rect x="50" y="2" width="20" height="16" rx="4" fill="#6b3a1c"/>' +
      '<circle cx="47" cy="6" r="2.6" fill="#f6ead4" stroke="none"/><circle cx="47" cy="13" r="2.6" fill="#f6ead4" stroke="none"/><circle cx="73" cy="6" r="2.6" fill="#c8212f" stroke="none"/><circle cx="73" cy="13" r="2.6" fill="#c8212f" stroke="none"/>' +
      '<ellipse cx="60" cy="72" rx="22" ry="17" fill="#1b0b0c" stroke-width="6"/><ellipse cx="60" cy="96" rx="29" ry="22" fill="#1b0b0c" stroke-width="6"/>' +
      '<ellipse cx="60" cy="72" rx="22" ry="17" fill="#b86a2e" stroke="none"/><ellipse cx="60" cy="96" rx="29" ry="22" fill="#b86a2e" stroke="none"/>' +
      '<path d="M40 100c-1-9 3-16 10-21" fill="none" stroke="#e6a566" stroke-width="4"/>' +
      '<circle cx="60" cy="90" r="8" fill="#1b0b0c"/><circle cx="60" cy="90" r="11" fill="none" stroke="#f6ead4" stroke-width="2"/>' +
      '<rect x="50" y="106" width="20" height="5" rx="2" fill="#2b1710"/>' +
      '<path d="M57 14V108M63 14V108" fill="none" stroke="#f6ead4" stroke-width="1.2"/></g></svg>'
  };
  var NOTE_SVG = '<svg viewBox="0 0 18 36" aria-hidden="true" focusable="false"><ellipse cx="6.5" cy="29" rx="6.5" ry="4.6" transform="rotate(-22 6.5 29)" fill="currentColor"/><path d="M12 28V3c1 6 7 7 5 15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

  /* ---------------- Opening state + countdown ---------------- */
  function initCountdown() {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    var openEls = $$('[data-opening]');
    var wrap = $('[data-countdown]');
    var d = $('[data-cd-d]'), h = $('[data-cd-h]'), m = $('[data-cd-m]'), s = $('[data-cd-s]');
    var meas = $('[data-measures]'), label = $('[data-cd-label]'), status = $('[data-status]');
    function say(t) { openEls.forEach(function (e) { e.textContent = t; }); }
    function tick() {
      var now = Date.now(), t = open.getTime() - now;
      if (isNaN(open.getTime())) { say('Opening night soon'); return; }
      if (t > 0) {
        say('Opening night: ' + fmt.format(open));
        var secs = Math.floor(t / 1000);
        if (d) d.textContent = pad2(Math.floor(secs / 86400));
        if (h) h.textContent = pad2(Math.floor(secs % 86400 / 3600));
        if (m) m.textContent = pad2(Math.floor(secs % 3600 / 60));
        if (s) s.textContent = pad2(secs % 60);
        return;
      }
      var txt = (now < close.getTime() || isNaN(close.getTime())) ? 'Now Open' : 'See you next Navidad';
      say(txt);
      if (wrap) {
        if (meas) meas.hidden = true;
        if (label) label.hidden = true;
        if (status) { status.hidden = false; status.textContent = txt; }
      }
    }
    tick();
    if (wrap || openEls.length) {
      setInterval(function () { if (!document.hidden) tick(); }, 1000);
    }
  }

  /* ---------------- Instruments: inject art, tap to shake ---------------- */
  function initInstruments() {
    $$('[data-instrument]').forEach(function (el) {
      var art = INSTR[el.getAttribute('data-instrument')];
      if (!art) return;
      var host = $('.bob', el) || el;
      host.insertAdjacentHTML('afterbegin', art);
    });
  }
  function shake(el) {
    el.classList.remove('shaking');
    void el.offsetWidth;
    el.classList.add('shaking');
    setTimeout(function () { el.classList.remove('shaking'); }, 700);
    var p = document.createElement('span');
    p.className = 'puff';
    p.setAttribute('aria-hidden', 'true');
    p.style.setProperty('--dx', (Math.random() * 50 - 25).toFixed(0) + 'px');
    p.style.setProperty('--rot', (Math.random() * 50 - 25).toFixed(0) + 'deg');
    p.innerHTML = NOTE_SVG;
    el.appendChild(p);
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1000);
    boost = 4;
  }
  function initShake() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-instrument]') : null;
      if (el) shake(el);
    });
  }

  /* ---------------- Groove: equalizer + bouncing notes on son clave 3-2 ---------------- */
  var CLAVE = [0, 3, 6, 10, 12], STEPS = 16, STEP_MS = 150, NOTE_Y = [25, 13, 1, 37, 25];
  var grooves = [], stepListeners = [], boost = 0;

  function buildGroove(el) {
    el.innerHTML = '<div class="g-staff"></div><div class="g-bars"></div><div class="g-pips"></div>';
    var staff = $('.g-staff', el), bars = $('.g-bars', el), pips = $('.g-pips', el);
    var notes = [], barEls = [], pipEls = [], v = [], i;
    CLAVE.forEach(function (st, k) {
      var n = document.createElement('span');
      n.className = 'g-note';
      n.style.left = ((st + 0.5) / STEPS * 100) + '%';
      n.style.setProperty('--y', NOTE_Y[k] + 'px');
      n.innerHTML = NOTE_SVG;
      staff.appendChild(n);
      notes.push(n);
    });
    for (i = 0; i < STEPS; i++) {
      var b = document.createElement('i');
      var hit = CLAVE.indexOf(i) >= 0;
      if (hit) b.className = 'hit';
      bars.appendChild(b); barEls.push(b);
      var p = document.createElement('i');
      if (hit) p.className = 'on';
      pips.appendChild(p); pipEls.push(p);
      v.push(hit ? 0.9 : 0.3);
    }
    function apply() {
      for (var j = 0; j < STEPS; j++) barEls[j].style.transform = 'scaleY(' + Math.max(0.12, Math.min(1, v[j])).toFixed(3) + ')';
    }
    var prev = -1;
    var g = {
      tick: function (step) {
        var hitIdx = CLAVE.indexOf(step), j;
        for (j = 0; j < STEPS; j++) v[j] = Math.max(0.14, v[j] * 0.68);
        if (boost > 0) for (j = 0; j < STEPS; j++) v[j] = Math.max(v[j], 0.45 + Math.random() * 0.5);
        v[step] = hitIdx >= 0 ? 0.9 + Math.random() * 0.1 : 0.38 + Math.random() * 0.2;
        var far = (step + 8) % STEPS;
        v[far] = Math.max(v[far], 0.25 + Math.random() * 0.25);
        apply();
        if (prev >= 0) pipEls[prev].classList.remove('now');
        pipEls[step].classList.add('now');
        prev = step;
        if (hitIdx >= 0) {
          var n = notes[hitIdx];
          n.classList.add('lit');
          setTimeout(function () { n.classList.remove('lit'); }, 300);
          var svg = n.firstChild;
          if (svg && svg.animate) {
            svg.animate(
              [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-24px) rotate(-10deg)', offset: 0.4 }, { transform: 'translateY(0) rotate(0deg)' }],
              { duration: 480, easing: 'cubic-bezier(.23,1,.32,1)' }
            );
          }
        }
      },
      still: function () {
        for (var j = 0; j < STEPS; j++) v[j] = CLAVE.indexOf(j) >= 0 ? 0.95 : 0.3;
        apply();
      }
    };
    grooves.push(g);
    return g;
  }

  /* ---------------- Parade: the procession walks sideways with the scroll ---------------- */
  var parades = [];
  function buildParade(el) {
    var track = $('.parade-track', el);
    if (!track) return;
    var base = document.body.getAttribute('data-assets') || '../../assets/';
    var flags = (NB.flags && NB.flags.length) ? NB.flags : [];
    var seq = ['guiro', 0, 1, 'maracas', 2, 3, 'tambora', 4, 5, 'trumpet', 6, 7, 8, 'cuatro'];
    var html = '', fi = 0;
    seq.forEach(function (it, idx) {
      if (typeof it === 'string') {
        html += '<button class="march" type="button" data-instrument="' + it + '" aria-label="Shake the ' + it + '" style="--i:' + (idx % 5) + '"><span class="bob"></span></button>';
      } else if (flags[it]) {
        var f = flags[it];
        html += '<div class="carry" aria-hidden="true"><span class="bob" style="--i:' + (idx % 5) + '"><span class="pole"></span><span class="pennant" style="--i:' + (fi++) + '"><img src="' + base + 'flags/' + f.code + '.' + f.ext + '" alt="" width="62" height="41" loading="lazy"></span></span></div>';
      }
    });
    track.innerHTML = html;
    $$('[data-instrument]', track).forEach(function (b) {
      var art = INSTR[b.getAttribute('data-instrument')];
      var bob = $('.bob', b);
      if (art && bob) bob.insertAdjacentHTML('afterbegin', art);
    });
    var loop = track.scrollWidth;
    if (!loop) return;
    var reps = Math.ceil((window.innerWidth || 1440) / loop) + 1, r;
    var one = track.innerHTML;
    for (r = 1; r < reps; r++) {
      var tmp = document.createElement('div');
      tmp.innerHTML = one;
      $$('[data-instrument]', tmp).forEach(function (b) { b.setAttribute('tabindex', '-1'); b.setAttribute('aria-hidden', 'true'); });
      while (tmp.firstChild) track.appendChild(tmp.firstChild);
    }
    parades.push({ el: el, track: track, loop: loop, dir: parseInt(el.getAttribute('data-dir'), 10) || 1, last: null });
  }
  function updateParades(drift) {
    var sy = window.pageYOffset || 0;
    parades.forEach(function (p) {
      var pos = (sy * 0.6 + drift) % p.loop;
      var x = p.dir > 0 ? -pos : -p.loop + pos;
      var rx = Math.round(x * 2) / 2;
      if (rx !== p.last) { p.track.style.transform = 'translate3d(' + rx + 'px,0,0)'; p.last = rx; }
    });
  }

  /* ---------------- Clock: one rAF loop drives groove, counts and parade ---------------- */
  function startClock() {
    var last = 0, acc = 0, step = -1, drift = 0;
    function frame(t) {
      var dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      acc += dt;
      drift += dt * 0.014;
      while (acc >= STEP_MS) {
        acc -= STEP_MS;
        step = (step + 1) % STEPS;
        grooves.forEach(function (g) { g.tick(step); });
        stepListeners.forEach(function (f) { f(step); });
        if (boost > 0 && step % 2 === 1) boost--;
      }
      updateParades(drift);
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', function () { last = 0; });
    requestAnimationFrame(frame);
  }

  /* ---------------- Nav ---------------- */
  function initNav() {
    var burger = $('[data-burger]'), menu = $('[data-menu]');
    if (!burger || !menu) return;
    function setOpen(o) {
      menu.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !e.target.closest('.bar')) setOpen(false);
    });
  }

  /* ---------------- Reveals ---------------- */
  function initReveals() {
    var els = $$('.reveal');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- Flags ---------------- */
  function initFlags() {
    var cap = $('[data-flag-cap]');
    $$('.bearer button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (cap) cap.textContent = b.getAttribute('data-flag') || '';
        b.classList.remove('wave');
        void b.offsetWidth;
        b.classList.add('wave');
        setTimeout(function () { b.classList.remove('wave'); }, 900);
        boost = 3;
      });
    });
  }

  /* ---------------- Reserve actions ---------------- */
  function initReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl);
    });
    $$('[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = btn.getAttribute('data-action');
        var group = (a === 'large' || a === 'private');
        if (!group && NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
        if (group && NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: party inquiry'); return; }
        var soon = $('[data-soon]', btn.parentNode);
        if (soon) soon.hidden = false;
        if (group) {
          var target = $('#reserve'), card = $('[data-action="large"]');
          if (card && card !== btn) { var s2 = $('[data-soon]', card.parentNode); if (s2) s2.hidden = false; }
          if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---------------- Hours ---------------- */
  function parseHours(str) {
    var m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[^\dAP]+\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i.exec(str || '');
    if (!m) return null;
    function toH(h, mi, ap) { h = parseInt(h, 10) % 12; if (/pm/i.test(ap)) h += 12; return h + (mi ? parseInt(mi, 10) / 60 : 0); }
    var a = toH(m[1], m[2], m[3]), b = toH(m[4], m[5], m[6]);
    if (b <= a) b += 24;
    return { a: a, b: b };
  }
  function hourLabel(h) {
    var x = Math.round(h) % 24, ap = x >= 12 ? 'PM' : 'AM';
    return ((x % 12) || 12) + ' ' + ap;
  }
  function initHours() {
    var list = $('[data-hours]');
    if (!list || !NB.hours) return;
    var rows = NB.hours.map(function (r) { return { day: r.day, time: r.time, p: parseHours(r.time) }; });
    var ok = rows.every(function (r) { return r.p; });
    var min = 0, max = 0;
    if (ok && rows.length) {
      min = Math.min.apply(null, rows.map(function (r) { return r.p.a; }));
      max = Math.max.apply(null, rows.map(function (r) { return r.p.b; }));
    }
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    list.innerHTML = '';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      li.className = 'hr';
      var d = document.createElement('span'); d.className = 'd'; d.textContent = r.day;
      if (r.day === today) { var tag = document.createElement('em'); tag.textContent = 'Today'; d.appendChild(tag); }
      var t = document.createElement('span'); t.className = 't'; t.textContent = r.time;
      li.appendChild(d); li.appendChild(t);
      if (ok && max > min) {
        var bar = document.createElement('span'); bar.className = 'hbar'; bar.setAttribute('aria-hidden', 'true');
        var i = document.createElement('i');
        i.style.setProperty('--l', ((r.p.a - min) / (max - min)).toFixed(3));
        i.style.setProperty('--w', ((r.p.b - r.p.a) / (max - min)).toFixed(3));
        bar.appendChild(i); li.appendChild(bar);
      }
      list.appendChild(li);
    });
    var axis = $('[data-axis]');
    if (axis && ok && max > min) axis.innerHTML = '<span>' + hourLabel(min) + '</span><span>' + hourLabel(max) + '</span>';
    var closed = $('[data-closed]');
    if (closed) closed.textContent = NB.closedLine || '';
  }

  /* ---------------- Location + footer ---------------- */
  function initLocation() {
    var v = $('[data-venue]'), a = $('[data-address]'), area = $('[data-area]'), maps = $('[data-maps]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (a) a.textContent = NB.address || 'Address coming soon';
    if (area && NB.area) area.textContent = NB.area;
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
  }

  /* ---------------- Salsa count ---------------- */
  function initCounts() {
    var items = $$('[data-counts] li');
    if (!items.length) return;
    var cur = -1;
    stepListeners.push(function (step) {
      if (step % 2) return;
      var idx = step / 2;
      if (cur >= 0) items[cur].classList.remove('now');
      items[idx].classList.add('now');
      cur = idx;
    });
  }

  /* ---------------- Boot ---------------- */
  safe(initCountdown);
  safe(initInstruments);
  safe(initShake);
  safe(function () { $$('[data-groove]').forEach(buildGroove); });
  safe(function () { $$('[data-parade]').forEach(buildParade); });
  safe(initNav);
  safe(initReveals);
  safe(initFlags);
  safe(initReserve);
  safe(initHours);
  safe(initLocation);
  safe(initCounts);
  safe(function () {
    if (reduce) { grooves.forEach(function (g) { g.still(); }); updateParades(0); return; }
    if (grooves.length || parades.length) startClock();
  });
  window.__nbReady = true;
})();
