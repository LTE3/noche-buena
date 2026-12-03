/* Noche Buena, gift tag concept. Shared by the entrance and home pages.
   Tags flip, a whole row can be turned at once, and a name typed once is written on every tag. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, NB = window.NB || {};

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function text(el, t) { if (el) { el.textContent = t; } }

  root.classList.add('ready');

  /* ---------- menu ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });
    doc.addEventListener('click', function (e) {
      if (root.classList.contains('menu-open') && !panel.contains(e.target) && !burger.contains(e.target)) { setMenu(false); }
    });
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (el) { rio.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- facts from NB ---------- */
  if (NB.hours && NB.hours.length) {
    $$('[data-hours] .ht').forEach(function (t, i) {
      var h = NB.hours[i];
      if (!h) { return; }
      text($('.day', t), h.day);
      text($('.time', t), h.time);
    });
  }
  text($('[data-closed]'), NB.closedLine || '');
  text($('[data-venue]'), NB.venue || '');
  text($('[data-address]'), NB.address || '');
  text($('[data-area]'), NB.area || 'New York City');

  var mq = NB.mapsQuery;
  $$('[data-map]').forEach(function (a) {
    if (!mq) { a.hidden = true; return; }
    a.href = a.getAttribute('data-map') === 'apple'
      ? 'https://maps.apple.com/?q=' + encodeURIComponent(mq)
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mq);
  });
  var mapsBox = $('[data-maps]');
  if (mapsBox && !mq) { mapsBox.hidden = true; }

  var ig = $('[data-ig]');
  if (ig) {
    if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else { ig.hidden = true; }
  }

  var pk = $('[data-package]');
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = '';
    NB.packageIncludes.forEach(function (t) { var li = doc.createElement('li'); li.textContent = t; pk.appendChild(li); });
  }

  /* ---------- reserve buttons ---------- */
  $$('[data-reserve-top]').forEach(function (a) { if (NB.reserveUrl) { a.href = NB.reserveUrl; } });
  $$('[data-reserve]').forEach(function (a) {
    var kind = a.getAttribute('data-reserve');
    var card = a.closest ? a.closest('.bt') : null;
    var soon = card ? $('.soon', card) : null;
    function showSoon(e) { e.preventDefault(); if (soon) { soon.hidden = false; } }
    if (kind === 'large') {
      if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Large party or private event'); }
      else { a.addEventListener('click', showSoon); }
    } else if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
    } else {
      a.addEventListener('click', showSoon);
    }
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Private party inquiry'); }
  });

  /* ---------- countdown ---------- */
  var cdWrap = $('[data-cd-wrap]'), cdLines = $$('[data-cd-line]');
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  function setLine(t) { cdLines.forEach(function (el) { el.textContent = t; }); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tickCd() {
    if (doc.hidden) { return; }
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime(), now = Date.now();
    if (isNaN(open)) { setLine('Opening night coming soon'); if (cdWrap) { cdWrap.hidden = true; } return; }
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(parts).forEach(function (k) { text($('[data-cd="' + k + '"]'), k === 'd' ? String(parts[k]) : pad(parts[k])); });
      if (cdWrap) { cdWrap.hidden = false; }
      setLine('Opening Night: ' + fmtDate(new Date(open)));
    } else if (!isNaN(close) && now >= close) {
      if (cdWrap) { cdWrap.hidden = true; }
      setLine('See you next Navidad');
    } else {
      if (cdWrap) { cdWrap.hidden = true; }
      setLine('Now Open');
    }
  }
  if (cdWrap || cdLines.length) { tickCd(); setInterval(tickCd, 1000); }

  /* ---------- SIGNATURE: flip the tags ---------- */
  var flips = $$('.ft[data-flip]');
  var timers = [];
  function swingTag(li) {
    li.classList.remove('swing');
    void li.offsetWidth;
    li.classList.add('swing');
    setTimeout(function () { li.classList.remove('swing'); }, 800);
  }
  function setFlip(li, on) {
    li.classList.toggle('flipped', on);
    var b = $('.ft-hit', li);
    if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    swingTag(li);
  }
  flips.forEach(function (li) {
    var b = $('.ft-hit', li);
    if (!b) { return; }
    b.addEventListener('click', function () {
      var on = !li.classList.contains('flipped');
      setFlip(li, on);
      if (on) {
        var t = setTimeout(function () { if (li.classList.contains('flipped')) { setFlip(li, false); } }, 6000);
        timers.push(t);
      }
    });
  });
  var flipAll = $('[data-flipall]');
  if (flipAll && flips.length) {
    var allOn = false;
    flipAll.addEventListener('click', function () {
      allOn = !allOn;
      timers.forEach(clearTimeout); timers = [];
      flips.forEach(function (li, i) {
        setTimeout(function () { setFlip(li, allOn); }, i * 70);
      });
      flipAll.textContent = allOn ? 'Turn them back' : 'Turn every tag';
      if (allOn) {
        timers.push(setTimeout(function () {
          if (allOn) { flips.forEach(function (li, i) { setTimeout(function () { setFlip(li, false); }, i * 70); }); allOn = false; flipAll.textContent = 'Turn every tag'; }
        }, 7000));
      }
    });
  }

  /* ---------- a name written on every tag ---------- */
  var toInput = $('#to'), toSpans = $$('[data-to]');
  function applyName(name, bump) {
    var n = name.replace(/^\s+|\s+$/g, '') || 'ti';
    toSpans.forEach(function (sp) {
      sp.textContent = n;
      if (bump) { sp.classList.remove('bump'); void sp.offsetWidth; sp.classList.add('bump'); }
    });
  }
  if (toInput) {
    try { var saved = window.localStorage.getItem('nb-tag-name'); if (saved) { toInput.value = saved; applyName(saved, false); } } catch (e) { /* storage blocked */ }
    toInput.addEventListener('input', function () {
      applyName(toInput.value, true);
      try { window.localStorage.setItem('nb-tag-name', toInput.value); } catch (e) { /* storage blocked */ }
    });
  }

  /* ---------- failsafe ---------- */
  setTimeout(function () {
    $$('.rv').forEach(function (el) {
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight * 1.5) { el.classList.add('in'); }
    });
  }, 3500);
})();
