/* Noche Buena x016: paper umbrellas. Shared by the entrance and home pages. */
(function () {
  'use strict';
  if (window.__nbFS) { clearTimeout(window.__nbFS); }
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- plain text facts from config ---- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    if (NB[k]) { el.textContent = NB[k]; }
  });

  /* ---- countdown ---- */
  var openT = Date.parse(NB.openingDate);
  var closeT = Date.parse(NB.closingDate);
  var cdWrap = $('[data-cd-wrap]');
  var cdMsgs = $$('[data-cd-msg]');
  var cdDate = $('[data-cd-date]');
  var cdEls = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function openLabel() {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
      }).format(new Date(openT));
    } catch (e) { return ''; }
  }
  function setMsg(t) {
    cdMsgs.forEach(function (m) { m.textContent = t; m.hidden = !t; });
  }
  function put(k, v) { if (cdEls[k]) { cdEls[k].textContent = v; } }
  function tick() {
    if (isNaN(openT)) { return; }
    var now = Date.now();
    if (now < openT) {
      var s = Math.floor((openT - now) / 1000);
      put('d', pad(Math.floor(s / 86400)));
      put('h', pad(Math.floor((s % 86400) / 3600)));
      put('m', pad(Math.floor((s % 3600) / 60)));
      put('s', pad(s % 60));
      if (cdWrap) { cdWrap.hidden = false; }
      setMsg('');
      if (cdDate) { cdDate.textContent = 'Opening night: ' + openLabel() + ' (New York time)'; }
    } else {
      if (cdWrap) { cdWrap.hidden = true; }
      setMsg(!isNaN(closeT) && now >= closeT ? 'See you next Navidad' : 'Now Open');
      if (cdDate) { cdDate.textContent = ''; }
    }
  }
  tick();
  setInterval(function () { if (!document.hidden) { tick(); } }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tick(); } });

  /* ---- hours, maps, instagram ---- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var i = document.createElement('i');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }

  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-map="apple"]', maps);
    var a2 = $('[data-map="google"]', maps);
    if (a1) { a1.href = 'https://maps.apple.com/?q=' + q; }
    if (a2) { a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q; }
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    var igl = $('[data-ig-link]');
    if (igl) { igl.href = 'https://instagram.com/' + NB.instagram; }
    ig.hidden = false;
  }

  /* ---- reserve buttons ---- */
  $$('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') {
      if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event at Noche Buena'); }
      return;
    }
    if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
      a.removeAttribute('target');
      return;
    }
    if (k === 'table' || k === 'package') {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var card = a.closest('[data-card]');
        var note = card ? $('[data-soon]', card) : null;
        if (note) { note.hidden = false; }
      });
    }
  });

  /* ---- hamburger ---- */
  var tg = $('[data-nav-toggle]');
  var pn = $('[data-nav-panel]');
  function setNav(open) {
    if (!tg || !pn) { return; }
    pn.hidden = !open;
    tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    tg.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (tg && pn) {
    tg.addEventListener('click', function () { setNav(pn.hidden); });
    $$('a', pn).forEach(function (l) { l.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
    document.addEventListener('click', function (e) {
      if (!pn.hidden && !pn.contains(e.target) && !tg.contains(e.target)) { setNav(false); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) { setNav(false); } });
  }

  /* ---- scroll reveals ---- */
  var rv = $$('.rv');
  function twirl(el) {
    if (reduce || !el) { return; }
    el.classList.remove('twirl');
    void el.getBoundingClientRect();
    el.classList.add('twirl');
  }
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        en.target.classList.add('in');
        io.unobserve(en.target);
        var g = en.target.querySelector ? en.target.querySelector('[data-twirl-card]') : null;
        if (g) { setTimeout(function () { twirl(g); }, 900); }
      });
    }, { threshold: 0.18 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
    document.documentElement.className += ' rv-off';
  }

  /* ---- signature: umbrellas open, then twirl ---- */
  function onEnd(el) {
    el.addEventListener('animationend', function (e) {
      if (e.animationName === 'twirl' || e.animationName === 'spinx') { el.classList.remove('twirl'); }
    });
  }
  // flag umbrellas on home
  var ums = $$('.flags .um');
  ums.forEach(function (u) {
    onEnd(u);
    u.addEventListener('click', function () { twirl(u); });
  });
  var fl = $('[data-flags]');
  if (fl) {
    fl.addEventListener('pointermove', function (e) {
      var t = document.elementFromPoint(e.clientX, e.clientY);
      var u = t && t.closest ? t.closest('.um') : null;
      if (u && !u.classList.contains('twirl')) { twirl(u); }
    });
    // after they open, a wave of twirls runs once along the row
    if (!reduce) {
      setTimeout(function () {
        ums.forEach(function (u, i) { setTimeout(function () { twirl(u); }, i * 90); });
      }, 1500);
    }
  }
  // big umbrella on the entrance
  var big = $('.um.big');
  if (big) {
    onEnd(big);
    big.addEventListener('click', function () { twirl(big); });
    if (!reduce) {
      setTimeout(function () { twirl(big); }, 1100);
      setInterval(function () { if (!document.hidden) { twirl(big); } }, 8000);
    }
  }
  // umbrellas in the reserve glasses
  $$('[data-twirl-card]').forEach(function (g) {
    onEnd(g);
    g.addEventListener('click', function () { twirl(g); });
  });
})();
