/* Noche Buena, "Skywriting". Shared by the entrance and home pages. Every query is guarded. */
(function () {
  'use strict';
  window.__nbOK = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ================= SKYWRITER (signature) =================
     A biplane flies across, and the dotted letters appear behind it.
     rows = [data-row] elements (each is clipped from the right), plane = [data-plane]. */
  function Writer(sk) {
    this.sk = sk;
    this.rows = $$('[data-row]', sk);
    this.plane = $('[data-plane]', sk);
    this.raf = 0;
  }
  Writer.prototype.reveal = function () {
    this.rows.forEach(function (r) { r.style.clipPath = 'none'; });
    if (this.plane) { this.plane.style.visibility = 'hidden'; }
  };
  Writer.prototype.run = function (dur) {
    var rows = this.rows, plane = this.plane, sk = this.sk, self = this;
    if (this.raf) { window.cancelAnimationFrame(this.raf); this.raf = 0; }
    if (!rows.length) { return; }
    if (reduce || !plane || !window.requestAnimationFrame) { this.reveal(); return; }
    rows.forEach(function (r) { r.style.clipPath = 'inset(0 100% 0 0)'; });
    plane.style.visibility = 'visible';
    var n = rows.length, seg = dur / n, start = null;

    function frame(ts) {
      if (start === null) { start = ts; }
      var el = ts - start;
      if (el >= dur) { self.raf = 0; self.reveal(); return; }
      var i = Math.min(n - 1, Math.floor(el / seg));
      var p = Math.min(1, (el - i * seg) / seg);
      var W = sk.clientWidth || 360;
      var sr = sk.getBoundingClientRect();
      var rr = rows[i].getBoundingClientRect();
      var x = -90 + p * (W + 180);
      var left = rr.left - sr.left, width = rr.width || 1;
      var front = Math.max(0, Math.min(1, (x + 12 - left) / width));
      var cy = rr.top - sr.top + rr.height * 0.52;
      var wig = Math.sin(p * Math.PI * 9) * rr.height * 0.1;
      var ang = Math.cos(p * Math.PI * 9) * 6 - 2;
      for (var j = 0; j < n; j++) {
        if (j < i) { rows[j].style.clipPath = 'none'; }
        else if (j > i) { rows[j].style.clipPath = 'inset(0 100% 0 0)'; }
      }
      rows[i].style.clipPath = 'inset(0 ' + ((1 - front) * 100).toFixed(2) + '% 0 0)';
      plane.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (cy - 22 + wig).toFixed(1) + 'px,0) rotate(' + ang.toFixed(1) + 'deg)';
      self.raf = window.requestAnimationFrame(frame);
    }
    this.raf = window.requestAnimationFrame(frame);
  };

  function initWriters() {
    var all = $$('[data-sk]');
    var mains = [];
    var padSk = null;
    all.forEach(function (sk) {
      var w = new Writer(sk);
      if (sk.hasAttribute('data-pad')) { padSk = w; } else { mains.push(w); }
    });

    mains.forEach(function (w) {
      var go = function () { w.run(1400); };
      /* start on the next frame so layout is settled */
      window.requestAnimationFrame(function () { window.requestAnimationFrame(go); });
      var h = w.sk.closest ? w.sk.closest('.skyh') : null;
      if (h) { h.addEventListener('click', go); }
      $$('[data-replay]').forEach(function (b) { b.addEventListener('click', go); });
    });

    if (padSk) { initPad(padSk); }
  }

  function initPad(writer) {
    var t = $('[data-pad-text]', writer.sk);
    var form = $('[data-pad-form]');
    var input = $('[data-pad-in]');
    var chips = $$('[data-word]');
    if (!t) { return; }
    var busy = false;

    function fit(word) {
      var fs = 88;
      t.textContent = word;
      t.setAttribute('font-size', fs);
      try {
        var w = t.getComputedTextLength();
        if (w > 336) { fs = Math.max(34, Math.floor(fs * 336 / w)); t.setAttribute('font-size', fs); }
      } catch (e) { fs = word.length > 8 ? 56 : 88; t.setAttribute('font-size', fs); }
      t.style.strokeWidth = (fs * 0.07).toFixed(1);
      t.style.strokeDasharray = '0.01 ' + (fs * 0.125).toFixed(1);
    }
    function write(word) {
      word = (word || '').replace(/\s+/g, ' ').trim().slice(0, 14);
      if (!word) { if (input) { input.focus(); } return; }
      fit(word);
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-word') === word ? 'true' : 'false'); });
      writer.run(Math.min(2400, 800 + word.length * 110));
      busy = true;
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var word = c.getAttribute('data-word');
        if (input) { input.value = ''; }
        write(word);
      });
    });
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        write(input ? input.value : '');
      });
    }

    var started = false;
    function first() {
      if (started) { return; }
      started = true;
      write('Feliz Navidad');
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { io.disconnect(); first(); }
        });
      }, { threshold: 0.5 });
      io.observe(writer.sk);
    } else {
      first();
    }
    /* if nothing ever starts it, make sure the words are readable */
    window.setTimeout(function () { if (!started && !busy) { writer.reveal(); } }, 12000);
  }

  /* ---------- countdown (entrance) ---------- */
  function initCountdown() {
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var pre = $$('[data-cd-pre]');
    var msg = $('[data-cd-msg]');
    var dateEl = $('[data-cd-date]');
    if (!cells.d || !NB.openingDate) { return; }
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    if (isNaN(open)) { return; }
    if (dateEl) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(open)) + ' (New York time)';
      } catch (e) { dateEl.textContent = ''; }
    }
    var last = {};
    function put(k, v) {
      var el = cells[k];
      if (!el || last[k] === v) { return; }
      last[k] = v;
      el.textContent = v;
    }
    function showPre(on) { pre.forEach(function (el) { el.hidden = !on; }); }
    function tick() {
      if (document.hidden) { return; }
      var now = Date.now();
      if (now < open) {
        showPre(true);
        if (msg) { msg.hidden = true; }
        var diff = Math.floor((open - now) / 1000);
        put('d', pad(Math.floor(diff / 86400)));
        put('h', pad(Math.floor(diff % 86400 / 3600)));
        put('m', pad(Math.floor(diff % 3600 / 60)));
        put('s', pad(diff % 60));
      } else {
        showPre(false);
        if (msg) {
          msg.hidden = false;
          msg.textContent = (!isNaN(close) && now >= close) ? 'See you next Navidad' : 'Now Open';
        }
      }
    }
    tick();
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(el) {
    var card = el.closest ? el.closest('[data-card]') : null;
    var s = card ? $('.soon', card) : null;
    if (s) { s.hidden = false; }
  }
  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
      } else if (a.hasAttribute('data-soon')) {
        a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function () { showSoon(a); });
      }
    });
  }

  /* ---------- hours, location, footer ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      list.textContent = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'hours__d'; d.textContent = h.day;
        var dot = document.createElement('i');
        var t = document.createElement('span'); t.className = 'hours__t'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dot); li.appendChild(t);
        list.appendChild(li);
      });
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) { cl.textContent = NB.closedLine; }
    var v = $('[data-venue]'); if (v && NB.venue) { v.textContent = NB.venue; }
    var ar = $('[data-area]'); if (ar && NB.area) { ar.textContent = NB.area; }
    var ad = $('[data-address]'); if (ad && NB.address) { ad.textContent = NB.address; }
    var maps = $('[data-maps]');
    var nomap = $('[data-nomap]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]', maps), gg = $('[data-google]', maps);
      if (ap) { ap.setAttribute('href', 'https://maps.apple.com/?q=' + q); }
      if (gg) { gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q); }
      maps.hidden = false;
      if (nomap) { nomap.hidden = true; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      var link = $('[data-ig-link]', ig);
      if (link) { link.setAttribute('href', 'https://instagram.com/' + NB.instagram); ig.hidden = false; }
    }
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $('.burger'), panel = $('#menu');
    if (!btn || !panel) { return; }
    function set(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
    document.addEventListener('click', function (e) {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) { set(false); }
    });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function init() {
    initCountdown();
    initReserve();
    initFacts();
    initMenu();
    initReveal();
    initWriters();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
