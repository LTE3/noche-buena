/* Noche Buena x097: scratch the gold foil */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- countdown ---------- */
  function initCountdown() {
    var wrap = $('[data-countdown]');
    if (!wrap) return;
    var openAt = new Date(NB.openingDate).getTime();
    var closeAt = new Date(NB.closingDate).getTime();
    var grid = $('[data-cd-grid]');
    var status = $('[data-cd-status]');
    var label = $('.cd-label', wrap);
    var dateEl = $('[data-open-date]');
    var els = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    if (dateEl && !isNaN(openAt)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(openAt)) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      if (isNaN(openAt) || now < openAt) {
        var diff = Math.max(0, openAt - now);
        var s = Math.floor(diff / 1000);
        if (els.d) els.d.textContent = pad(Math.floor(s / 86400));
        if (els.h) els.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (els.m) els.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (els.s) els.s.textContent = pad(s % 60);
        return;
      }
      if (grid) grid.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (status) {
        status.hidden = false;
        status.textContent = now < closeAt ? 'Now Open' : 'See you next Navidad';
      }
      if (label) label.textContent = now < closeAt ? 'Feliz Navidad' : 'Gracias';
      if (timer) { clearInterval(timer); timer = null; }
    }
    var timer = setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    tick();
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = $('#nav'), burger = $('#burger');
    if (!nav || !burger) return;
    function setOpen(o) {
      nav.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) setOpen(false); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      hrs.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var b = doc.createElement('b'); b.textContent = h.day;
        var sp = doc.createElement('span'); sp.textContent = h.time;
        li.appendChild(b); li.appendChild(sp); hrs.appendChild(li);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var area = $('[data-area]');
    if (area && NB.area) area.textContent = NB.area;
    var venue = $('[data-venue-line]');
    if (venue) { if (NB.venue) venue.textContent = 'Hosted at ' + NB.venue + '.'; else venue.hidden = true; }
    var addr = $('[data-address]');
    if (addr && NB.address) addr.textContent = NB.address;
    var q = NB.mapsQuery;
    $$('[data-map]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      var enc = encodeURIComponent(q);
      a.href = a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + enc : 'https://www.google.com/maps/search/?api=1&query=' + enc;
      a.hidden = false;
    });
    var insta = $('[data-insta]');
    if (insta && NB.instagram) { insta.href = 'https://instagram.com/' + NB.instagram; insta.hidden = false; }

    function showSoon(a) {
      var card = a.closest('.under');
      var s = card ? $('[data-soon]', card) : null;
      if (s) { s.hidden = false; return true; }
      return false;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('.prize') || a.closest('[data-card]')) { e.preventDefault(); showSoon(a); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    });
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (n) { io.observe(n); });
    setTimeout(function () { items.forEach(function (n) { n.classList.add('in'); }); }, 6000);
  }

  /* ---------- gold foil ---------- */
  var foils = [];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function Foil(host) {
    var self = this;
    var label = host.getAttribute('data-foil') || 'Scratch';
    var under = $('.under', host);
    var cv = doc.createElement('canvas');
    cv.className = 'foil-cv';
    cv.setAttribute('role', 'button');
    cv.tabIndex = 0;
    cv.setAttribute('aria-label', 'Reveal ' + label);
    var ctx = cv.getContext ? cv.getContext('2d') : null;
    if (!ctx) return;
    host.appendChild(cv);
    host.classList.add('has-foil');
    if (under) under.setAttribute('inert', '');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0, touched = false, done = false, down = false, last = null;
    var moved = 0, startT = 0, lastCheck = 0, auto = false;
    self.done = function () { return done; };

    function paint() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#8a5a10'); g.addColorStop(0.16, '#e9b84a'); g.addColorStop(0.3, '#fff1b0');
      g.addColorStop(0.44, '#d99a2b'); g.addColorStop(0.6, '#a8741a'); g.addColorStop(0.78, '#f3cf74'); g.addColorStop(1, '#9c6a16');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      var i, n = Math.min(320, Math.round(w * h / 420));
      for (i = 0; i < n; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,248,200,' + (Math.random() * 0.2).toFixed(2) + ')' : 'rgba(100,60,8,' + (Math.random() * 0.17).toFixed(2) + ')';
        ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 34 + 4, 1);
      }
      for (i = 0; i < n / 3; i++) {
        ctx.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.35).toFixed(2) + ')';
        ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
      }
      ctx.save();
      ctx.translate(w / 2, h / 2); ctx.rotate(-0.35);
      ctx.font = '700 12px "DM Sans",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var span = Math.max(w, h) * 1.2, row = 0;
      for (var y = -span; y < span; y += 24, row++) {
        for (var x = -span; x < span; x += 86) {
          var xx = x + (row % 2 ? 43 : 0);
          ctx.fillStyle = 'rgba(255,245,190,.35)'; ctx.fillText('RASPA', xx + 1, y + 1);
          ctx.fillStyle = 'rgba(95,55,5,.3)'; ctx.fillText('RASPA', xx, y);
        }
      }
      ctx.restore();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,243,184,.85)'; ctx.strokeRect(7, 7, w - 14, h - 14);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(90,50,5,.6)'; ctx.strokeRect(11, 11, w - 22, h - 22);
      /* label plate */
      var title = label;
      var tfs = Math.max(15, Math.min(22, w / 11));
      ctx.font = '400 ' + tfs + 'px "Rozha One",Georgia,serif';
      var words = title.split(' '), lines = [], cur = '';
      var maxW = w - 70;
      words.forEach(function (wd) {
        var t = cur ? cur + ' ' + wd : wd;
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else { cur = t; }
      });
      if (cur) lines.push(cur);
      var lw = 0; lines.forEach(function (l) { lw = Math.max(lw, ctx.measureText(l).width); });
      var ph = lines.length * (tfs * 1.2) + 34, pw = Math.min(w - 36, lw + 46);
      var px = (w - pw) / 2, py = (h - ph) / 2;
      ctx.fillStyle = 'rgba(59,7,16,.9)'; roundRect(ctx, px, py, pw, ph, 14); ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#f3cf74'; ctx.stroke();
      ctx.fillStyle = '#f3cf74'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach(function (l, k) { ctx.fillText(l, w / 2, py + 15 + tfs * 0.6 + k * tfs * 1.2); });
      ctx.font = '700 10px "DM Sans",sans-serif';
      ctx.fillStyle = '#fff1b0';
      ctx.fillText('S C R A T C H   O R   T A P', w / 2, py + ph - 13);
    }

    function size() {
      var r = host.getBoundingClientRect();
      var nw = Math.round(r.width), nh = Math.round(r.height);
      if (!nw || !nh || (nw === w && nh === h)) return;
      if (touched && !done) { finish(); return; }
      w = nw; h = nh;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    }

    function pt(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (w / (r.width || 1)), y: (e.clientY - r.top) * (h / (r.height || 1)) };
    }
    function erase(a, b, width) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width || 34;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + 0.01, b.y); ctx.stroke();
      touched = true;
    }
    function check() {
      if (done) return;
      var data;
      try { data = ctx.getImageData(0, 0, cv.width, cv.height).data; } catch (e) { return; }
      var clear = 0, total = 0, stride = 4 * 14 + 0;
      for (var i = 3; i < data.length; i += stride) { total++; if (data[i] < 40) clear++; }
      if (total && clear / total > 0.42) finish();
    }
    function finish() {
      if (done) return;
      done = true;
      cv.classList.add('gone');
      host.classList.add('revealed');
      if (under) under.removeAttribute('inert');
      sparks(host);
      setTimeout(function () { if (cv.parentNode) cv.parentNode.removeChild(cv); }, 650);
    }
    function wipe(duration) {
      if (done || auto) return;
      if (reduce) { finish(); return; }
      auto = true;
      var rows = Math.max(2, Math.ceil(h / 46)), total = rows * w, t0 = null, prev = { x: 0, y: 23 };
      var dur = duration || 900;
      function pos(d) {
        var row = Math.min(rows - 1, Math.floor(d / w));
        var off = d - row * w;
        return { x: row % 2 ? w - off : off, y: 23 + row * ((h - 46) / Math.max(1, rows - 1)) };
      }
      function step(ts) {
        if (done) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var cur = pos(p * total);
        erase(prev, cur, 70);
        prev = cur;
        if (p < 1) requestAnimationFrame(step); else finish();
      }
      requestAnimationFrame(step);
    }
    self.wipe = wipe;

    cv.addEventListener('pointerdown', function (e) {
      if (done) return;
      down = true; moved = 0; startT = Date.now();
      last = pt(e);
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!down || done) return;
      var p = pt(e);
      moved += Math.abs(p.x - last.x) + Math.abs(p.y - last.y);
      erase(last, p);
      last = p;
      var now = Date.now();
      if (now - lastCheck > 160) { lastCheck = now; check(); }
    });
    function up() {
      if (!down) return;
      down = false;
      if (moved < 10 && Date.now() - startT < 450) wipe(800); else check();
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', function () { down = false; check(); });
    cv.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wipe(800); }
    });

    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(host);
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(function () { if (!touched && !done && w) paint(); });
    }
    var delay = parseInt(host.getAttribute('data-auto'), 10);
    if (delay >= 0) setTimeout(function () { wipe(1000); }, delay);
    foils.push(self);
    self.host = host;
  }

  function sparks(host) {
    if (reduce) return;
    var box = doc.createElement('div');
    box.className = 'sparks';
    for (var i = 0; i < 14; i++) {
      var s = doc.createElement('i');
      var a = Math.random() * 6.283, d = 40 + Math.random() * 90;
      s.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px');
      s.style.setProperty('--y', Math.round(Math.sin(a) * d) + 'px');
      s.style.animationDelay = Math.round(Math.random() * 120) + 'ms';
      box.appendChild(s);
    }
    host.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1200);
  }

  function wipeWithin(scope, gap) {
    var i = 0;
    foils.forEach(function (f) {
      if (!f.host || f.done()) return;
      if (scope && !scope.contains(f.host)) return;
      setTimeout(function () { f.wipe(800); }, (i++) * (gap || 110));
    });
  }

  function initFoil() {
    if (reduce) return;
    $$('.foil-host[data-foil]').forEach(function (h) {
      try { new Foil(h); } catch (e) { /* leave content visible */ }
    });
    if ('IntersectionObserver' in window) {
      var vis = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target.classList.toggle('vis', en.isIntersecting); });
      }, { threshold: 0.1 });
      var view = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          view.unobserve(en.target);
          setTimeout(function () {
            foils.forEach(function (f) { if (f.host === en.target) f.wipe(900); });
          }, 900);
        });
      }, { threshold: 0.75 });
      foils.forEach(function (f) {
        vis.observe(f.host);
        if (f.host.hasAttribute('data-autoview')) view.observe(f.host);
      });
    }
    $$('[data-wipe-all]').forEach(function (b) {
      b.addEventListener('click', function () {
        var sel = b.getAttribute('data-wipe-all');
        wipeWithin(sel ? $(sel) : null, 120);
      });
    });
    /* tapping a nav link reveals that section */
    $$('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      a.addEventListener('click', function () {
        var t = $(id);
        if (t) setTimeout(function () { wipeWithin(t, 140); }, 500);
      });
    });
  }

  initCountdown();
  initNav();
  initFacts();
  initReveal();
  initFoil();
})();
