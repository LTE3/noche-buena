(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.body.getAttribute('data-root') || '../../';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- bottle on ice art ---------- */
  var artN = 0;
  function bucketArt() {
    var u = 'a' + (artN++);
    var cubes = '';
    var spots = [[40, 214, 38, -8], [78, 206, 34, 10], [112, 218, 40, -4], [150, 208, 36, 14], [186, 216, 38, -10], [222, 208, 34, 6], [58, 232, 40, 5], [104, 238, 36, -9], [146, 236, 40, 8], [194, 238, 36, -6], [236, 230, 30, 12]];
    spots.forEach(function (c) {
      cubes += '<rect x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[2] + '" rx="7" transform="rotate(' + c[3] + ' ' + (c[0] + c[2] / 2) + ' ' + (c[1] + c[2] / 2) + ')" fill="url(#ice' + u + ')" stroke="#fff" stroke-opacity=".7"/>' +
        '<path d="M' + (c[0] + 7) + ' ' + (c[1] + 9) + 'L' + (c[0] + c[2] * .5) + ' ' + (c[1] + 7) + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8" transform="rotate(' + c[3] + ' ' + (c[0] + c[2] / 2) + ' ' + (c[1] + c[2] / 2) + ')"/>';
    });
    var beads = '';
    [[132, 120, 4], [150, 140, 3], [138, 160, 4.5], [158, 176, 3], [128, 190, 3.5], [152, 106, 3], [142, 92, 2.5], [162, 150, 2.5]].forEach(function (b) {
      beads += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-opacity=".9" stroke-width=".8"/>';
    });
    return '<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="gl' + u + '" x1="0" x2="1"><stop offset="0" stop-color="#4a0412"/><stop offset=".35" stop-color="#b3122b"/><stop offset=".6" stop-color="#7a0a1c"/><stop offset="1" stop-color="#2a050e"/></linearGradient>' +
      '<linearGradient id="gd' + u + '" x1="0" x2="1"><stop offset="0" stop-color="#8f6118"/><stop offset=".4" stop-color="#f6d98b"/><stop offset=".7" stop-color="#e0ae4b"/><stop offset="1" stop-color="#8f6118"/></linearGradient>' +
      '<linearGradient id="ice' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3fbfe"/><stop offset=".6" stop-color="#bfe6f2" stop-opacity=".85"/><stop offset="1" stop-color="#7fb8cc" stop-opacity=".8"/></linearGradient>' +
      '<radialGradient id="bg' + u + '" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#6e0618"/><stop offset="1" stop-color="#12040a"/></radialGradient></defs>' +
      '<rect width="300" height="300" fill="url(#bg' + u + ')"/>' +
      /* bottle */
      '<path d="M132 30h36v18l-3 6v26c0 14 20 30 20 54v100h-70V134c0-24 20-40 20-54V54l-3-6Z" fill="url(#gl' + u + ')"/>' +
      '<path d="M130 48h40l-1 22h-38Z" fill="url(#gd' + u + ')"/>' +
      '<rect x="128" y="26" width="44" height="14" rx="4" fill="url(#gd' + u + ')"/>' +
      '<rect x="116" y="130" width="68" height="62" rx="4" fill="#f7ebd6"/>' +
      '<rect x="116" y="130" width="68" height="8" fill="url(#gd' + u + ')"/>' +
      '<rect x="116" y="184" width="68" height="8" fill="url(#gd' + u + ')"/>' +
      '<path d="M134 156l6-10 6 10 6-10 6 10" fill="none" stroke="#b3122b" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="128" y="165" width="44" height="3" rx="1.5" fill="#8a0b1f"/><rect x="136" y="172" width="28" height="3" rx="1.5" fill="#8a0b1f"/>' +
      '<path d="M126 90c-2 20-10 30-12 54" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>' +
      beads +
      /* bucket */
      '<path d="M22 206h256l-18 78H40Z" fill="url(#gd' + u + ')"/>' +
      '<path d="M32 246h236l-8 38H40Z" fill="#8a0b1f" opacity=".85"/>' +
      '<rect x="16" y="198" width="268" height="14" rx="7" fill="url(#gd' + u + ')"/>' +
      '<g>' + cubes + '</g>' +
      '</svg>';
  }
  $$('[data-art]').forEach(function (el) { el.innerHTML = bucketArt(); });

  /* ---------- frost: wipe the glass ---------- */
  var fogs = [];
  function Fog(canvas, alpha) {
    var self = this;
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.alpha = alpha; this.w = 0; this.h = 0; this.down = false; this.lx = 0; this.ly = 0;
    this.paint = function () {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!r.width || !r.height) return;
      self.w = r.width; self.h = r.height;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      var x = self.ctx;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalCompositeOperation = 'source-over';
      var g = x.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, 'rgba(226,242,248,' + alpha + ')');
      g.addColorStop(1, 'rgba(180,214,228,' + (alpha * 0.9) + ')');
      x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
      var n = Math.round(r.width * r.height / 1400);
      for (var i = 0; i < n; i++) {
        var bx = Math.random() * r.width, by = Math.random() * r.height, br = 1 + Math.random() * 2.6;
        x.beginPath(); x.arc(bx, by, br, 0, 6.2832);
        x.fillStyle = 'rgba(255,255,255,' + (0.25 + Math.random() * 0.4) + ')';
        x.fill();
      }
    };
    function pos(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function line(a, b) {
      var x = self.ctx;
      x.globalCompositeOperation = 'destination-out';
      x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 38; x.strokeStyle = '#000';
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    }
    canvas.addEventListener('pointerdown', function (e) {
      self.down = true; var p = pos(e); self.lx = p[0]; self.ly = p[1];
      line(p, [p[0] + 0.1, p[1]]);
      try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!self.down) return;
      var p = pos(e); line([self.lx, self.ly], p); self.lx = p[0]; self.ly = p[1];
    });
    function up() { self.down = false; }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    this.clear = function () {
      canvas.style.transition = reduce ? 'none' : 'opacity .8s cubic-bezier(.23,1,.32,1)';
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
    };
    this.paint();
  }
  $$('[data-fog]').forEach(function (cv) {
    if (!cv.getContext) return;
    var host = cv.closest('[data-frost]');
    var isFlags = host && host.classList.contains('flagpane');
    var f = new Fog(cv, isFlags ? 0.34 : 0.82);
    f.host = host;
    fogs.push(f);
    /* thaw on its own so nothing stays hidden */
    setTimeout(function () {
      if (f.down) return;
      cv.style.transition = reduce ? 'none' : 'opacity 2.4s ease';
      cv.style.opacity = isFlags ? '0.55' : '0.3';
    }, reduce ? 0 : 1800);
  });
  var rt = null;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { fogs.forEach(function (f) { if (f.c.style.pointerEvents !== 'none') f.paint(); }); }, 200);
  });
  $$('[data-wipe],[data-wipe-for]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var host = btn.closest('[data-frost]');
      if (!host && btn.getAttribute('data-wipe-for')) host = $('.' + btn.getAttribute('data-wipe-for'));
      fogs.forEach(function (f) { if (f.host === host) f.clear(); });
    });
  });

  /* ---------- flags ---------- */
  var flagList = $('[data-flags]');
  if (flagList && NB.flags) {
    NB.flags.forEach(function (f) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = root + 'assets/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 90; img.height = 60;
      var sp = document.createElement('span');
      sp.textContent = f.name;
      sp.setAttribute('aria-hidden', 'true');
      li.appendChild(img); li.appendChild(sp);
      flagList.appendChild(li);
    });
  }

  /* ---------- countdown / opening state ---------- */
  var openAt = new Date(NB.openingDate || 0), closeAt = new Date(NB.closingDate || 0);
  function stateNow() {
    var n = Date.now();
    if (n < openAt.getTime()) return 'before';
    if (n < closeAt.getTime()) return 'open';
    return 'after';
  }
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(openAt);
    } catch (e) { return ''; }
  }
  var cd = $('[data-cd]');
  var chip = $('[data-open-chip]');
  var timer = null;
  function tick() {
    var st = stateNow();
    if (cd) {
      var grid = $('[data-cd-grid]', cd), when = $('[data-cd-when]', cd), live = $('[data-cd-live]', cd), title = $('.cd-title', cd);
      if (st === 'before') {
        var t = Math.max(0, Math.floor((openAt.getTime() - Date.now()) / 1000));
        var v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        Object.keys(v).forEach(function (k) { var b = $('[data-u="' + k + '"]', cd); if (b) b.textContent = pad(v[k]); });
        if (when) {
          var tm = '';
          try { tm = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(openAt); } catch (e2) {}
          when.textContent = fmtOpen() + (tm ? ', ' + tm : '');
        }
      } else {
        if (grid) grid.hidden = true;
        if (when) when.hidden = true;
        if (title) title.hidden = true;
        if (live) { live.hidden = false; live.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad'; }
      }
    }
    if (chip) {
      if (st === 'before') chip.textContent = 'Opens ' + fmtOpen();
      else chip.textContent = st === 'open' ? 'Now Open' : 'See you next Navidad';
    }
  }
  function startTimer() { if (timer) return; tick(); timer = setInterval(tick, 1000); }
  function stopTimer() { clearInterval(timer); timer = null; }
  if (cd || chip) {
    startTimer();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopTimer(); else startTimer(); });
  }

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 380);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }

  /* ---------- nav panel ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('[data-close]', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- clave beat ---------- */
  var clave = $('[data-clave]');
  if (clave) {
    var hits = [0, 3, 6, 10, 12];
    for (var i = 0; i < 16; i++) {
      var s = document.createElement('i');
      s.style.setProperty('--n', i);
      if (hits.indexOf(i) > -1) s.className = 'hit';
      clave.appendChild(s);
    }
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) { clave.classList.toggle('on', e.isIntersecting && !document.hidden); });
      }, { threshold: 0.3 });
      co.observe(clave);
      document.addEventListener('visibilitychange', function () { if (document.hidden) clave.classList.remove('on'); });
    } else { clave.classList.add('on'); }
  }

  /* ---------- hours ---------- */
  function parseSpan(txt) {
    var re = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi, m, out = [];
    while ((m = re.exec(txt || ''))) {
      var h = parseInt(m[1], 10) % 12;
      if (m[3].toUpperCase() === 'PM') h += 12;
      out.push(h + (m[2] ? parseInt(m[2], 10) / 60 : 0));
    }
    if (out.length < 2) return null;
    var s = out[0], e = out[1];
    if (e <= s) e += 24;
    return [s, e];
  }
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    var spans = NB.hours.map(function (h) { return parseSpan(h.time); });
    var lo = 24, hi = 0;
    spans.forEach(function (sp) { if (sp) { lo = Math.min(lo, sp[0]); hi = Math.max(hi, sp[1]); } });
    NB.hours.forEach(function (h, idx) {
      var li = document.createElement('li');
      li.innerHTML = '<div class="row"><span class="d"></span><span class="t"></span></div><div class="tr"><i></i></div>';
      $('.d', li).textContent = h.day;
      $('.t', li).textContent = h.time;
      var sp = spans[idx], bar = $('.tr i', li);
      if (sp && hi > lo && bar) {
        bar.style.setProperty('--l', ((sp[0] - lo) / (hi - lo) * 100).toFixed(1) + '%');
        bar.style.setProperty('--w', ((sp[1] - sp[0]) / (hi - lo) * 100).toFixed(1) + '%');
      }
      hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }

  /* ---------- location ---------- */
  var vn = $('[data-venue]'), ad = $('[data-addr]');
  if (vn) vn.textContent = NB.venue ? 'Hosted at ' + NB.venue : (NB.area || 'New York City');
  if (ad) ad.textContent = [NB.address, NB.area].filter(Boolean).join(' • ');
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var iga = $('[data-ig-a]');
    if (iga) { iga.href = 'https://instagram.com/' + NB.instagram; iga.textContent = '@' + NB.instagram; }
    ig.hidden = false;
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (btn) {
    var kind = btn.getAttribute('data-reserve');
    var url = '';
    if (kind === 'large') { if (NB.email) url = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'); }
    else if (NB.reserveUrl) url = NB.reserveUrl;
    if (url) { btn.setAttribute('href', url); return; }
    btn.addEventListener('click', function (e) {
      var box = btn.closest('.cube, .mini');
      var soon = box ? $('[data-soon]', box) : null;
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
})();
