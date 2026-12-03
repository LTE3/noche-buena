/* Noche Buena v36: Papel de Regalo */
(function () {
  'use strict';
  window.__nbReady = true;
  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- bow art ---------- */
  function bowSVG() {
    return '<svg class="bow-svg" viewBox="0 0 120 96" aria-hidden="true" focusable="false">' +
      '<g class="gtl"><path class="b2" d="M58 48L28 90 46 84 54 94z"/></g>' +
      '<g class="gtr"><path class="b2" d="M62 48L92 90 74 84 66 94z"/></g>' +
      '<g class="gl"><path class="b1" d="M60 50C34 2 2 14 10 40 16 58 44 58 60 50z"/>' +
      '<path class="sh" d="M60 50C40 22 22 24 20 38 20 48 42 54 60 50z"/>' +
      '<path class="hl" d="M52 42C38 22 24 24 22 34"/></g>' +
      '<g class="gr"><path class="b1" d="M60 50C86 2 118 14 110 40 104 58 76 58 60 50z"/>' +
      '<path class="sh" d="M60 50C80 22 98 24 100 38 100 48 78 54 60 50z"/>' +
      '<path class="hl" d="M68 42C82 22 96 24 98 34"/></g>' +
      '<g class="gk"><ellipse class="b1" cx="60" cy="49" rx="11" ry="10"/>' +
      '<path class="hl" d="M54 44Q60 40 66 44"/></g></svg>';
  }
  $$('[data-bow-art]').forEach(function (el) { el.innerHTML = bowSVG(); });

  /* ---------- wiggle ---------- */
  function wiggle(el) {
    if (!el || reduce) return;
    el.classList.remove('wiggle');
    void el.offsetWidth;
    el.classList.add('wiggle');
  }
  doc.addEventListener('animationend', function (e) {
    if (e.target && e.target.classList && e.animationName === 'wig') e.target.classList.remove('wiggle');
  });
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-wig]') : null;
    if (!t) return;
    wiggle($('.gi', t) || t);
  });

  /* ---------- opening status + countdown ---------- */
  var openAt = Date.parse(NB.openingDate), closeAt = Date.parse(NB.closingDate);
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function openLine() {
    try {
      var d = new Date(openAt);
      var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(d);
      var tm = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
      return 'Opening night: ' + day + ', ' + tm + ' ET';
    } catch (err) { return 'Opening night coming soon'; }
  }
  var cd = $('[data-cd]');
  var cdD = $('[data-cd-d]'), cdH = $('[data-cd-h]'), cdM = $('[data-cd-m]'), cdS = $('[data-cd-s]');
  var statusEls = $$('[data-status]');
  function setStatus(txt) { statusEls.forEach(function (s) { s.textContent = txt; }); }
  function tick() {
    var now = Date.now();
    if (isNaN(openAt)) { if (cd) cd.hidden = true; setStatus('Opening night coming soon'); return; }
    if (now < openAt) {
      var diff = Math.floor((openAt - now) / 1000);
      var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      if (cd) cd.hidden = false;
      if (cdD) cdD.textContent = pad(d);
      if (cdH) cdH.textContent = pad(h);
      if (cdM) cdM.textContent = pad(m);
      if (cdS) cdS.textContent = pad(s);
      setStatus(openLine());
    } else if (now < closeAt) {
      if (cd) cd.hidden = true;
      setStatus('Now Open');
    } else {
      if (cd) cd.hidden = true;
      setStatus('See you next Navidad');
    }
  }
  if (cd || statusEls.length) {
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- splash enter: untie then go ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      if (reduce) return;
      e.preventDefault();
      if (enter.classList.contains('untied')) return;
      enter.classList.add('untied');
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, 650);
    });
    var pres = $('.present', enter);
    if (pres && !reduce) {
      setInterval(function () {
        if (doc.hidden || enter.classList.contains('untied')) return;
        pres.classList.remove('idle'); void pres.offsetWidth; pres.classList.add('idle');
      }, 4200);
      pres.addEventListener('animationend', function () { pres.classList.remove('idle'); });
    }
  }

  /* ---------- flags as presents ---------- */
  var gifts = $('[data-flags]');
  if (gifts && NB.flags) {
    var base = gifts.getAttribute('data-assets') || '../../../assets';
    var papers = [['pink', 'yellow'], ['yellow', 'purple'], ['blue', 'pink'], ['red', 'yellow'], ['purple', 'yellow'], ['green', 'pink'], ['blue', 'yellow'], ['pink', 'blue'], ['yellow', 'red']];
    var rots = [-5, 4, -3, 5, -4, 3, -5, 4, -3];
    NB.flags.forEach(function (f, i) {
      var p = papers[i % papers.length];
      var li = doc.createElement('li');
      li.innerHTML =
        '<button class="gift" type="button" data-wig>' +
        '<span class="gi">' +
        '<span class="g-box pa pa-' + p[0] + '"><span class="g-lid"></span><span class="g-rib"></span></span>' +
        '<span class="g-bow bow--' + p[1] + '" data-bow-art></span>' +
        '<span class="g-tag" style="--r:' + rots[i % rots.length] + 'deg"><img alt="" width="90" height="60" loading="eager"></span>' +
        '</span>' +
        '<span class="g-name"></span></button>';
      var img = $('img', li);
      img.src = base + '/flags/' + f.code + '.' + f.ext;
      img.alt = f.name + ' flag';
      $('.g-name', li).textContent = f.name;
      $('[data-bow-art]', li).innerHTML = bowSVG();
      gifts.appendChild(li);
    });
    if (!reduce) {
      var gi = $$('.gi', gifts);
      setInterval(function () {
        if (doc.hidden || !gi.length) return;
        wiggle(gi[Math.floor(Math.random() * gi.length)]);
      }, 2400);
    }
  }

  /* ---------- hours / location from config ---------- */
  var hl = $('[data-hours]');
  if (hl && NB.hours) {
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      var d = doc.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var dots = doc.createElement('span'); dots.className = 'lead-dots'; dots.setAttribute('aria-hidden', 'true');
      var t = doc.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hl.appendChild(li);
    });
  }
  var cl = $('[data-closed]'); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = $('[data-venue]'); if (v) v.textContent = NB.venue || 'Venue coming soon';
  var ad = $('[data-address]'); if (ad) ad.textContent = NB.address || 'Address coming soon';
  var ar = $('[data-area]'); if (ar) ar.textContent = NB.area || 'New York City';
  var maps = $('[data-maps]'), mapsPending = $('[data-maps-pending]');
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $('[data-apple]'), a2 = $('[data-google]');
    if (a1) a1.href = 'https://maps.apple.com/?q=' + q;
    if (a2) a2.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    if (maps) maps.hidden = false;
    if (mapsPending) mapsPending.hidden = true;
  } else {
    if (maps) maps.hidden = true;
    if (mapsPending) mapsPending.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---------- reserve buttons ---------- */
  if (NB.reserveUrl) {
    $$('[data-reserve-link]').forEach(function (a) { a.href = NB.reserveUrl; });
  }
  $$('[data-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kind = btn.getAttribute('data-action');
      if (kind === 'large') {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
      } else if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
      var card = btn.closest('[data-card]');
      var soon = card ? $('.soon', card) : null;
      if (soon) {
        soon.textContent = kind === 'large' ? 'Inquiries open soon. Check back, la familia.' : 'Reservations open soon. Check back, la familia.';
        soon.hidden = false;
      }
      if (card) wiggle(card);
    });
  });

  /* ---------- menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) setMenu(false); });
  }

  /* ---------- tear open ---------- */
  function openTear(t) {
    if (!t || t.classList.contains('open')) return;
    t.classList.add('untied');
    setTimeout(function () { t.classList.add('open'); }, reduce ? 0 : 260);
  }
  $$('[data-bow]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.closest('[data-tear]');
      if (t) openTear(t);
    });
  });
  var tears = $$('[data-tear]');
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (en.target.hasAttribute('data-tear')) openTear(en.target);
        else en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -22% 0px', threshold: 0 });
    tears.forEach(function (t) { io.observe(t); });
    rvs.forEach(function (r) { io.observe(r); });
  } else {
    tears.forEach(openTear);
    rvs.forEach(function (r) { r.classList.add('in'); });
  }
})();
