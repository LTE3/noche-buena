(function () {
  'use strict';
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var body = document.body;
  var isHome = body.classList.contains('home');

  /* ---------- art: skyline defs injected once ---------- */
  function bulbs() {
    var s = '', cols = ['#ff4a5e', '#ffd070'], a, i, t, n = 0, x, y;
    for (a = 0; a < 4; a++) {
      for (i = 1; i <= 3; i++) {
        t = i / 4; x = a * 160 + 160 * t; y = 30 + 80 * t * (1 - t);
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + (y + 4).toFixed(1) + '" r="3.4" fill="' + cols[n++ % 2] + '"/>';
      }
    }
    return s;
  }
  var DEFS =
    '<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><defs>' +
    '<pattern id="pw1" width="12" height="16" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="4" height="6" fill="#f4c668"/></pattern>' +
    '<pattern id="pw2" width="18" height="22" patternUnits="userSpaceOnUse"><rect x="5" y="6" width="6" height="9" fill="#ffd98a"/><rect x="12" y="14" width="3" height="4" fill="#ff8a96"/></pattern>' +
    '<g id="fb"><rect x="0" y="120" width="52" height="120"/><rect x="52" y="92" width="38" height="148"/><rect x="90" y="142" width="62" height="98"/>' +
    '<path d="M152 240V70H160L171 40L182 70H196V240Z"/><rect x="196" y="112" width="46" height="128"/><rect x="242" y="80" width="70" height="160"/>' +
    '<rect x="312" y="132" width="40" height="108"/><path d="M352 240V110H366V84H376V62H384V30L388 8L392 30V62H400V84H410V110H424V240Z"/>' +
    '<rect x="424" y="100" width="56" height="140"/><rect x="480" y="128" width="44" height="112"/><rect x="524" y="86" width="54" height="154"/>' +
    '<rect x="578" y="116" width="40" height="124"/><rect x="618" y="120" width="22" height="120"/></g>' +
    '<g id="nb"><rect x="0" y="150" width="70" height="90"/><rect x="70" y="110" width="60" height="130"/><rect x="130" y="164" width="50" height="76"/>' +
    '<rect x="180" y="150" width="70" height="90"/><rect x="196" y="116" width="38" height="34"/><path d="M192 116L215 98L238 116Z"/>' +
    '<rect x="250" y="96" width="64" height="144"/><rect x="314" y="140" width="48" height="100"/>' +
    '<rect x="362" y="130" width="60" height="110"/><path d="M380 130V86L392 38L404 86V130Z"/>' +
    '<rect x="422" y="118" width="52" height="122"/><rect x="474" y="156" width="60" height="84"/>' +
    '<path d="M504 156H486L497 138H490L501 118H495L504 94L513 118H507L518 138H511L522 156Z"/>' +
    '<rect x="534" y="104" width="56" height="136"/><rect x="590" y="150" width="50" height="90"/></g>' +
    '<g id="sk-far"><use href="#fb" fill="#7a1a2c"/><use href="#fb" fill="url(#pw1)" opacity=".5"/></g>' +
    '<g id="sk-near"><use href="#nb" fill="#2a070c"/><use href="#nb" fill="url(#pw2)" opacity=".85"/>' +
    '<path d="M0 30Q80 70 160 30Q240 70 320 30Q400 70 480 30Q560 70 640 30" fill="none" stroke="#14030a" stroke-width="1.6"/>' + bulbs() +
    '<path d="M504 86l2.2 5 5.4.5-4.1 3.6 1.2 5.3-4.7-2.8-4.7 2.8 1.2-5.3-4.1-3.6 5.4-.5z" fill="#ffd070"/>' +
    '<circle cx="498" cy="146" r="2.6" fill="#ff4a5e"/><circle cx="510" cy="140" r="2.6" fill="#ffd070"/><circle cx="502" cy="128" r="2.6" fill="#ff4a5e"/><circle cx="508" cy="120" r="2.4" fill="#ffd070"/>' +
    '<circle cx="392" cy="34" r="3" fill="#ffd070"/></g>' +
    '</defs></svg>';
  body.insertAdjacentHTML('afterbegin', DEFS);

  /* ---------- window strips ---------- */
  var strips = [];
  function buildStrips() {
    strips = [];
    $$('[data-strip]').forEach(function (host) {
      var glass = host.parentNode;
      var far = host.getAttribute('data-strip') === 'far';
      var h = glass.clientHeight || 120, w = glass.clientWidth || 300;
      var sc = Math.max(0.42, Math.min(1.05, (h / 240) * (far ? 0.85 : 1.05)));
      var P = 640 * sc, H = 240 * sc;
      var n = Math.ceil(w / P) + 2, html = '', i;
      var ref = far ? '#sk-far' : '#sk-near';
      for (i = 0; i < n; i++) {
        html += '<svg width="' + P.toFixed(1) + '" height="' + H.toFixed(1) + '" viewBox="0 0 640 240" aria-hidden="true"><use href="' + ref + '"/></svg>';
      }
      host.innerHTML = html;
      host.style.width = (P * n) + 'px';
      host.style.height = H + 'px';
      var rec = { el: host, k: parseFloat(host.getAttribute('data-k')) || 1, p: P, off: (parseFloat(host.getAttribute('data-off')) || 0) * sc, vis: true };
      strips.push(rec);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { rec.vis = es[0].isIntersecting; }, { rootMargin: '80px' });
        io.observe(glass);
      }
    });
    place();
  }

  /* ---------- the train ---------- */
  var BASE = 70, X = 0, V = BASE, boost = 0, braked = false, running = false, last = 0, lastY = window.pageYOffset, lastT = 0, rush = 0;
  function place() {
    strips.forEach(function (s) {
      var tx = -(((X * s.k) + s.off) % s.p);
      s.el.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
    });
  }
  function frame(t) {
    if (!running) return;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    var target = braked ? 0 : (BASE + boost + rush);
    V += (target - V) * Math.min(1, dt * (braked ? 2.4 : 3.2));
    X += V * dt;
    boost *= Math.pow(0.03, dt);
    place();
    var at = braked && V < 6;
    if (at !== body.classList.contains('at-station')) body.classList.toggle('at-station', at);
    requestAnimationFrame(frame);
  }
  function start() {
    if (reduce || running || document.hidden) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  function stop() { running = false; }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  window.addEventListener('scroll', function () {
    var now = performance.now(), y = window.pageYOffset;
    var v = Math.abs(y - lastY) / Math.max(8, now - lastT) * 1000;
    boost = Math.min(900, Math.max(boost, v * 0.5));
    lastY = y; lastT = now;
  }, { passive: true });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildStrips, 200); });
  buildStrips();
  start();
  if (reduce) { X = 90; place(); }

  /* brake cord */
  var cord = $('[data-brake]');
  var announce = $('[data-announce]');
  if (cord) {
    cord.addEventListener('click', function () {
      braked = !braked;
      body.classList.toggle('braked', braked);
      cord.setAttribute('aria-pressed', braked ? 'true' : 'false');
      var lab = $('[data-brake-label]', cord);
      if (lab) lab.textContent = braked ? 'Let it roll' : 'Pull the cord';
      if (announce) announce.textContent = braked ? 'Estación Navidad. Doors open, la casa is waiting.' : 'Doors closing. Next stop, the party.';
      if (reduce) body.classList.toggle('at-station', braked);
    });
  }
  var stops = $$('.stop');
  stops.forEach(function (b) {
    b.addEventListener('click', function () {
      stops.forEach(function (o) { o.classList.remove('on'); });
      b.classList.add('on');
      if (announce) announce.textContent = 'Próxima parada: ' + b.getAttribute('data-stop');
    });
  });

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      rush = 1500;
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 420);
    });
  }

  /* ---------- countdown / status ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var cdWrap = $('[data-cd-wrap]');
  var statusEls = $$('[data-status]');
  var dateEl = $('[data-open-date]');
  function setStatus(txt) { statusEls.forEach(function (e) { e.textContent = txt; }); }
  function tick() {
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime(), now = Date.now();
    if (isNaN(open)) return;
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      var vals = { d: pad(d), h: pad(h), m: pad(m), s: pad(sec) };
      $$('[data-cd]').forEach(function (e) { e.textContent = vals[e.getAttribute('data-cd')]; });
      if (cdWrap) cdWrap.hidden = false;
      setStatus(isHome ? 'Opening night is coming' : 'Departure soon');
      if (dateEl) {
        try {
          dateEl.textContent = 'Opening night: ' + new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open)) + ' (New York time)';
        } catch (e) { dateEl.textContent = ''; }
      }
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (dateEl) dateEl.textContent = '';
      setStatus(now < close ? 'Now Open' : 'See you next Navidad');
    }
  }
  tick();
  var cdTimer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearInterval(cdTimer); } else { tick(); clearInterval(cdTimer); cdTimer = setInterval(tick, 1000); }
  });

  /* ---------- facts from config ---------- */
  $$('[data-reserve]').forEach(function (a) { if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); } });
  var hoursEl = $('[data-hours]');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = '';
    NB.hours.forEach(function (r) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'd'; a.textContent = r.day;
      var b = document.createElement('span'); b.className = 't'; b.textContent = r.time;
      li.appendChild(a); li.appendChild(b); hoursEl.appendChild(li);
    });
  }
  var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; ap.target = '_blank'; ap.rel = 'noopener'; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; gg.target = '_blank'; gg.rel = 'noopener'; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; ig.target = '_blank'; ig.rel = 'noopener'; }
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var note = a.parentNode.querySelector('[data-soon]');
      if (note) note.hidden = false;
    });
  });

  /* ---------- nav ---------- */
  var btn = $('[data-menu-btn]'), menu = $('[data-menu]');
  function setMenu(o) {
    if (!btn || !menu) return;
    menu.classList.toggle('open', o);
    btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target) && !btn.contains(e.target)) setMenu(false); });
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { io2.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }
})();
