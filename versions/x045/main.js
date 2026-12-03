/* Noche Buena x045: the barbershop. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* scroll reveals (once) */
  var rv = qa('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  window.__nb = true;

  /* countdown */
  var cd = q('[data-countdown]');
  var opening = new Date(NB.openingDate), closing = new Date(NB.closingDate);
  if (cd) {
    var elState = q('[data-cd-state]', cd), elDate = q('[data-cd-date]', cd), elDigits = q('[data-cd-digits]', cd);
    var parts = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { parts[k] = q('[data-cd="' + k + '"]', cd); });
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var fmt = function (d) {
      try {
        return d.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }) +
          ' at ' + d.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
      } catch (e) { return ''; }
    };
    var tick = function () {
      var now = Date.now(), t = opening.getTime() - now;
      if (isNaN(opening.getTime())) { if (elDigits) elDigits.hidden = true; return; }
      if (t > 0) {
        if (elDigits) elDigits.hidden = false;
        var s = Math.floor(t / 1000);
        if (parts.d) parts.d.textContent = pad(Math.floor(s / 86400));
        if (parts.h) parts.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (parts.m) parts.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (parts.s) parts.s.textContent = pad(s % 60);
        if (elState) elState.textContent = 'Opening Night';
        if (elDate) elDate.textContent = fmt(opening);
      } else if (now < closing.getTime()) {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'Now Open';
        if (elDate) elDate.textContent = 'Feliz Navidad, la casa is open';
      } else {
        if (elDigits) elDigits.hidden = true;
        if (elState) elState.textContent = 'See you next Navidad';
        if (elDate) elDate.textContent = '';
      }
    };
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* open sign */
  var sign = q('[data-open-sign]');
  if (sign && !isNaN(opening.getTime()) && !isNaN(closing.getTime())) {
    var txt = q('[data-open-text]', sign), sub = q('[data-open-sub]', sign), n = Date.now();
    if (n >= opening.getTime() && n < closing.getTime()) { txt.firstChild.nodeValue = 'Open'; }
    else if (n >= closing.getTime()) { txt.firstChild.nodeValue = 'Closed'; if (sub) sub.textContent = 'See you next Navidad'; sign.classList.add('shut'); }
    else { txt.firstChild.nodeValue = 'Soon'; if (sub) sub.textContent = 'Opening night'; }
  }

  /* reserve buttons */
  qa('[data-reserve]').forEach(function (a) {
    var k = a.getAttribute('data-reserve');
    if (k === 'large') { if (NB.email) a.setAttribute('href', 'mailto:' + NB.email); return; }
    if (k === 'nav') return;
    if (NB.reserveUrl) { a.setAttribute('href', NB.reserveUrl); return; }
    if (k === 'hero') return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var s = a.parentNode ? q('[data-soon]', a.parentNode) : null;
      if (s) s.hidden = false;
    });
  });
  /* nav and hero buttons also go to the booking page when one exists */
  qa('[data-reserve="nav"]').forEach(function (a) { if (NB.reserveUrl) a.setAttribute('href', NB.reserveUrl); });

  /* hours ledger */
  var hl = q('[data-hours]');
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li'), a = document.createElement('span'), d = document.createElement('span'), b = document.createElement('span');
      a.textContent = h.day; d.className = 'dl'; b.className = 't'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(d); li.appendChild(b); hl.appendChild(li);
    });
  }
  var cl = q('[data-closed]');
  if (cl && NB.closedLine) cl.textContent = NB.closedLine;

  /* location */
  qa('[data-venue]').forEach(function (el) { if (NB.venue) el.textContent = NB.venue; });
  qa('[data-address]').forEach(function (el) { if (NB.address) el.textContent = NB.address; });
  qa('[data-area]').forEach(function (el) { if (NB.area) el.textContent = NB.area; });
  var mq = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : '';
  qa('[data-maps]').forEach(function (el) {
    el.hidden = !mq;
    if (mq) el.setAttribute('href', el.hasAttribute('data-apple') ? 'https://maps.apple.com/?q=' + mq : 'https://www.google.com/maps/search/?api=1&query=' + mq);
  });
  qa('[data-ig]').forEach(function (el) {
    if (NB.instagram) { el.hidden = false; el.setAttribute('href', 'https://instagram.com/' + NB.instagram); } else el.hidden = true;
  });

  /* menu */
  var mb = q('.menu-btn'), pn = q('#panel');
  if (mb && pn) {
    var setMenu = function (o) { mb.setAttribute('aria-expanded', o ? 'true' : 'false'); pn.hidden = !o; root.classList.toggle('menu-open', o); };
    mb.addEventListener('click', function () { setMenu(pn.hidden); });
    qa('a', pn).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* SIGNATURE: the barber pole. Tap it to spin it up; scrolling turns it too. Speed drives the flag sway and a sheen over the gold-leaf lettering. */
  var poles = qa('[data-pole]');
  if (poles.length && !RM) {
    var anims = [];
    poles.forEach(function (p) {
      var s = q('.stripes', p), a = null;
      if (s && s.getAnimations) { var l = s.getAnimations(); a = l && l[0] ? l[0] : null; }
      if (a) anims.push(a);
    });
    var rate = 1, boost = 0, lastY = window.scrollY || 0, raf = 0;
    var marks = qa('.mark span, .brand');
    var sheen = function () {
      marks.forEach(function (m, i) {
        setTimeout(function () {
          m.classList.remove('shine'); void m.offsetWidth; m.classList.add('shine');
          setTimeout(function () { m.classList.remove('shine'); }, 1000);
        }, i * 120);
      });
    };
    var frame = function () {
      raf = 0;
      boost *= 0.955;
      if (boost < 0.02) boost = 0;
      rate = 1 + boost;
      anims.forEach(function (a) { a.playbackRate = rate; });
      var amp = Math.min(1.3 + boost * 1.1, 6);
      root.style.setProperty('--amp', amp.toFixed(2) + 'deg');
      if (boost > 0) raf = requestAnimationFrame(frame);
    };
    var kick = function (v) {
      boost = Math.min(boost + v, 9);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    poles.forEach(function (p) {
      p.addEventListener('click', function () { kick(3.2); sheen(); });
    });
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0, d = Math.abs(y - lastY);
      lastY = y;
      if (d > 2) kick(Math.min(d / 90, 0.7));
    }, { passive: true });
    /* the --amp var is read on .row li; set it on the root so it inherits */
  }
})();
