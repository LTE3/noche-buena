/* Noche Buena v55: Oros y Copas. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nb = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TZ = 'America/New_York';

  /* ---------- opening state + countdown ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate).getTime() : NaN;
  var closeAt = NB.closingDate ? new Date(NB.closingDate).getTime() : NaN;

  function fmtOpen() {
    if (isNaN(openAt)) return 'Opening night coming soon';
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(openAt)) + ' ET';
    } catch (e) { return 'Opening night coming soon'; }
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  var cdWrap = $('[data-cd-wrap]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var cdDate = $('[data-cd-date]');
  var cdLabel = $('[data-cd-label]');
  var cdNow = $('[data-cd-now]');
  var statusEl = $('[data-status]');
  var timer = null;

  function setStatus(text) {
    if (!statusEl) return;
    var t = $('span', statusEl);
    if (t) t.textContent = text;
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(openAt) && now >= openAt) state = (!isNaN(closeAt) && now >= closeAt) ? 'after' : 'open';
    if (isNaN(openAt)) state = 'tbd';

    if (state === 'before') {
      var diff = Math.max(0, openAt - now);
      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      if (cdD) cdD.textContent = d;
      if (cdH) cdH.textContent = pad(h);
      if (cdM) cdM.textContent = pad(m);
      if (cdS) cdS.textContent = pad(s);
      if (cdWrap) cdWrap.hidden = false;
      if (cdNow) cdNow.hidden = true;
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) cdDate.textContent = fmtOpen();
      setStatus('Opening night: ' + fmtOpen());
    } else if (state === 'open') {
      if (cdWrap) cdWrap.hidden = true;
      if (cdNow) { cdNow.hidden = false; cdNow.textContent = 'Now Open'; }
      if (cdLabel) cdLabel.textContent = 'La casa is open';
      if (cdDate) cdDate.textContent = 'Thursday to Sunday, until the holiday run ends';
      setStatus('Now Open');
    } else if (state === 'after') {
      if (cdWrap) cdWrap.hidden = true;
      if (cdNow) { cdNow.hidden = false; cdNow.textContent = 'See you next Navidad'; }
      if (cdLabel) cdLabel.textContent = 'Gracias, familia';
      if (cdDate) cdDate.textContent = '';
      setStatus('See you next Navidad');
    } else {
      if (cdWrap) cdWrap.hidden = true;
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) cdDate.textContent = 'Date coming soon';
      setStatus('Opening night coming soon');
    }
    if (state !== 'before' && timer) { clearInterval(timer); timer = null; }
  }
  if (cdWrap || statusEl) {
    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
      else { tick(); if (!timer) timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- plain facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    var v = NB[k];
    if (typeof v === 'string' && v) el.textContent = v;
  });

  /* ---------- hours as cards ---------- */
  var hoursEl = $('#hoursHand');
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.textContent = '';
    NB.hours.forEach(function (h, i) {
      var li = document.createElement('li');
      li.className = 'hc paper rv';
      li.style.setProperty('--d', (i * 0.09) + 's');
      var pip = '<svg class="pip" viewBox="0 0 24 24" aria-hidden="true"><use href="#nbPip"/></svg>';
      li.innerHTML = pip + '<span class="day"></span><span class="time"></span>';
      $('.day', li).textContent = h.day;
      $('.time', li).textContent = h.time;
      hoursEl.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl && NB.closedLine) closedEl.textContent = NB.closedLine;

  /* ---------- reserve links ---------- */
  var url = NB.reserveUrl || '';
  function showSoon(btn) {
    var card = btn.closest('.fc-front') || btn.parentNode;
    var note = $('.soon', card);
    if (note) { note.hidden = false; }
  }
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    if (url) {
      a.setAttribute('href', url);
      a.removeAttribute('target');
    } else if (kind === 'card') {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
    if (a.hasAttribute('data-pkg') && !url) a.textContent = 'Notify Me';
  });
  $$('[data-inquire]').forEach(function (a) {
    var kind = a.getAttribute('data-inquire');
    if (NB.email) {
      a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
    } else if (kind === 'card') {
      a.setAttribute('href', '#reserve');
      a.addEventListener('click', function (e) { e.preventDefault(); showSoon(a); });
    }
  });

  /* ---------- maps ---------- */
  var q = NB.mapsQuery || '';
  var noMaps = $('[data-nomaps]');
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    var kind = a.getAttribute('data-maps');
    a.href = kind === 'apple'
      ? 'https://maps.apple.com/?q=' + encodeURIComponent(q)
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  });
  if (noMaps) noMaps.hidden = !!q;
  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }
    else ig.hidden = true;
  }

  /* ---------- menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- coins: tap to flip and show the flag name ---------- */
  var cap = $('#coinCap');
  var coins = $$('.coin');
  var capTimer = null;
  coins.forEach(function (c) {
    c.addEventListener('click', function () {
      var on = c.classList.toggle('flipped');
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (cap) {
        cap.textContent = on ? c.getAttribute('data-name') : 'Tap a coin to flip it';
      }
      clearTimeout(capTimer);
      if (on) {
        capTimer = setTimeout(function () {
          c.classList.remove('flipped');
          c.setAttribute('aria-pressed', 'false');
          if (cap && coins.every(function (x) { return !x.classList.contains('flipped'); })) cap.textContent = 'Tap a coin to flip it';
        }, 4500);
      }
    });
  });

  /* ---------- the ace: tap to spin and land with a wobble ---------- */
  var ace = $('#ace');
  if (ace) {
    var inner = $('.ace-in', ace);
    ace.addEventListener('click', function () {
      if (!inner || reduce) return;
      ace.classList.remove('spin');
      void ace.offsetWidth;
      ace.classList.add('spin');
    });
    if (inner) inner.addEventListener('animationend', function (e) {
      if (e.animationName === 'coinLand' && ace.classList.contains('spin')) {
        /* keep final pose; the next tap restarts it */
      }
    });
  }

  /* ---------- scroll reveals ---------- */
  var revealEls = $$('.rv, .fc');
  if (!('IntersectionObserver' in window) || reduce) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    /* hours cards are added after the first query, so pick them up too */
    $$('.rv').forEach(function (el) { if (!el.classList.contains('in')) io.observe(el); });
  }
})();
