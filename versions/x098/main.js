/* Noche Buena x098: bingo hall, numbers get daubed as you scroll */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- countdown ---------- */
  function initCountdown() {
    var wrap = $('[data-countdown]');
    if (!wrap) return;
    var openAt = new Date(NB.openingDate).getTime();
    var closeAt = new Date(NB.closingDate).getTime();
    var grid = $('[data-cd-grid]');
    var status = $('[data-cd-status]');
    var label = $('.cd-label', wrap);
    var dateEl = $('[data-open-date]');
    var els = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var timer = null;
    if (dateEl && !isNaN(openAt)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
        }).format(new Date(openAt)) + ' ET';
      } catch (e) { dateEl.textContent = ''; }
    }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var now = Date.now();
      if (isNaN(openAt) || now < openAt) {
        var s = Math.floor(Math.max(0, openAt - now) / 1000);
        if (els.d) els.d.textContent = pad(Math.floor(s / 86400));
        if (els.h) els.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (els.m) els.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (els.s) els.s.textContent = pad(s % 60);
        return;
      }
      if (grid) grid.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (label) label.textContent = now < closeAt ? 'Feliz Navidad' : 'Gracias';
      if (status) {
        status.hidden = false;
        status.textContent = now < closeAt ? 'Now Open' : 'See you next Navidad';
      }
      if (timer) { clearInterval(timer); timer = null; }
    }
    timer = setInterval(function () { if (!doc.hidden) tick(); }, 1000);
    tick();
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = $('#nav'), burger = $('#burger');
    if (!nav || !burger) return;
    function setOpen(o) {
      nav.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) setOpen(false); });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var hrs = $('[data-hours]');
    if (hrs && NB.hours && NB.hours.length) {
      var closedEl = $('.free', hrs);
      $$('.hc:not(.free)', hrs).forEach(function (n) { n.parentNode.removeChild(n); });
      NB.hours.forEach(function (h) {
        var li = doc.createElement('li');
        li.className = 'cell hc';
        var b = doc.createElement('b'); b.className = 'day'; b.textContent = h.day;
        var sp = doc.createElement('span'); sp.className = 'tm'; sp.textContent = h.time;
        li.appendChild(b); li.appendChild(sp);
        hrs.insertBefore(li, closedEl);
      });
    }
    var closed = $('[data-closed]');
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var area = $('[data-area]');
    if (area && NB.area) area.textContent = NB.area;
    var venue = $('[data-venue-line]');
    if (venue) { if (NB.venue) venue.textContent = 'Hosted at ' + NB.venue + '.'; else venue.hidden = true; }
    var addr = $('[data-address]');
    if (addr && NB.address) addr.textContent = NB.address;
    var q = NB.mapsQuery;
    $$('[data-map]').forEach(function (a) {
      if (!q) { a.hidden = true; return; }
      var enc = encodeURIComponent(q);
      a.href = a.getAttribute('data-map') === 'apple' ? 'https://maps.apple.com/?q=' + enc : 'https://www.google.com/maps/search/?api=1&query=' + enc;
      a.hidden = false;
    });
    var insta = $('[data-insta]');
    if (insta && NB.instagram) { insta.href = 'https://instagram.com/' + NB.instagram; insta.hidden = false; }

    function showSoon(a) {
      var card = a.closest('.card');
      var s = card ? $('[data-soon]', card) : null;
      if (s) s.hidden = false;
    }
    $$('[data-reserve]').forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
      a.addEventListener('click', function (e) {
        if (a.closest('.card')) { e.preventDefault(); showSoon(a); }
      });
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); return; }
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    });
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    items.forEach(function (n) { io.observe(n); });
    setTimeout(function () { items.forEach(function (n) { n.classList.add('in'); }); }, 6000);
  }

  /* ---------- bingo: numbers get called and daubed ---------- */
  function initBingo() {
    var cells = $$('.cell');
    var caller = $('#caller'), cur = $('#cur'), hist = $('#hist'), cnt = $('#cnt'), toast = $('#toast');
    if (!cells.length || !caller || !cur || !hist || !cnt || !toast) return;
    var letters = ['B', 'I', 'N', 'G', 'O'];
    var used = {};
    var total = cells.length, daubed = 0, calls = [], bingoDone = false;
    var queue = [], timer = null, rush = false;

    cells.forEach(function (c, idx) {
      var chip = doc.createElement('b');
      chip.className = 'n';
      var sp = doc.createElement('span');
      if (c.classList.contains('free')) {
        sp.textContent = 'FREE';
        c._call = null;
      } else {
        var col = idx % 5, lo = col * 15 + 1, num = lo, tries = 0;
        do { num = lo + Math.floor(Math.random() * 15); tries++; } while (used[num] && tries < 60);
        used[num] = true;
        sp.textContent = letters[col] + num;
        c._call = { l: letters[col], n: num };
      }
      chip.appendChild(sp);
      c.insertBefore(chip, c.firstChild);
    });
    cnt.textContent = '0/' + total;

    function renderHist() {
      hist.innerHTML = '';
      calls.slice(1, 4).forEach(function (o) {
        var i = doc.createElement('i');
        i.textContent = o.n;
        hist.appendChild(i);
      });
    }
    function call(o) {
      cur.firstElementChild.textContent = o.l;
      cur.lastElementChild.textContent = o.n;
      caller.classList.add('on');
      if (!reduce) {
        cur.classList.remove('roll');
        void cur.offsetWidth;
        cur.classList.add('roll');
      }
      calls.unshift(o);
      calls = calls.slice(0, 4);
      renderHist();
    }
    function bingo() {
      if (bingoDone) return;
      bingoDone = true;
      toast.innerHTML = '';
      'BINGO'.split('').forEach(function (ch, i) {
        var b = doc.createElement('i');
        b.className = 'ball' + (i % 2 ? '' : ' g');
        b.style.setProperty('--k', i);
        b.textContent = ch;
        toast.appendChild(b);
      });
      toast.classList.add('on');
      cnt.textContent = 'BINGO!';
      setTimeout(function () { toast.classList.remove('on'); }, 3600);
    }
    function daub(c) {
      if (c.classList.contains('daub')) return;
      c.classList.add('daub');
      daubed++;
      if (c._call) call(c._call);
      if (!bingoDone) cnt.textContent = daubed + '/' + total;
      var card = c.closest('.card');
      if (card && !card.classList.contains('complete') && !card.querySelector('.cell:not(.daub)')) {
        card.classList.add('complete');
      }
      if (daubed >= total) bingo();
    }
    function pump() {
      var c = queue.shift();
      if (c) daub(c);
      if (queue.length) timer = setTimeout(pump, rush ? 80 : 170);
      else timer = null;
    }
    function enqueue(c) {
      if (c.classList.contains('daub') || c._q) return;
      c._q = true;
      queue.push(c);
      if (!timer) timer = setTimeout(pump, 0);
    }

    cells.forEach(function (c) {
      c.addEventListener('click', function () { daub(c); });
    });

    if (!('IntersectionObserver' in window)) {
      cells.forEach(function (c) { daub(c); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); enqueue(en.target); }
      });
    }, { rootMargin: '-26% 0px -26% 0px', threshold: 0 });
    cells.forEach(function (c) { if (!c.hasAttribute('data-hero')) io.observe(c); });

    setTimeout(function () {
      $$('.cell[data-hero]').forEach(function (c) { enqueue(c); });
    }, 900);

    var end = $('#bingo-end');
    if (end) {
      var eio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          eio.disconnect();
          rush = true;
          cells.forEach(function (c) { enqueue(c); });
        });
      }, { threshold: 0.4 });
      eio.observe(end);
    }
  }

  initCountdown();
  initNav();
  initFacts();
  initReveal();
  initBingo();
})();
