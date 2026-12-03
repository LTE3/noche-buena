/* Noche Buena x120: toy shop shelf. Countdown lids, wind-up toys, reserve shelf. */
(function () {
  'use strict';
  window.clearTimeout(window.__nbT);
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtOpen(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) { return d.toDateString(); }
  }

  /* countdown, status line, door sign */
  function initCountdown() {
    var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
    var clock = $('[data-clock]'), openDate = $('[data-open-date]'), stateEl = $('[data-state]'), badge = $('[data-badge]'), sign = $('[data-sign]');
    if (!clock && !badge && !sign) return;
    var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var lid = { d: $('[data-lid="d"]'), h: $('[data-lid="h"]'), m: $('[data-lid="m"]'), s: $('[data-lid="s"]') };
    var openTxt = isNaN(openAt.getTime()) ? '' : fmtOpen(openAt);
    function setLid(k, val, max) {
      if (cd[k]) cd[k].textContent = pad(val);
      if (lid[k]) lid[k].style.setProperty('--p', Math.min(1, val / max).toFixed(3));
    }
    function tick() {
      var now = Date.now(), o = openAt.getTime(), c = closeAt.getTime(), state;
      if (isNaN(o) || now < o) state = 'before'; else if (isNaN(c) || now < c) state = 'open'; else state = 'closed';
      if (clock) {
        clock.hidden = state !== 'before';
        if (state === 'before' && !isNaN(o)) {
          var t = Math.max(0, Math.floor((o - now) / 1000));
          setLid('d', Math.floor(t / 86400), 30);
          setLid('h', Math.floor(t % 86400 / 3600), 24);
          setLid('m', Math.floor(t % 3600 / 60), 60);
          setLid('s', t % 60, 60);
        }
      }
      if (openDate) {
        openDate.hidden = state !== 'before' || !openTxt;
        openDate.textContent = openTxt ? 'Opening night: ' + openTxt : '';
      }
      if (stateEl) {
        stateEl.hidden = state === 'before';
        stateEl.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      if (badge) {
        badge.textContent = state === 'before' ? (openTxt ? 'Opens ' + openTxt : 'Opening night soon') : state === 'open' ? 'Now Open' : 'See you next Navidad';
      }
      if (sign) sign.textContent = state === 'before' ? 'Opening soon' : state === 'open' ? 'Now Open' : 'See you next Navidad';
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  /* splash: tap the robot to wind it up */
  function initRobot() {
    var btn = $('[data-robot]'); if (!btn) return;
    var svg = $('svg', btn), hint = $('.hint'), timer = 0;
    btn.addEventListener('click', function () {
      if (svg) svg.classList.add('go');
      if (hint) hint.hidden = true;
      clearTimeout(timer);
      timer = setTimeout(function () { if (svg) svg.classList.remove('go'); }, 4500);
    });
  }

  /* nav */
  function initNav() {
    var b = $('[data-burger]'), p = $('[data-panel]');
    if (!b || !p) return;
    function set(o) { p.classList.toggle('open', o); b.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!p.classList.contains('open')); });
    $$('a', p).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    doc.addEventListener('click', function (e) { if (p.classList.contains('open') && !p.contains(e.target)) set(false); });
  }

  /* scroll reveals */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* reserve / inquire buttons */
  function showSoon(a) {
    var host = a.closest('[data-card]'), s = host && $('[data-soon]', host);
    if (s) s.hidden = false;
  }
  function initReserve() {
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
      else if (a.closest('[data-card]')) a.addEventListener('click', function () { showSoon(a); });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'));
      else a.addEventListener('click', function () { showSoon(a); });
    });
  }

  /* facts from config */
  function initFacts() {
    var ol = $('[data-hours]');
    if (ol && NB.hours) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t);
        if (h.day === today) { var tn = doc.createElement('span'); tn.className = 'tn'; tn.textContent = 'Tonight'; li.appendChild(tn); }
        ol.appendChild(li);
      });
    }
    var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var q = NB.mapsQuery, row = $('[data-maps-row]');
    if (q && row) {
      var ap = $('[data-maps="apple"]'), go = $('[data-maps="google"]');
      if (ap) ap.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q);
      if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
      row.hidden = false;
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
  }

  /* signature: wind-up keys. Each tap turns the key one notch (max 5); the toy runs, then winds down. */
  function initToys() {
    $$('[data-toy]').forEach(function (toy) {
      var key = $('[data-key]', toy), notches = $$('.notch', toy), level = 0, timer = 0, turns = 0;
      if (!key) return;
      function paint() {
        notches.forEach(function (n, i) { n.classList.toggle('on', i < level); });
        toy.classList.toggle('on', level > 0);
        var span = $('span', key);
        if (span) span.textContent = level >= notches.length ? 'Full wind' : level > 0 ? 'Wind more' : 'Wind me';
      }
      function schedule() {
        clearTimeout(timer);
        if (level <= 0) return;
        timer = setTimeout(function () { level--; paint(); schedule(); }, 1500);
      }
      key.addEventListener('click', function () {
        if (level < notches.length) level++;
        turns++;
        key.style.setProperty('--turn', (turns * 90) + 'deg');
        paint(); schedule();
      });
      paint();
    });
  }

  initCountdown();
  initRobot();
  initNav();
  initFacts();
  initReserve();
  initToys();
  initReveal();
})();
