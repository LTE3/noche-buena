/* Noche Buena v34: peppermint. Spinning mints, travelling cane stripes, untwisting wrappers. */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var depth = document.body.getAttribute('data-depth') === 'home' ? '../../../' : '../../';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- inject candy canes (barber pole stripes travel along them) ---------- */
  var CANE = '<svg viewBox="0 0 90 200" aria-hidden="true" focusable="false">' +
    '<path d="M25 190V62a24 24 0 0 1 48 0v12" fill="none" stroke="#2a0008" stroke-opacity=".55" stroke-width="24" stroke-linecap="round"/>' +
    '<g mask="url(#mCane)"><g class="pole"><rect x="-90" y="-130" width="270" height="460" fill="url(#pStripe)"/></g></g>' +
    '<path d="M25 190V62a24 24 0 0 1 48 0v12" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" transform="translate(-5 0)"/>' +
    '<path d="M25 190V62a24 24 0 0 1 48 0v12" fill="none" stroke="#5a0016" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" transform="translate(6 0)"/>' +
    '</svg>';
  $$('[data-cane]').forEach(function (el) { el.innerHTML = CANE; });

  /* ---------- flags as wrapped candies ---------- */
  var flagList = $('#flags');
  if (flagList && NB.flags && NB.flags.length) {
    flagList.innerHTML = NB.flags.map(function (f, i) {
      var dir = i % 2 ? -1 : 1;
      return '<li><figure class="candy" data-spin="' + (8 * dir + dir * (i % 3)) + '" style="--i:' + i + '">' +
        '<svg class="cd-end l" aria-hidden="true"><use href="#weL" width="100%" height="100%"/></svg>' +
        '<svg class="cd-end r" aria-hidden="true"><use href="#weR" width="100%" height="100%"/></svg>' +
        '<span class="cd-body"><span class="cd-stripes m-rot"></span>' +
        '<img class="flag" src="' + depth + 'assets/flags/' + esc(f.code) + '.' + esc(f.ext) + '" alt="' + esc(f.name) + ' flag" width="60" height="40">' +
        '</span></figure></li>';
    }).join('');
  }

  /* ---------- spinning mints: slow drift, faster on tap ---------- */
  var mints = [];
  function collectMints() {
    mints = $$('[data-spin]').map(function (el) {
      var rot = $('.m-rot', el);
      if (!rot) return null;
      var base = parseFloat(el.getAttribute('data-spin')) || 14;
      var m = { el: el, rot: rot, base: base, v: base, a: Math.random() * 360, vis: true };
      return m;
    }).filter(Boolean);
  }
  collectMints();
  function boost(m, amt) {
    var s = m.base < 0 ? -1 : 1;
    m.v = s * Math.min(Math.abs(m.v) + amt, 1500);
  }
  mints.forEach(function (m) {
    m.rot.style.transform = 'rotate(' + m.a.toFixed(1) + 'deg)';
    m.el.addEventListener('pointerdown', function () {
      boost(m, 560);
      mints.forEach(function (o) { if (o !== m && o.vis) boost(o, 180); });
    });
  });
  if (!reduce && mints.length) {
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          for (var i = 0; i < mints.length; i++) if (mints[i].el === e.target) mints[i].vis = e.isIntersecting;
        });
      }, { rootMargin: '80px' });
      mints.forEach(function (m) { vio.observe(m.el); });
    }
    var last = 0, raf = 0;
    var frame = function (t) {
      if (document.hidden) { raf = 0; last = 0; return; }
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      var k = Math.exp(-dt * 1.3);
      for (var i = 0; i < mints.length; i++) {
        var m = mints[i];
        m.v = m.base + (m.v - m.base) * k;
        if (!m.vis) continue;
        m.a = (m.a + m.v * dt) % 360;
        m.rot.style.transform = 'rotate(' + m.a.toFixed(2) + 'deg)';
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    });
  }

  /* ---------- countdown / open state ---------- */
  var openAt = new Date(NB.openingDate || ''), closeAt = new Date(NB.closingDate || '');
  var cdBox = $('#countdown'), cdMsg = $('#cdMsg'), cdLabel = $('#openLabel'), openDate = $('#openDate'), statusEl = $('#status');
  var dateFmt = null;
  try {
    dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { dateFmt = null; }
  var openStr = '';
  if (!isNaN(openAt) && dateFmt) openStr = dateFmt.format(openAt).replace(' at ', ' at ') + ' ET';
  function setText(sel, v) { var e = $(sel); if (e) e.textContent = v; }
  function tick() {
    var now = Date.now();
    var valid = !isNaN(openAt) && !isNaN(closeAt);
    var state = 'soon';
    if (valid && now >= closeAt.getTime()) state = 'closed';
    else if (valid && now >= openAt.getTime()) state = 'open';
    if (state === 'soon' && valid) {
      var s = Math.max(0, Math.floor((openAt.getTime() - now) / 1000));
      setText('[data-cd="d"]', pad(Math.floor(s / 86400)));
      setText('[data-cd="h"]', pad(Math.floor(s % 86400 / 3600)));
      setText('[data-cd="m"]', pad(Math.floor(s % 3600 / 60)));
      setText('[data-cd="s"]', pad(s % 60));
    }
    if (cdBox) cdBox.hidden = state !== 'soon';
    if (cdLabel) cdLabel.hidden = state !== 'soon';
    if (cdMsg) {
      cdMsg.hidden = state === 'soon';
      cdMsg.textContent = state === 'open' ? 'Now Open' : state === 'closed' ? 'See you next Navidad' : '';
    }
    if (openDate) {
      if (state === 'soon') openDate.textContent = openStr || 'Opening night coming soon';
      else openDate.textContent = state === 'open' ? 'La casa is open, Thursday to Sunday' : '';
      openDate.hidden = !openDate.textContent;
    }
    if (statusEl) {
      statusEl.innerHTML = state === 'open' ? '<b>Now Open</b>' : state === 'closed' ? '<b>See you next Navidad</b>' :
        '<b>Opening night</b>' + (openStr ? ': ' + esc(openStr) : ' coming soon');
    }
  }
  if (cdBox || statusEl) { tick(); setInterval(tick, 1000); }

  /* ---------- nav ---------- */
  var burger = $('#burger'), panel = $('#panel');
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.hidden = !open;
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- hours as candy sticks ---------- */
  var hl = $('#hoursList');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = NB.hours.map(function (h, i) {
      return '<li class="stick rv" style="--i:' + i + '"><span class="chip day">' + esc(h.day) + '</span><span class="chip time">' + esc(h.time) + '</span></li>';
    }).join('');
  }
  if (NB.closedLine) setText('#closedLine', NB.closedLine);

  /* ---------- location ---------- */
  if (NB.venue) setText('#venue', NB.venue);
  if (NB.address) setText('#addr', NB.address);
  if (NB.area) setText('#area', NB.area);
  var mapBox = $('#mapBtns');
  if (mapBox) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      mapBox.innerHTML = '<a class="btn btn-w" href="https://maps.apple.com/?q=' + q + '" target="_blank" rel="noopener">Apple Maps</a>' +
        '<a class="btn btn-o" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Google Maps</a>';
      mapBox.hidden = false;
    } else mapBox.hidden = true;
  }
  var ig = $('#ig');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://www.instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
    else ig.hidden = true;
  }

  /* ---------- reserve buttons ---------- */
  function showMsg(kind) {
    var tin = $('[data-tin="' + kind + '"]');
    var msg = tin && $('.tin-msg', tin);
    if (msg) { msg.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (b) {
    var kind = b.getAttribute('data-reserve');
    b.addEventListener('click', function () {
      if (kind === 'table' || kind === 'package') {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        showMsg(kind);
        return;
      }
      /* large parties and private events */
      if (NB.email) { window.location.href = 'mailto:' + NB.email; return; }
      var target = $('#reserve');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      showMsg('large');
    });
  });
  $$('[data-reserve-link]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- scroll reveals (wrappers untwist) ---------- */
  var rv = $$('.rv, .twist-head');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
})();
