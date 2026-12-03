/* Noche Buena | Paper chain. Shared by the entrance and home pages. */
(function () {
  'use strict';
  window.__nbok = 1;
  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- countdown ---------------- */
  function initCountdown() {
    var wrap = $('[data-cd-wrap]');
    if (!wrap) { return; }
    var msg = $('[data-cd-msg]');
    var label = $('[data-cd-label]');
    var dateEl = $('[data-cd-date]');
    var open = new Date(NB.openingDate);
    var close = new Date(NB.closingDate);
    var nums = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    if (dateEl && !isNaN(open.getTime())) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(open) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime()) || now < open.getTime()) {
        var diff = isNaN(open.getTime()) ? 0 : Math.max(0, Math.floor((open.getTime() - now) / 1000));
        var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
        if (nums.d) { nums.d.textContent = pad(d); }
        if (nums.h) { nums.h.textContent = pad(h); }
        if (nums.m) { nums.m.textContent = pad(m); }
        if (nums.s) { nums.s.textContent = pad(s); }
        return;
      }
      wrap.hidden = true;
      if (label) { label.hidden = true; }
      if (dateEl) { dateEl.hidden = true; }
      if (msg) {
        msg.hidden = false;
        msg.textContent = (!isNaN(close.getTime()) && now >= close.getTime()) ? 'See you next Navidad' : 'Now Open';
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- menu, reveal, reserve, facts ---------------- */
  function initMenu() {
    var btn = $('[data-menu-btn]'), panel = $('[data-menu]');
    if (!btn || !panel) { return; }
    function set(o) { panel.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!els.length) { return; }
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.addEventListener('click', function (e) {
          var card = a.closest('[data-card]');
          var soon = card ? $('[data-soon]', card) : null;
          if (soon) { e.preventDefault(); soon.hidden = !soon.hidden; }
        });
      }
    });
    var em = NB.email;
    $$('[data-inquire]').forEach(function (a) {
      a.setAttribute('href', em ? 'mailto:' + em + '?subject=' + encodeURIComponent('Noche Buena: large party inquiry') : '#reserve');
    });
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) {
        var li = document.createElement('li');
        li.textContent = t;
        pk.appendChild(li);
      });
    }
  }

  function setText(sel, txt) { var el = $(sel); if (el && txt) { el.textContent = txt; } }
  function initFacts() {
    var box = $('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
        li.appendChild(d); li.appendChild(t); box.appendChild(li);
      });
    }
    setText('[data-closed]', NB.closedLine);
    setText('[data-venue]', NB.venue);
    setText('[data-address]', NB.address);
    setText('[data-area]', NB.area);
    var q = NB.mapsQuery;
    if (q) {
      var a = $('[data-map="apple"]'), g = $('[data-map="google"]');
      if (a) { a.href = 'https://maps.apple.com/?q=' + encodeURIComponent(q); a.hidden = false; }
      if (g) { g.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); g.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
  }

  /* ---------------- the paper chain ---------------- */
  /* The chain unfolds by itself (CSS), then a wave runs through it. Tap a figure, or
     drag a finger or mouse across the strip, and the wave starts from that figure. */
  function initChains() {
    $$('[data-chain]').forEach(function (ul) {
      var dolls = $$('.doll', ul);
      if (!dolls.length) { return; }
      var holder = ul.parentNode;
      var label = holder ? $('[data-chain-label]', holder) : null;
      var lastIdx = -1, lastT = 0, timer = 0;

      function wave(i, force, silent) {
        var now = Date.now();
        if (!force && now - lastT < 260) { return; }
        lastT = now;
        var doll = dolls[i];
        if (label && doll && !silent) {
          var nm = doll.getAttribute('data-name');
          if (nm) { label.textContent = nm; }
        }
        if (reduce) { return; }
        dolls.forEach(function (d, j) {
          d.style.setProperty('--d', (Math.abs(j - i) * 75) + 'ms');
          d.classList.remove('hop');
        });
        void ul.offsetWidth;
        dolls.forEach(function (d) { d.classList.add('hop'); });
        clearTimeout(timer);
        timer = setTimeout(function () {
          dolls.forEach(function (d) { d.classList.remove('hop'); });
        }, 1500);
      }

      dolls.forEach(function (d, i) {
        var b = $('button', d);
        if (b) { b.addEventListener('click', function () { lastIdx = i; wave(i, true); }); }
      });
      ul.addEventListener('pointermove', function (e) {
        var r = ul.getBoundingClientRect();
        if (!r.width) { return; }
        var perRow = Math.round(r.width / (dolls[0].getBoundingClientRect().width || r.width));
        var col = Math.floor((e.clientX - r.left) / (r.width / perRow));
        var row = Math.floor((e.clientY - r.top) / (dolls[0].getBoundingClientRect().height || 1));
        var i = row * perRow + col;
        if (i < 0) { i = 0; }
        if (i > dolls.length - 1) { i = dolls.length - 1; }
        if (i !== lastIdx) { lastIdx = i; wave(i, false); }
      });
      ul.addEventListener('pointerleave', function () { lastIdx = -1; });

      /* finale of the unfold: a wave from the middle */
      if (!reduce) {
        setTimeout(function () { wave(Math.floor(dolls.length / 2), true, true); }, 250 + dolls.length * 85 + 750);
      }
    });
  }

  initMenu();
  initReserve();
  initFacts();
  initCountdown();
  initReveal();
  initChains();
})();
