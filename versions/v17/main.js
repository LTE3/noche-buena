/* La Emisora: shared script for the entrance and the home page. No dependencies. */
(function () {
  'use strict';

  var NB = window.NB || {};
  var TZ = 'America/New_York';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var root = document.documentElement;
  root.dataset.ready = '1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function restart(el, cls) { if (!el) { return; } el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function setText(sel, txt) { $$(sel).forEach(function (n) { n.textContent = txt; }); }

  /* ---------- New York clock and hours ---------- */
  var dtf = null;
  try {
    dtf = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  } catch (e) { dtf = null; }

  function nyNow(d) {
    if (!dtf) { return { day: DAYS[d.getDay()], mins: d.getHours() * 60 + d.getMinutes() }; }
    var p = {};
    dtf.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return { day: p.weekday, mins: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
  }

  function parseTimes(str) {
    var re = /(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]?/g, m, out = [];
    while ((m = re.exec(String(str)))) {
      var h = parseInt(m[1], 10) % 12;
      if (/p/i.test(m[3])) { h += 12; }
      out.push(h * 60 + (m[2] ? parseInt(m[2], 10) : 0));
    }
    return out.length >= 2 ? out : null;
  }

  function schedule() {
    var map = {};
    (NB.hours || []).forEach(function (h) {
      var t = parseTimes(h.time);
      if (!t) { return; }
      var s = t[0], e = t[1];
      if (e <= s) { e += 1440; }
      var parts = String(h.time).split(/\s[–—-]\s/);
      map[h.day] = { s: s, e: e, from: (parts[0] || '').trim(), to: (parts[1] || '').trim(), time: h.time };
    });
    return map;
  }

  function openNow(map, now) {
    var t = nyNow(now), i = DAYS.indexOf(t.day);
    var td = map[t.day], yd = map[DAYS[(i + 6) % 7]];
    if (td && t.mins >= td.s && t.mins < td.e) { return { open: true, to: td.to }; }
    if (yd && yd.e > 1440 && t.mins + 1440 < yd.e) { return { open: true, to: yd.to }; }
    return { open: false };
  }

  function nextOpen(map, now) {
    var t = nyNow(now), i = DAYS.indexOf(t.day);
    for (var k = 0; k < 8; k++) {
      var name = DAYS[(i + k) % 7], en = map[name];
      if (en && (k > 0 || t.mins < en.s)) { return (k === 0 ? 'tonight' : name) + ' at ' + en.from; }
    }
    return null;
  }

  function fmtOpen(d) {
    try {
      var s = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
      return s.replace(/,? at /, ' at ') + ' ET';
    } catch (e) { return ''; }
  }

  function phase(now) {
    var o = new Date(NB.openingDate), c = new Date(NB.closingDate);
    if (isNaN(o.getTime()) || isNaN(c.getTime())) { return 'run'; }
    return now < o ? 'before' : (now >= c ? 'after' : 'run');
  }

  /* ---------- ON AIR lamp ---------- */
  function updateAir() {
    var now = new Date(), ph = phase(now), on = false, text = '';
    if (ph === 'before') {
      text = 'Off the air until opening night: ' + fmtOpen(new Date(NB.openingDate)) + '.';
    } else if (ph === 'after') {
      text = 'The broadcast has ended. See you next Navidad.';
    } else {
      var map = schedule(), st = openNow(map, now);
      if (st.open) {
        on = true;
        text = 'Now Open. La casa is live' + (st.to ? ' until ' + st.to : '') + '.';
      } else {
        var nx = nextOpen(map, now);
        text = 'Off the air for now' + (nx ? '. Back ' + nx + '.' : '.');
      }
    }
    $$('[data-air]').forEach(function (n) { n.setAttribute('data-state', on ? 'on' : 'off'); });
    setText('[data-air-label]', on ? 'ON AIR' : 'OFF AIR');
    setText('[data-air-text]', text);
    return ph;
  }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    if (!wrap) { return; }
    var now$ = $('[data-now]'), cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var target = new Date(NB.openingDate);
    if (!isNaN(target.getTime())) { setText('[data-open-date]', fmtOpen(target)); }
    var lastS = null, timer = null;

    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = new Date(), ph = phase(now);
      if (ph !== 'before') {
        wrap.hidden = true;
        if (now$) { now$.hidden = false; now$.textContent = ph === 'after' ? 'See you next Navidad' : 'Now Open'; }
        return;
      }
      wrap.hidden = false;
      if (now$) { now$.hidden = true; }
      var diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
      var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      if (cells.d) { cells.d.textContent = pad(d); }
      if (cells.h) { cells.h.textContent = pad(h); }
      if (cells.m) { cells.m.textContent = pad(m); }
      if (cells.s) {
        cells.s.textContent = pad(s);
        if (lastS !== null && lastS !== s) { restart(cells.s, 'tick'); }
        lastS = s;
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { start(); } });
  }

  /* ---------- the radio ---------- */
  function initRadio() {
    var radio = $('[data-radio]');
    if (!radio) { return; }
    var btns = $$('.st[data-i]', radio), n = btns.length;
    var scale = $('[data-scale]', radio), needle = $('[data-needle]', radio);
    var country = $('[data-country]', radio), genre = $('[data-genre]', radio), knob = $('[data-knob]', radio);
    if (!n || !scale || !needle || !country || !genre) { return; }

    var idx = 0, touched = false, flashT = null, previewIdx = -1, lastF = 0, drag = null, suppress = false;

    function posOf(i) { return (i + 0.5) / n; }
    function flash() {
      radio.classList.add('is-tuning');
      clearTimeout(flashT);
      flashT = setTimeout(function () { radio.classList.remove('is-tuning'); }, 170);
    }
    function label(i) {
      var b = btns[i];
      country.textContent = b.getAttribute('data-name') || '';
      genre.textContent = b.getAttribute('data-genre') || '';
      restart(country, 'swap');
      restart(genre, 'swap');
    }
    function tune(i, quiet) {
      i = Math.max(0, Math.min(n - 1, i));
      var changed = i !== idx;
      idx = i;
      var b = btns[i];
      radio.style.setProperty('--pos', posOf(i).toFixed(4));
      radio.style.setProperty('--knob', (-120 + (i / (n - 1)) * 240).toFixed(1) + 'deg');
      radio.style.setProperty('--beat', (120 / (parseFloat(b.getAttribute('data-bpm')) || 100)).toFixed(3) + 's');
      btns.forEach(function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      needle.setAttribute('aria-valuenow', String(i));
      needle.setAttribute('aria-valuetext', b.getAttribute('data-name') || '');
      if (changed || previewIdx !== -1) {
        if (!quiet) { flash(); }
        label(i);
      }
      previewIdx = -1;
    }

    function fracFrom(e) {
      var r = scale.getBoundingClientRect();
      return Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1)));
    }
    function nearest(f) { return Math.max(0, Math.min(n - 1, Math.floor(f * n))); }

    scale.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      drag = { x: e.clientX, id: e.pointerId, moving: false };
    });
    scale.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) { return; }
      if (!drag.moving) {
        if (Math.abs(e.clientX - drag.x) < 6) { return; }
        drag.moving = true;
        touched = true;
        try { scale.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        radio.classList.add('is-dragging');
      }
      lastF = fracFrom(e);
      radio.style.setProperty('--pos', lastF.toFixed(4));
      var near = nearest(lastF);
      if (near !== previewIdx && near !== idx) {
        previewIdx = near;
        flash();
        label(near);
      } else if (near === idx && previewIdx !== -1) {
        previewIdx = -1;
        label(idx);
      }
    });
    function endDrag(e) {
      if (!drag || (e && e.pointerId !== drag.id)) { return; }
      var d = drag;
      drag = null;
      if (!d.moving) { return; }
      radio.classList.remove('is-dragging');
      suppress = true;
      setTimeout(function () { suppress = false; }, 80);
      var target = nearest(lastF);
      var wasPreview = previewIdx;
      if (wasPreview === target) { idx = -1; }
      tune(target, true);
    }
    scale.addEventListener('pointerup', endDrag);
    scale.addEventListener('pointercancel', endDrag);

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (suppress) { return; }
        touched = true;
        tune(parseInt(b.getAttribute('data-i'), 10) || 0);
      });
    });
    scale.addEventListener('click', function (e) {
      if (suppress || e.target.closest('.st')) { return; }
      touched = true;
      tune(nearest(fracFrom(e)));
    });

    needle.addEventListener('keydown', function (e) {
      var k = e.key, to = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') { to = idx + 1; }
      else if (k === 'ArrowLeft' || k === 'ArrowDown') { to = idx - 1; }
      else if (k === 'Home') { to = 0; }
      else if (k === 'End') { to = n - 1; }
      if (to !== null) { e.preventDefault(); touched = true; tune(to); }
    });
    $$('[data-step]', radio).forEach(function (s) {
      s.addEventListener('click', function () {
        touched = true;
        var d = parseInt(s.getAttribute('data-step'), 10) || 1;
        tune((idx + d + n) % n);
      });
    });
    if (knob) { knob.addEventListener('click', function () { touched = true; tune((idx + 1) % n); }); }

    tune(0, true);
    setTimeout(function () { if (!touched) { tune(1); } }, 950);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = $('.nav'), burger = $('[data-burger]');
    if (!nav || !burger) { return; }
    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    $$('.menu a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !nav.contains(e.target)) { setMenu(false); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) { setMenu(false); } });
  }

  /* ---------- scroll reveals ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) { return; }
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) {
      var sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var i = sibs.indexOf(el);
      if (i > 0) { el.style.transitionDelay = Math.min(i, 4) * 60 + 'ms'; }
      io.observe(el);
    });
  }

  /* ---------- reserve buttons ---------- */
  function initReserve() {
    $$('[data-reserve-top]').forEach(function (a) {
      if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
    });
    $$('[data-reserve]').forEach(function (a) {
      var kind = a.getAttribute('data-reserve');
      var card = a.closest('.preset') || $('[data-large-card]');
      if (kind !== 'large' && NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; return; }
      if (kind === 'large' && NB.email) { a.href = 'mailto:' + NB.email; return; }
      a.addEventListener('click', function (e) {
        var inReserve = !!a.closest('#reserve');
        if (inReserve) { e.preventDefault(); }
        if (!card) { return; }
        restart(card, 'is-pressed');
        setTimeout(function () { card.classList.remove('is-pressed'); }, 220);
        var note = $('[data-soon]', card);
        if (note) { note.hidden = false; }
      });
    });
  }

  /* ---------- hours as a broadcast schedule ---------- */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt) { n.textContent = txt; }
    return n;
  }
  function fmtHour(mins) {
    var h = Math.round(mins / 60) % 24, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ' ' + ap;
  }
  function initHours() {
    var rows = $('[data-rows]'), axis = $('[data-axis]');
    if (!rows) { return; }
    var map = schedule(), list = NB.hours || [];
    var a0 = Infinity, a1 = -Infinity;
    list.forEach(function (h) { var m = map[h.day]; if (m) { a0 = Math.min(a0, m.s); a1 = Math.max(a1, m.e); } });
    var span = a1 - a0;
    if (!isFinite(span) || span <= 0) { a0 = 1020; span = 540; }
    if (axis) {
      axis.textContent = '';
      for (var k = 0; k <= 3; k++) { axis.appendChild(el('span', '', fmtHour(a0 + span * k / 3))); }
    }
    var today = nyNow(new Date()).day;
    rows.textContent = '';
    list.forEach(function (h) {
      var m = map[h.day], row = el('div', 'srow' + (h.day === today ? ' is-today' : ''));
      var day = el('span', 'srow__day', h.day);
      if (h.day === today) { day.appendChild(el('span', 'srow__tag', 'Today')); }
      var bar = el('span', 'srow__bar'), fill = document.createElement('i');
      if (m) {
        fill.style.setProperty('--s', ((m.s - a0) / span).toFixed(4));
        fill.style.setProperty('--w', ((m.e - m.s) / span).toFixed(4));
      } else {
        fill.style.setProperty('--s', '0'); fill.style.setProperty('--w', '1');
      }
      bar.appendChild(fill);
      row.appendChild(day);
      row.appendChild(el('span', 'srow__time', h.time));
      row.appendChild(bar);
      rows.appendChild(row);
    });
    if (NB.closedLine) { setText('[data-closed]', NB.closedLine); }
  }

  /* ---------- location + footer facts ---------- */
  function initLocation() {
    if (NB.venue) { setText('[data-venue]', NB.venue); }
    if (NB.area) { setText('[data-area]', NB.area); }
    if (NB.address) { setText('[data-address]', NB.address); }
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-maps="apple"]'), go = $('[data-maps="google"]');
      if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
      if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------- go ---------- */
  document.addEventListener('visibilitychange', function () { root.classList.toggle('is-hidden', document.hidden); });

  updateAir();
  setInterval(function () { if (!document.hidden) { updateAir(); } }, 30000);
  initCountdown();
  initRadio();
  initNav();
  initReveal();
  initReserve();
  initHours();
  initLocation();
})();
