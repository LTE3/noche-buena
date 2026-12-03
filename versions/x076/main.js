(function () {
  'use strict';
  window.__nb = 1;
  var NB = window.NB || {};
  var root = document.documentElement;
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
  function initReserve() {
    var url = NB.reserveUrl || '';
    $$('[data-reserve]').forEach(function (a) {
      if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
      var key = a.getAttribute('data-reserve');
      if (!key) return; /* hero + bar buttons just scroll to #reserve */
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="' + key + '"]');
        if (note) note.hidden = false;
        var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var note = $('[data-soon="large"]');
        if (note) note.hidden = false;
        var r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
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
        if (h.day === today) li.className = 'today';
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

  /* ---------- the plate: signature ---------- */
  function initPlates() {
    $$('.plate').forEach(function (plate) {
      var shards = $$('.shard', plate), seams = $$('.seam', plate);
      var open = {};
      function seamsFor(j, on) {
        open[j] = (open[j] || 0) + (on ? 1 : -1);
        if (open[j] < 0) open[j] = 0;
        seams.forEach(function (s) { if (+s.getAttribute('data-i') === j) s.classList.toggle('open', open[j] > 0); });
      }
      function breakShard(i) {
        var sh = shards[i];
        if (!sh || sh.classList.contains('broken')) return;
        sh.classList.add('broken');
        seamsFor(i, true); seamsFor((i + 1) % shards.length, true);
        setTimeout(function () {
          sh.classList.remove('broken');
          seamsFor(i, false); seamsFor((i + 1) % shards.length, false);
        }, 1100);
      }
      shards.forEach(function (sh, i) {
        sh.addEventListener('pointerdown', function () { breakShard(i); });
      });
      if (reduce) return;
      plate.classList.add('pre');
      var delay = plate.closest('.stage') ? 450 : 0;
      function mend() { setTimeout(function () { plate.classList.remove('pre'); }, delay); }
      if (delay || !('IntersectionObserver' in window)) { mend(); return; }
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); setTimeout(function () { plate.classList.remove('pre'); }, 250); }
      }, { threshold: 0.4 });
      io.observe(plate);
    });
  }

  /* ---------- flags mosaic ---------- */
  function initMosaic() {
    var cap = $('[data-flagcap]'); if (!cap) return;
    var base = cap.textContent, t;
    $$('.mosaic li').forEach(function (li) {
      li.addEventListener('click', function () {
        cap.textContent = li.getAttribute('data-name') || base;
        $$('.mosaic li.hit').forEach(function (x) { x.classList.remove('hit'); });
        li.classList.add('hit');
        clearTimeout(t);
        t = setTimeout(function () { li.classList.remove('hit'); cap.textContent = base; }, 2200);
      });
    });
  }

  /* ---------- gold rail follows scroll ---------- */
  function initRail() {
    var p = $('[data-rail]'); if (!p) return;
    var ticking = false;
    function upd() {
      ticking = false;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      var f = Math.min(1, Math.max(0, window.scrollY / max));
      p.style.strokeDashoffset = String(1 - f);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ---------- enter: mend, then go ---------- */
  function initEnter() {
    var a = $('[data-enter]'); if (!a) return;
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      var href = a.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 380);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }

  initCountdown(); initNav(); initReveal(); initReserve(); initFacts();
  initPlates(); initMosaic(); initRail(); initEnter();
})();
