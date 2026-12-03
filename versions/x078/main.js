(function () {
  'use strict';
  window.__nb = 1;
  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown + status ---------- */
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(NB.openingDate));
    } catch (e) { return ''; }
  }
  function initCountdown() {
    var wrap = $('[data-cdwrap]'), msg = $('[data-state]'), status = $('[data-status]'), opens = $('[data-opens]');
    if (!NB.openingDate) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
    var eD = $('[data-d]'), eH = $('[data-h]'), eM = $('[data-m]'), eS = $('[data-s]');
    if (opens) opens.textContent = fmtOpen();
    function tick() {
      var now = Date.now();
      if (now >= close || now >= open) {
        var text = now >= close ? 'See you next Navidad' : 'Now Open';
        if (wrap) wrap.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = text; }
        if (status) status.textContent = text;
        return false;
      }
      var s = Math.floor((open - now) / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (eD) eD.textContent = pad(d);
      if (eH) eH.textContent = pad(h);
      if (eM) eM.textContent = pad(m);
      if (eS) eS.textContent = pad(s);
      if (status) status.textContent = 'Opening night: ' + fmtOpen();
      return true;
    }
    if (!tick()) return;
    var t = setInterval(function () {
      if (document.hidden) return;
      if (!tick()) clearInterval(t);
    }, 1000);
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('.burger'), panel = $('#panel');
    if (!burger || !panel) return;
    function set(open) {
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { set(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- reserve + inquire ---------- */
  function goReserve() {
    var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function initReserve() {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      var key = a.getAttribute('data-reserve');
      if (!key) return;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="' + key + '"]');
        if (note) note.hidden = false;
        goReserve();
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="large"]');
        if (note) note.hidden = false;
        goReserve();
      });
    });
  }

  /* ---------- hours + location ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours && NB.hours.length) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        li.className = 'day' + (h.day === today ? ' today' : '');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    var closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = 'Hosted at ' + NB.venue + (NB.area ? ', ' + NB.area : '') + '.';
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a1 = $('[data-apple]'), a2 = $('[data-google]');
      if (a1) a1.href = 'https://maps.apple.com/?q=' + q;
      if (a2) a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
  }

  /* ---------- home: sew the flag patches on ---------- */
  function initPatches() {
    var list = $('[data-patches]');
    if (!list) return;
    var items = $$('.fp', list);
    var cap = $('[data-flagcap]'), countEl = $('[data-count]'), sleeve = $('.sleeve');
    var base = cap ? cap.textContent : '';
    var capTimer;
    function say(t) {
      if (!cap) return;
      cap.textContent = t;
      clearTimeout(capTimer);
      capTimer = setTimeout(function () { cap.textContent = base; }, 2600);
    }
    function recount() {
      var n = items.filter(function (p) { return p.classList.contains('sewn'); }).length;
      if (countEl) countEl.textContent = String(n);
      if (sleeve) sleeve.classList.toggle('done', n === 9);
      return n;
    }
    function toggle(p) {
      var on = !p.classList.contains('sewn');
      p.classList.toggle('sewn', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
      var n = recount();
      var name = p.getAttribute('data-name') || '';
      if (n === 9) {
        if (cap) { clearTimeout(capTimer); cap.textContent = 'Jacket complete. Feliz Navidad!'; }
      } else {
        say(on ? name + ' sewn on' : name + ' unpicked');
      }
    }
    items.forEach(function (p) {
      p.addEventListener('click', function () { toggle(p); });
      p.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p); }
      });
    });
    var un = $('[data-unpick]');
    if (un) un.addEventListener('click', function () {
      items.forEach(function (p) { p.classList.remove('sewn'); p.setAttribute('aria-pressed', 'false'); });
      recount();
      say('All unpicked');
    });
  }

  /* ---------- splash: unzip to enter ---------- */
  function initZip() {
    var link = $('[data-enter]'), track = $('[data-track]'), pull = $('[data-pull]');
    if (!link || !track || !pull) return;
    var p = 0, run = 0, startX = 0, startP = 0, dragging = false, moved = false, going = false;
    function measure() { run = Math.max(0, track.clientWidth - pull.offsetWidth - 4); track.style.setProperty('--run', run + 'px'); }
    function set(v) { p = Math.min(1, Math.max(0, v)); track.style.setProperty('--p', p.toFixed(3)); }
    function go() {
      if (going) return;
      going = true;
      document.body.classList.add('leaving');
      var href = link.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 380);
    }
    function animateTo(target, done) {
      if (reduce) { set(target); if (done) done(); return; }
      var from = p, t0 = performance.now(), dur = 420 * Math.abs(target - from) + 60;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        set(from + (target - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    measure();
    window.addEventListener('resize', measure);
    pull.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      dragging = true; moved = false; startX = e.clientX; startP = p; measure();
      try { pull.setPointerCapture(e.pointerId); } catch (err) {}
    });
    pull.addEventListener('pointermove', function (e) {
      if (!dragging || !run) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      set(startP + dx / run);
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      if (p > 0.85) animateTo(1, go); else if (moved) animateTo(0);
    }
    pull.addEventListener('pointerup', end);
    pull.addEventListener('pointercancel', end);
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (moved) { moved = false; return; }
      animateTo(1, go);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); going = false; set(0); });
  }

  initCountdown(); initNav(); initReveal(); initReserve(); initFacts();
  initPatches(); initZip();
})();
