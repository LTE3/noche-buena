/* Noche Buena, fortune booth. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__nbok = 1;

  var NB = window.NB || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = !!$('#hero');
  var base = isHome ? '../../../' : '../../';

  /* ---------- countdown (both pages) ---------- */
  var cdBox = $('[data-cd]');
  var cdLabel = $('[data-cd-label]');
  var cdDate = $('[data-cd-date]');
  var cdD = $('[data-d]'), cdH = $('[data-h]'), cdM = $('[data-m]'), cdS = $('[data-s]');
  var openT = NB.openingDate ? new Date(NB.openingDate).getTime() : NaN;
  var closeT = NB.closingDate ? new Date(NB.closingDate).getTime() : NaN;
  var cdTimer = null;

  function openText() {
    try {
      return new Date(openT).toLocaleString('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
      }).replace(',', ',');
    } catch (e) { return ''; }
  }

  function tick() {
    var now = Date.now();
    if (isNaN(openT)) { return; }
    if (now < openT) {
      var left = Math.floor((openT - now) / 1000);
      var d = Math.floor(left / 86400);
      var h = Math.floor((left % 86400) / 3600);
      var m = Math.floor((left % 3600) / 60);
      var s = left % 60;
      if (cdBox) { cdBox.hidden = false; }
      if (cdD) { cdD.textContent = pad(d); }
      if (cdH) { cdH.textContent = pad(h); }
      if (cdM) { cdM.textContent = pad(m); }
      if (cdS) { cdS.textContent = pad(s); }
      if (cdLabel) { cdLabel.textContent = 'Opening night'; }
      if (cdDate) { cdDate.textContent = openText(); }
    } else if (isNaN(closeT) || now < closeT) {
      if (cdBox) { cdBox.hidden = true; }
      if (cdLabel) { cdLabel.textContent = 'Now Open'; }
      if (cdDate) { cdDate.textContent = 'Thursday to Sunday'; }
    } else {
      if (cdBox) { cdBox.hidden = true; }
      if (cdLabel) { cdLabel.textContent = 'See you next Navidad'; }
      if (cdDate) { cdDate.textContent = ''; }
    }
  }
  function startCd() { tick(); if (!cdTimer) { cdTimer = setInterval(tick, 1000); } }
  function stopCd() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  startCd();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stopCd(); } else { startCd(); }
  });

  /* ---------- splash: deal a card, then go in ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1 || reduce) { return; }
      e.preventDefault();
      document.body.classList.add('go');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 600);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('go'); });
  }

  if (!isHome) { return; }

  /* ---------- nav ---------- */
  var bar = $('[data-bar]');
  var burger = $('[data-burger]');
  function setOpen(o) {
    if (!bar || !burger) { return; }
    if (o) { bar.classList.add('open'); } else { bar.classList.remove('open'); }
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && bar) {
    burger.addEventListener('click', function () { setOpen(!bar.classList.contains('open')); });
    $$('.links a', bar).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); } });
    document.addEventListener('click', function (e) {
      if (bar.classList.contains('open') && !bar.contains(e.target)) { setOpen(false); }
    });
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act');
    var soon = a.parentNode ? a.parentNode.querySelector('.soon') : null;
    if (act === 'reserve' && NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (act === 'inquire' && NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      return;
    }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (soon) { soon.hidden = false; }
    });
  });

  /* ---------- hours + location from config ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var s = document.createElement('span'); s.textContent = h.day;
      var i = document.createElement('i');
      var b = document.createElement('b'); b.textContent = h.time;
      li.appendChild(s); li.appendChild(i); li.appendChild(b);
      hl.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed && NB.closedLine) { closed.textContent = NB.closedLine; }
  var elVenue = $('[data-venue]'), elAddr = $('[data-address]'), elArea = $('[data-area]');
  if (elVenue && NB.venue) { elVenue.textContent = NB.venue; }
  if (elAddr && NB.address) { elAddr.textContent = NB.address; }
  if (elArea && NB.area) { elArea.textContent = NB.area; }
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-maps="apple"]'), gg = $('[data-maps="google"]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (gg) { gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q; gg.hidden = false; }
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- the fortune machine ---------- */
  var FORT = [
    'Someone you love will pour the first round. Say yes.',
    'The loudest room in the city has a seat with your name on it.',
    'Tonight your feet know a step your head forgot. Trust them.',
    'A stranger will teach you a word for happiness. Keep it.',
    'The hidden door is not locked. It is only waiting for you to ask.',
    'Your abuela is right. Stay one more song.',
    'Good company, a good glass, and nobody going home early.',
    'A flag you know will wave at you from across the room.',
    'Bring the whole familia. The table will find room.',
    'The next song is yours. Do not sit it out.',
    'Snow outside, salsa inside. Choose inside.',
    'Make a wish by the farolito. It carries further than you think.'
  ];
  var WORDS = ['Parranda', 'Alegria', 'Candela', 'Sabor', 'Carino', 'Fiesta', 'Brindis', 'Ritmo', 'Familia', 'Sazon'];
  WORDS[1] = 'Alegría'; WORDS[4] = 'Cariño'; WORDS[9] = 'Sazón';

  var machine = $('[data-machine]');
  var drawBtn = $('[data-draw]');
  var tray = $('[data-tray]');
  var card = $('[data-card]');
  var lbl = $('[data-draw-label]');
  if (machine && drawBtn && tray && card) {
    var fCn = $('[data-cn]', card), fLw = $('[data-lw]', card), fFt = $('[data-ft]', card);
    var fLk = $('[data-lk]', card), fSt = $('[data-stamp]', card), fSn = $('[data-stampname]', card);
    var flags = NB.flags && NB.flags.length ? NB.flags : [];
    var order = [], pos = 0, busy = false;

    var reshuffle = function () {
      order = FORT.map(function (_, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = order[i]; order[i] = order[j]; order[j] = t;
      }
      pos = 0;
    };
    reshuffle();

    var fill = function () {
      if (pos >= order.length) { reshuffle(); }
      var k = order[pos++];
      if (fCn) { fCn.textContent = 'Nº ' + pad(k + 1); }
      if (fLw) { fLw.textContent = WORDS[Math.floor(Math.random() * WORDS.length)]; }
      if (fFt) { fFt.textContent = FORT[k]; }
      if (fLk) { fLk.textContent = pad(1 + Math.floor(Math.random() * 40)); }
      if (flags.length && fSt && fSn) {
        var f = flags[Math.floor(Math.random() * flags.length)];
        fSt.src = base + 'assets/flags/' + f.code + '.' + f.ext;
        fSt.alt = f.name + ' flag stamp';
        fSn.textContent = f.name;
      }
    };

    var deal = function () {
      fill();
      card.classList.remove('out');
      void card.offsetWidth;
      card.classList.add('out');
      tray.classList.add('has');
      if (lbl) { lbl.textContent = 'Draw again'; }
      try { tray.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { /* ignore */ }
      setTimeout(function () { busy = false; }, reduce ? 0 : 1300);
    };

    drawBtn.addEventListener('click', function () {
      if (busy) { return; }
      busy = true;
      card.classList.remove('out');
      if (reduce) { deal(); return; }
      machine.classList.remove('shake');
      void machine.offsetWidth;
      machine.classList.add('shake');
      setTimeout(deal, 520);
    });
  }
})();
