/* Noche Buena v15 "Tipografia": kinetic type. Reads facts from window.NB. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var hiddenTab = false;

  /* ---------- marquee rows (built here so the phrase lists live in the HTML) ---------- */
  $$('[data-mq]').forEach(function (el) {
    var ph = (el.getAttribute('data-mq') || '').split('|').filter(Boolean);
    if (!ph.length) return;
    function half() {
      var f = document.createElement('div');
      f.className = 'mq-h';
      for (var r = 0; r < 3; r++) {
        ph.forEach(function (t, i) {
          var s = document.createElement('span');
          if (i % 2) s.className = 'o';
          s.textContent = t;
          f.appendChild(s);
          var d = document.createElement('i');
          d.className = 'sep';
          f.appendChild(d);
        });
      }
      return f;
    }
    var tr = document.createElement('div');
    tr.className = 'mq-t';
    tr.style.animationDuration = (el.getAttribute('data-speed') || '40') + 's';
    tr.appendChild(half());
    var h2 = half();
    tr.appendChild(h2);
    el.appendChild(tr);
    el.setAttribute('aria-hidden', 'true');
  });

  /* ---------- fill facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    if (NB[k]) el.textContent = NB[k];
  });
  var reserveHref = NB.reserveUrl || '#reserve';
  $$('[data-reserve-link]').forEach(function (a) {
    a.setAttribute('href', reserveHref);
    if (NB.reserveUrl) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  });
  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
    else ig.hidden = true;
  }
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $('[data-map="apple"]'), gm = $('[data-map="google"]');
    if (am) { am.href = 'https://maps.apple.com/?q=' + q; am.hidden = false; }
    if (gm) { gm.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gm.hidden = false; }
  }

  /* ---------- countdown (full-width numbers) ---------- */
  var opening = Date.parse(NB.openingDate), closing = Date.parse(NB.closingDate);
  var cdTimer = null;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setCd(k, v) { $$('[data-cd="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
  function tick() {
    var now = Date.now();
    var st = now < opening ? 'before' : (now < closing ? 'open' : 'after');
    $$('[data-cd-before]').forEach(function (e) { e.hidden = st !== 'before'; });
    $$('[data-cd-open]').forEach(function (e) { e.hidden = st !== 'open'; });
    $$('[data-cd-after]').forEach(function (e) { e.hidden = st !== 'after'; });
    if (st === 'before') {
      var s = Math.max(0, Math.floor((opening - now) / 1000));
      setCd('d', pad(Math.floor(s / 86400)));
      setCd('h', pad(Math.floor(s % 86400 / 3600)));
      setCd('m', pad(Math.floor(s % 3600 / 60)));
      setCd('s', pad(s % 60));
    }
  }
  if ($('[data-cd-before],[data-cd-open],[data-cd-after]')) {
    if (!isNaN(opening)) {
      try {
        var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        $$('[data-cd-date]').forEach(function (e) { e.textContent = f.format(new Date(opening)) + ' (New York time)'; });
      } catch (e) {}
    }
    tick();
    var startCd = function () { if (!cdTimer) cdTimer = setInterval(tick, 1000); };
    var stopCd = function () { clearInterval(cdTimer); cdTimer = null; };
    startCd();
    document.addEventListener('visibilitychange', function () {
      hiddenTab = document.hidden;
      if (document.hidden) stopCd(); else { tick(); startCd(); }
    });
  }

  /* ---------- reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- scroll: headings scale, giant words drift ---------- */
  var scaleEls = $$('[data-scale]'), driftEls = $$('[data-drift]');
  var visSet = [];
  if ((scaleEls.length || driftEls.length) && !RM) {
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight || 800;
      scaleEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        var p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.55)));
        el.style.transform = 'scale(' + (0.7 + 0.3 * p).toFixed(3) + ')';
      });
      driftEls.forEach(function (el) {
        var host = el.parentNode.getBoundingClientRect();
        if (host.bottom < -50 || host.top > vh + 50) return;
        var p = (host.top + host.height / 2) / vh;
        var dir = parseFloat(el.getAttribute('data-drift')) || 1;
        el.style.transform = 'translate3d(' + ((0.5 - p) * 180 * dir).toFixed(1) + 'px,0,0)';
      });
    }
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* ---------- nav menu ---------- */
  var burger = $('[data-burger]'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  }

  /* ---------- nine flag bars ---------- */
  var bars = $$('.fb');
  if (bars.length) {
    var cap = $('#flagName'), capDefault = cap ? cap.innerHTML : '';
    var cur = -1, auto = true, autoTimer = null, inView = true;
    var setOn = function (i) {
      bars.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      cur = i;
      if (cap) {
        if (i < 0) cap.innerHTML = capDefault;
        else cap.textContent = bars[i].getAttribute('data-name');
      }
    };
    var stopAuto = function () { auto = false; clearInterval(autoTimer); autoTimer = null; };
    bars.forEach(function (b, i) {
      b.addEventListener('click', function () { stopAuto(); setOn(cur === i ? -1 : i); });
      b.addEventListener('focus', function () { stopAuto(); setOn(i); });
      if (window.matchMedia && window.matchMedia('(hover:hover)').matches) {
        b.addEventListener('mouseenter', function () { stopAuto(); setOn(i); });
      }
    });
    var fbar = $('.fbar');
    if (fbar && window.matchMedia && window.matchMedia('(hover:hover)').matches) {
      fbar.addEventListener('mouseleave', function () { setOn(-1); });
    }
    if (!RM) {
      var n = 0;
      var step = function () { if (!auto || hiddenTab || !inView) return; setOn(n % bars.length); n++; };
      setTimeout(function () { if (auto) { step(); autoTimer = setInterval(step, 2000); } }, 1800);
      if ('IntersectionObserver' in window && fbar) {
        new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(fbar);
      }
      document.addEventListener('visibilitychange', function () { hiddenTab = document.hidden; });
    }
  }

  /* ---------- hours from NB.hours ---------- */
  var hl = $('#hoursList');
  if (hl && NB.hours && NB.hours.length) {
    var es = { Thursday: 'Jueves', Friday: 'Viernes', Saturday: 'Sábado', Sunday: 'Domingo', Monday: 'Lunes', Tuesday: 'Martes', Wednesday: 'Miércoles' };
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (h) {
      var row = document.createElement('div');
      row.className = 'hrow' + (h.day === today ? ' today' : '');
      var d = document.createElement('div');
      d.className = 'hday';
      d.textContent = h.day;
      if (es[h.day]) { var i = document.createElement('i'); i.textContent = es[h.day]; d.appendChild(i); }
      var t = document.createElement('div');
      t.className = 'htime';
      t.textContent = h.time;
      row.appendChild(d); row.appendChild(t);
      hl.appendChild(row);
    });
    var cl = $('#closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  }

  /* ---------- reserve buttons ---------- */
  function goReserve() { var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
  $$('[data-reserve]').forEach(function (b) {
    b.addEventListener('click', function () {
      var kind = b.getAttribute('data-reserve');
      var st = $('[data-status="' + kind + '"]');
      if (kind === 'large' || kind === 'private') {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
        if (kind === 'private') goReserve();
        var s2 = $('[data-status="large"]');
        if (s2) s2.hidden = false;
        return;
      }
      if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
      if (st) st.hidden = false;
    });
  });

  /* failsafe: if anything above threw, nothing stays hidden */
  var docEl = document.documentElement;
  docEl.classList.add('ready');
})();
