(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.body.getAttribute('data-root') || '../../';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- shoe art ---------- */
  var HEEL_PATH = 'M18 52C16 40 30 36 40 44C56 56 72 72 92 76C112 80 128 90 148 100C164 108 182 108 184 118C184 122 180 122 172 122C150 122 128 120 108 112C92 106 78 98 62 94L46 123L35 123L33 118L38 100C26 92 18 74 18 52Z';
  function heel(id, c1, c2, c3, hi) {
    return '<svg viewBox="0 0 200 140" aria-hidden="true" focusable="false"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></linearGradient></defs>' +
      '<ellipse cx="112" cy="131" rx="84" ry="5" fill="#000" opacity=".3"/>' +
      '<path d="' + HEEL_PATH + '" fill="url(#' + id + ')"/>' +
      '<path d="M40 50C56 60 72 74 92 80C112 84 128 92 148 102" fill="none" stroke="' + hi + '" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M62 96C78 100 92 106 108 113C128 121 150 123 172 123" fill="none" stroke="#f6d98b" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M35 118L36 124L45 123L44 119Z" fill="#f6d98b"/>' +
      '<path d="M22 62C34 78 52 84 74 82" fill="none" stroke="' + c3 + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="28" y="58" width="13" height="10" rx="2" fill="none" stroke="#f6d98b" stroke-width="2.5" transform="rotate(20 34 63)"/>' +
      '</svg>';
  }
  var SHOES = {
    heel: heel('gHeel', '#e8304b', '#b10f2b', '#6e0618', '#ffb3bf'),
    gold: heel('gGold', '#fbe7ad', '#e2b04a', '#8a5a14', '#ffffff'),
    oxford: '<svg viewBox="0 0 200 140" aria-hidden="true" focusable="false">' +
      '<ellipse cx="102" cy="133" rx="84" ry="5" fill="#000" opacity=".3"/>' +
      '<path d="M20 98C20 72 34 62 54 64L72 66C80 74 98 78 114 80C142 84 168 92 178 106C184 114 182 120 170 120L28 120C22 120 20 112 20 98Z" fill="#f7ead3"/>' +
      '<path d="M130 83C152 88 170 96 178 106C184 114 182 120 170 120L134 120C142 106 142 94 130 83Z" fill="#b10f2b"/>' +
      '<path d="M20 98C20 72 34 62 54 64L58 66C50 80 48 100 52 120L28 120C22 120 20 112 20 98Z" fill="#b10f2b"/>' +
      '<path d="M56 66C64 70 70 72 74 76" fill="none" stroke="#6e0618" stroke-width="2"/>' +
      '<path d="M86 74L92 84M98 77L104 87M110 80L116 90" stroke="#e2b04a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M138 90C146 94 156 100 164 108" fill="none" stroke="#e8304b" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<path d="M30 70C36 66 44 66 50 68" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M18 120H178C184 120 186 124 184 128H22C17 128 15 123 18 120Z" fill="#3a0714"/>' +
      '<path d="M20 124H182" stroke="#e2b04a" stroke-width="1.6" opacity=".8"/>' +
      '</svg>'
  };
  $$('[data-shoe]').forEach(function (el) {
    var k = el.getAttribute('data-shoe');
    if (SHOES[k]) el.innerHTML = SHOES[k];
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

  /* ---------- shoe boxes ---------- */
  function openBox(b) { b.classList.add('open'); }
  function replay(b) {
    b.classList.remove('tapped');
    void b.offsetWidth;
    b.classList.add('tapped');
  }
  var boxes = $$('[data-box]');
  boxes.forEach(function (b) {
    b.setAttribute('role', 'button');
    b.tabIndex = 0;
    function act() {
      if (!b.classList.contains('open')) openBox(b); else replay(b);
    }
    b.addEventListener('click', act);
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); }
    });
  });
  var auto = $$('[data-auto]');
  if (document.body.classList.contains('splash-page')) auto = boxes;
  auto.forEach(function (b) { setTimeout(function () { openBox(b); }, reduce ? 0 : 1000); });

  var so = $$('[data-scroll-open]');
  if (so.length) {
    if ('IntersectionObserver' in window) {
      var seen = 0;
      var oo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            var b = e.target; oo.unobserve(b);
            setTimeout(function () { openBox(b); }, 250 + (seen++ % 3) * 140);
          }
        });
      }, { threshold: 0.6 });
      so.forEach(function (b) { oo.observe(b); });
    } else { so.forEach(openBox); }
  }

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      boxes.forEach(openBox);
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 420);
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

  /* ---------- dance floor ---------- */
  var floor = $('[data-floor]');
  if (floor && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { floor.classList.toggle('on', e.isIntersecting && !document.hidden); });
    }, { threshold: 0.3 });
    fo.observe(floor);
    document.addEventListener('visibilitychange', function () { if (document.hidden) floor.classList.remove('on'); });
  } else if (floor) { floor.classList.add('on'); }

  /* ---------- hours ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="d"></span><span class="l"></span><span class="t"></span>';
      li.children[0].textContent = h.day; li.children[2].textContent = h.time;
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
  var v = $('[data-venue]'), a = $('[data-addr]');
  if (v) v.textContent = NB.venue ? 'Hosted at ' + NB.venue : (NB.area || 'New York City');
  if (a) a.textContent = [NB.address, NB.area].filter(Boolean).join(' • ');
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
      var box = btn.closest('.card, .priv');
      var soon = box ? $('[data-soon]', box) : null;
      if (soon) { e.preventDefault(); soon.hidden = false; }
    });
  });
})();
