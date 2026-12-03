/* Noche Buena x024: gold cloches */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = (document.body && document.body.getAttribute('data-assets')) || '../../assets';

  /* flags */
  $$('[data-flags]').forEach(function (ul) {
    (NB.flags || []).forEach(function (f, i) {
      var li = document.createElement('li');
      li.style.setProperty('--i', i);
      var img = document.createElement('img');
      img.src = assets + '/flags/' + f.code + '.' + f.ext;
      img.alt = f.name;
      img.title = f.name;
      img.width = 72;
      img.height = 48;
      li.appendChild(img);
      ul.appendChild(li);
    });
  });

  /* countdown + state */
  var cd = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cd[k] = $$('[data-cd="' + k + '"]'); });
  var whenEls = $$('[data-when]');
  var statusEls = $$('[data-status]');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setAll(list, txt) { list.forEach(function (el) { el.textContent = txt; }); }
  function openText() {
    var d = new Date(NB.openingDate);
    if (isNaN(d.getTime())) { return 'Opening night coming soon'; }
    try {
      return d.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { return d.toDateString(); }
  }
  $$('[data-open-date]').forEach(function (el) { el.textContent = openText(); });
  function tick() {
    if (document.hidden) { return; }
    var now = Date.now();
    var o = Date.parse(NB.openingDate);
    var c = Date.parse(NB.closingDate);
    var st = (isNaN(o) || now < o) ? 'before' : ((isNaN(c) || now < c) ? 'open' : 'closed');
    var diff = isNaN(o) ? 0 : Math.max(0, Math.floor((o - now) / 1000));
    setAll(cd.d, pad(Math.floor(diff / 86400)));
    setAll(cd.h, pad(Math.floor(diff % 86400 / 3600)));
    setAll(cd.m, pad(Math.floor(diff % 3600 / 60)));
    setAll(cd.s, pad(diff % 60));
    whenEls.forEach(function (el) { el.hidden = el.getAttribute('data-when').split(' ').indexOf(st) < 0; });
    setAll(statusEls, st === 'open' ? 'Now Open' : 'See you next Navidad');
  }
  tick();
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 1000);

  /* hours + location */
  $$('[data-hours]').forEach(function (ul) {
    (NB.hours || []).forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.className = 'hd'; a.textContent = h.day;
      var l = document.createElement('i'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var b = document.createElement('span'); b.className = 'ht'; b.textContent = h.time;
      li.appendChild(a); li.appendChild(l); li.appendChild(b);
      ul.appendChild(li);
    });
  });
  setAll($$('[data-closed]'), NB.closedLine || '');
  setAll($$('[data-venue]'), NB.venue || '');
  setAll($$('[data-address]'), NB.address || '');
  setAll($$('[data-area]'), NB.area || '');
  var q = NB.mapsQuery;
  $$('[data-maps]').forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    var apple = a.getAttribute('data-maps') === 'apple';
    a.href = apple ? 'https://maps.apple.com/?q=' + encodeURIComponent(q) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-maps-wrap]').forEach(function (w) { w.hidden = !q; });
  $$('[data-ig]').forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
    a.target = '_blank'; a.rel = 'noopener'; a.hidden = false;
  });

  /* reserve wiring */
  var url = NB.reserveUrl;
  $$('[data-reserve]').forEach(function (a) { a.setAttribute('href', url || '#reserve'); });
  function soonNote(a) {
    var card = a.closest ? a.closest('[data-card]') : null;
    return card ? card.querySelector('[data-soon]') : null;
  }
  $$('[data-book]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    a.addEventListener('click', function (e) {
      var n = soonNote(a);
      if (n) { e.preventDefault(); n.hidden = false; }
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry')); return; }
    a.addEventListener('click', function (e) {
      var n = soonNote(a);
      if (n) { e.preventDefault(); n.hidden = false; }
    });
  });

  /* nav */
  var tg = $('[data-nav-toggle]');
  var panel = $('[data-nav-panel]');
  function setNav(o) {
    if (!tg || !panel) { return; }
    tg.setAttribute('aria-expanded', o ? 'true' : 'false');
    panel.classList.toggle('open', o);
    root.classList.toggle('nav-open', o);
  }
  if (tg && panel) {
    tg.addEventListener('click', function () { setNav(tg.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setNav(false); } });
  }

  /* scroll reveals */
  var hasIO = 'IntersectionObserver' in window;
  var rv = $$('.rv');
  if (hasIO) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* cloches: tap the dome to lift it, tap the plate to lower it again */
  function setLift(cl, on) {
    cl.classList.toggle('lifted', on);
    $$('[data-dome]', cl).forEach(function (d) {
      d.tabIndex = on ? -1 : 0;
      d.setAttribute('aria-hidden', on ? 'true' : 'false');
    });
    $$('[data-plate]', cl).forEach(function (p) { p.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  var cls = $$('[data-cl]');
  cls.forEach(function (cl) {
    setLift(cl, false);
    $$('[data-dome]', cl).forEach(function (d) {
      d.addEventListener('click', function () { setLift(cl, true); });
    });
    $$('[data-plate]', cl).forEach(function (p) {
      p.addEventListener('click', function () { setLift(cl, !cl.classList.contains('lifted')); });
    });
  });
  if (hasIO) {
    var ioCl = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var el = e.target;
        ioCl.unobserve(el);
        var d = parseInt(el.getAttribute('data-delay') || '300', 10);
        if (isNaN(d)) { d = 300; }
        setTimeout(function () { setLift(el, true); }, reduce ? 0 : d);
      });
    }, { threshold: 0.2 });
    cls.forEach(function (cl) { ioCl.observe(cl); });
  } else {
    cls.forEach(function (cl) { setLift(cl, true); });
  }

  /* splash: tap enter, the dome lifts, then go */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
      e.preventDefault();
      var cl = $('[data-cl]');
      if (cl) { setLift(cl, true); }
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 700);
    });
  }
})();
