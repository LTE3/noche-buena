/* Noche Buena x082: tooled leather */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setText(sel, v) { var e = $(sel); if (e && v) e.textContent = v; }

  /* reserve + inquire links */
  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target'); }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event inquiry'));
  });

  /* countdown */
  var clock = $('[data-cd-clock]');
  if (clock) {
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var nd = $('[data-cd-d]'), nh = $('[data-cd-h]'), nm = $('[data-cd-m]'), ns = $('[data-cd-s]');
    var msg = $('[data-cd-msg]'), label = $('[data-cd-label]'), dateEl = $('[data-open-date]');
    if (dateEl && !isNaN(open)) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(open));
      } catch (e) { dateEl.textContent = ''; }
    }
    var tick = function () {
      var now = Date.now();
      if (isNaN(open)) return;
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        if (nd) nd.textContent = pad(Math.floor(t / 86400));
        if (nh) nh.textContent = pad(Math.floor(t % 86400 / 3600));
        if (nm) nm.textContent = pad(Math.floor(t % 3600 / 60));
        if (ns) ns.textContent = pad(t % 60);
      } else {
        clock.hidden = true;
        if (label) label.hidden = true;
        if (dateEl) dateEl.hidden = true;
        if (msg) { msg.hidden = false; msg.textContent = (!isNaN(close) && now > close) ? 'See you next Navidad' : 'Now Open'; }
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* hours + location */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = h.day;
      var b = document.createElement('span'); b.textContent = h.time;
      li.appendChild(a); li.appendChild(b); hl.appendChild(li);
    });
  }
  setText('[data-closed]', NB.closedLine);
  setText('[data-venue]', NB.venue);
  setText('[data-address]', NB.address);
  setText('[data-area]', NB.area);
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var mw = $('[data-map]'), ap = $('[data-apple]'), gg = $('[data-google]');
    if (mw && ap && gg) {
      ap.href = 'https://maps.apple.com/?q=' + q;
      gg.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      mw.hidden = false;
    }
  }
  if (NB.instagram) {
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig) { ig.href = 'https://instagram.com/' + NB.instagram; igw.hidden = false; }
  }

  /* nav */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(o) {
    if (!burger || !menu) return;
    menu.hidden = !o;
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* reveals */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* signature: the stamping press */
  var strap = $('[data-strap]'), die = $('[data-die]'), imp = $('[data-imprint]'), cnt = $('[data-stamped]');
  var patches = $$('.patch');
  if (strap && die && imp && patches.length) {
    var done = {};
    var total = 0;
    patches.forEach(function (p, i) {
      p.addEventListener('click', function () {
        var name = p.getAttribute('data-name') || '';
        die.classList.remove('hit'); imp.classList.remove('in'); strap.classList.remove('flash');
        void strap.offsetWidth;
        die.classList.add('hit');
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
        setTimeout(function () {
          imp.textContent = name;
          imp.classList.add('in'); strap.classList.add('flash');
          p.classList.add('done');
          if (!done[i]) { done[i] = true; total++; if (cnt) cnt.textContent = total; }
          if (total === 9) { setTimeout(function () { imp.textContent = 'La familia completa'; imp.classList.remove('in'); void imp.offsetWidth; imp.classList.add('in'); }, 1400); }
        }, 200);
      });
    });
  }

  root.classList.add('ready');
})();
