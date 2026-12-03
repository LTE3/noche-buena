/* Noche Buena x047: the tailor shop. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var D = document, R = D.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(fn) { try { fn(); } catch (e) { /* keep the page alive */ } }

  /* ---------- facts from config ---------- */
  safe(function () {
    $$('[data-nb]').forEach(function (el) {
      var k = el.getAttribute('data-nb');
      if (NB[k]) el.textContent = NB[k];
    });
    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      var dur = function (t) {
        var m = /(\d+)\s*(AM|PM)\s*[–\-]\s*(\d+)\s*(AM|PM)/i.exec(t);
        if (!m) return 9;
        var a = (+m[1] % 12) + (/pm/i.test(m[2]) ? 12 : 0);
        var b = (+m[3] % 12) + (/pm/i.test(m[4]) ? 12 : 0);
        return ((b - a + 24) % 24) || 24;
      };
      var ds = NB.hours.map(function (h) { return dur(h.time); });
      var mx = Math.max.apply(null, ds);
      hrs.innerHTML = NB.hours.map(function (h, i) {
        var len = Math.max(76, Math.round(ds[i] / mx * 100));
        return '<div class="tapeday rv" style="--len:' + len + '%;--d:' + (i * 0.06).toFixed(2) + 's"><span class="td-d">' + esc(h.day) + '</span><span class="td-t">' + esc(h.time) + '</span></div>';
      }).join('');
    }
    var cl = $('[data-closed]');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var q = NB.mapsQuery;
    $$('[data-map]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      var enc = encodeURIComponent(q);
      a.href = a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + enc : 'https://www.google.com/maps/search/?api=1&query=' + enc;
      a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    $$('[data-ig]').forEach(function (a) {
      if (!NB.instagram) { a.hidden = true; return; }
      a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
    });
    var pl = $('[data-package-list]');
    if (pl && NB.packageIncludes && NB.packageIncludes.length) {
      pl.innerHTML = NB.packageIncludes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
  });

  /* ---------- reserve buttons ---------- */
  safe(function () {
    function soon(a) {
      var card = a.closest('[data-card]');
      var s = card && $('[data-soon]', card);
      if (s) s.hidden = false;
    }
    function ping() {
      var card = $('[data-card="large"]');
      if (!card) return;
      setTimeout(function () {
        card.classList.remove('ping'); void card.offsetWidth; card.classList.add('ping');
        setTimeout(function () { card.classList.remove('ping'); }, 1600);
      }, 500);
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('#reserve')) { e.preventDefault(); soon(a); } else { ping(); }
      });
    });
  });

  /* ---------- countdown ---------- */
  safe(function () {
    var nums = $$('[data-cd]');
    if (!nums.length) return;
    var o = Date.parse(NB.openingDate), c = Date.parse(NB.closingDate);
    var dateEl = $('[data-cd-date]');
    if (dateEl && !isNaN(o)) {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      dateEl.textContent = f.format(new Date(o)) + ' ET';
    }
    var cur = '', timer = 0;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      var st = (isNaN(o) || now < o) ? 'before' : ((isNaN(c) || now < c) ? 'open' : 'closed');
      if (st !== cur) {
        cur = st;
        $$('[data-when]').forEach(function (el) { el.hidden = el.getAttribute('data-when') !== st; });
      }
      if (st === 'before' && !isNaN(o)) {
        var t = Math.max(0, Math.floor((o - now) / 1000));
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        nums.forEach(function (el) {
          var k = el.getAttribute('data-cd');
          var s = k === 'd' ? String(v.d) : pad(v[k]);
          if (el.textContent !== s) el.textContent = s;
        });
      }
    }
    function start() { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    D.addEventListener('visibilitychange', function () { if (D.hidden) clearInterval(timer); else start(); });
    start();
  });

  /* ---------- menu ---------- */
  safe(function () {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.classList.toggle('open', open);
      burger.classList.toggle('on', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function (e) { e.stopPropagation(); set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('click', function (e) { if (!panel.contains(e.target)) set(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });

  /* ---------- reveals ---------- */
  safe(function () {
    var items = $$('.rv');
    function all() { items.forEach(function (el) { el.classList.add('in'); }); }
    if (reduce || !('IntersectionObserver' in window)) { all(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  });

  /* ---------- tape pointer on the top bar ---------- */
  safe(function () {
    var ptr = $('[data-ptr]'), ro = $('[data-readout]'), bar = $('.bar');
    if (!ptr || !bar) return;
    var queued = false;
    function upd() {
      queued = false;
      var max = R.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      var w = bar.clientWidth;
      ptr.style.transform = 'translateX(' + (8 + p * (w - 16)).toFixed(1) + 'px)';
      if (ro) ro.textContent = Math.round(p * 60) + ' in';
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; window.requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });

  /* ---------- jackets with sewn buttons ---------- */
  safe(function () {
    var SPOTS = {
      1: [[100, 104]],
      3: [[100, 78], [100, 106], [100, 134]],
      6: [[80, 82], [120, 82], [80, 108], [120, 108], [80, 134], [120, 134]]
    };
    function jacket(n) {
      var spots = SPOTS[n] || SPOTS[1];
      var sz = n === 6 ? 24 : 28;
      var s = '<svg viewBox="0 0 200 170">' +
        '<path d="M52 16L86 6 100 28 114 6 148 16 190 46 178 160H22L10 46Z" fill="url(#cloth)" stroke="#4A0715" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M52 16L38 70 24 158M148 16L162 70 176 158" fill="none" stroke="#4A0715" stroke-opacity=".55" stroke-width="1.5"/>' +
        '<path d="M86 6L100 38 84 64 58 44 68 20Z" fill="url(#clothd)" stroke="#4A0715" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M114 6L100 38 116 64 142 44 132 20Z" fill="url(#clothd)" stroke="#4A0715" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M86 12L97 36 82 59 62 44 70 24ZM114 12L103 36 118 59 138 44 130 24Z" fill="none" stroke="#FBE3A0" stroke-width="1.3" stroke-dasharray="3.5 3.5" opacity=".85"/>' +
        '<path d="M100 40V156" stroke="#FBE3A0" stroke-width="1.3" stroke-dasharray="3.5 3.5" opacity=".7"/>' +
        '<path d="M26 150H174" stroke="#FBE3A0" stroke-width="1.5" stroke-dasharray="4 4" opacity=".85"/>' +
        '<path d="M34 120H66M134 120H166" stroke="#4A0715" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M34 124H66M134 124H166" stroke="#FBE3A0" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/>' +
        '<path d="M132 98L152 94 150 106 134 108Z" fill="#F7E9CF" stroke="#B3122B" stroke-width="1"/>' +
        '<path d="M60 70Q54 100 50 140" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6" stroke-linecap="round"/>';
      spots.forEach(function (p, i) {
        s += '<g class="bt-g" style="--j:' + i + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (sz / 2 + 1) + '" fill="rgba(0,0,0,0)"/>' +
          '<use href="#button" x="' + (p[0] - sz / 2) + '" y="' + (p[1] - sz / 2) + '" width="' + sz + '" height="' + sz + '"/></g>';
      });
      return s + '</svg>';
    }
    $$('[data-jacket]').forEach(function (el) {
      el.innerHTML = jacket(parseInt(el.getAttribute('data-jacket'), 10) || 1);
      el.style.cursor = 'pointer';
      el.addEventListener('click', function () {
        if (reduce) return;
        $$('.bt-g', el).forEach(function (g, i) {
          g.classList.remove('twirl');
          void g.getBoundingClientRect();
          g.style.animationDelay = (i * 70) + 'ms';
          g.classList.add('twirl');
        });
      });
    });
  });

  /* ---------- the party tape ---------- */
  safe(function () {
    var tape = $('[data-tape]');
    if (!tape) return;
    var pull = $('[data-pull]'), tab = $('[data-tab]'), out = $('[data-mout]'), note = $('[data-mnote]');
    var bt = $('[data-mtable]'), bl = $('[data-mlarge]');
    if (!pull || !tab) return;
    var val = 4, W = 0, PAD = 22, drag = false, near = false, sx = 0, sy = 0, moved = false;

    function xOf(v) { return PAD + (v - 1) / 11 * (W - 2 * PAD); }
    function place(x) {
      pull.style.transform = 'translateX(' + (x - W).toFixed(1) + 'px)';
      tab.style.transform = 'translateX(' + (x - PAD).toFixed(1) + 'px)';
    }
    function text(v) {
      var t, n;
      if (v <= 6) { t = v === 1 ? 'A table for 1' : 'A table for ' + v; n = 'Tables seat 1 to 6 guests.'; }
      else if (v <= 9) { t = v + ' guests'; n = 'Between sizes. Tables are for 1 to 6; groups of 10 or more can inquire.'; }
      else { t = v === 12 ? '12 or more guests' : v + ' guests'; n = 'That is a large party. Groups of 10 or more can inquire.'; }
      if (out) out.textContent = t;
      if (note) note.textContent = n;
      if (bt) bt.hidden = v > 6;
      if (bl) { bl.hidden = v <= 6; bl.textContent = v <= 9 ? 'Ask About a Group' : 'Large Parties'; }
      tape.setAttribute('aria-valuenow', String(v));
      tape.setAttribute('aria-valuetext', t);
    }
    function fromX(clientX) {
      var r = tape.getBoundingClientRect();
      var x = Math.min(W - PAD, Math.max(PAD, clientX - r.left));
      var v = Math.round(1 + (x - PAD) / (W - 2 * PAD) * 11);
      if (v !== val) { val = v; text(v); }
      place(x);
    }
    function snap() { tape.classList.add('snap'); place(xOf(val)); }
    function measure() { W = tape.clientWidth; tape.classList.remove('snap'); place(xOf(val)); }

    tape.addEventListener('pointerdown', function (e) {
      var r = tape.getBoundingClientRect();
      near = Math.abs((e.clientX - r.left) - xOf(val)) < 34;
      sx = e.clientX; sy = e.clientY; moved = false; drag = near;
      try { tape.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (near) { tape.classList.remove('snap'); fromX(e.clientX); }
    });
    tape.addEventListener('pointermove', function (e) {
      if (!(e.buttons || e.pointerType === 'touch')) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 6) moved = true;
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag = true; tape.classList.remove('snap'); }
      if (drag) fromX(e.clientX);
    });
    function up(e) {
      if (!drag && !moved && e && e.type === 'pointerup') { tape.classList.remove('snap'); void tape.offsetWidth; tape.classList.add('snap'); fromX(e.clientX); place(xOf(val)); }
      else if (drag) { snap(); }
      drag = false;
    }
    tape.addEventListener('pointerup', up);
    tape.addEventListener('pointercancel', function () { if (drag) snap(); drag = false; });
    tape.addEventListener('keydown', function (e) {
      var d = 0;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -1;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = 1;
      else if (e.key === 'Home') d = -20;
      else if (e.key === 'End') d = 20;
      if (!d) return;
      e.preventDefault();
      val = Math.min(12, Math.max(1, val + d));
      text(val); snap();
    });
    if ('ResizeObserver' in window) { new ResizeObserver(measure).observe(tape); } else { window.addEventListener('resize', measure); }
    measure(); text(val);
  });
})();
