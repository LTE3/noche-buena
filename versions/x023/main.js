/* Noche Buena x023 */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var assets = document.body.getAttribute('data-assets') || '../../assets';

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

  /* steam: puffs, words, lids */
  var WORDS = ['Feliz Navidad', 'Salsa', 'Parranda', 'Familia', 'Brindis', 'Fiesta', 'Sabor', 'Alegría', 'Coquito', 'Música'];
  var wi = 0;
  var PUFF = [[18, 8, -14, 0, 58], [34, 36, 10, 1.1, 50], [50, 20, -6, 2.2, 64], [64, 44, 14, 3.1, 52], [78, 12, -10, 4, 60], [42, 52, 6, 0.6, 46], [58, 6, 12, 2.7, 54]];
  $$('.puffs').forEach(function (p) {
    PUFF.forEach(function (c) {
      var i = document.createElement('i');
      i.style.setProperty('--x', c[0] + '%');
      i.style.setProperty('--dx', c[2] + 'px');
      i.style.setProperty('--dl', '-' + c[3] + 's');
      i.style.setProperty('--sz', c[4] + 'px');
      p.appendChild(i);
    });
  });
  function spawnWord(pot) {
    var host = pot.querySelector('.puffs');
    if (!host || reduce) { return; }
    if (host.querySelectorAll('.sw').length > 2) { return; }
    var s = document.createElement('span');
    s.className = 'sw';
    s.textContent = WORDS[wi % WORDS.length];
    wi += 1;
    s.style.setProperty('--x', (30 + Math.round(Math.random() * 40)) + '%');
    s.setAttribute('aria-hidden', 'true');
    host.appendChild(s);
    setTimeout(function () { if (s.parentNode) { s.parentNode.removeChild(s); } }, 3800);
  }
  function burst(pot) {
    spawnWord(pot);
    setTimeout(function () { spawnWord(pot); }, 420);
    setTimeout(function () { spawnWord(pot); }, 860);
  }
  function setLid(pot, on) {
    pot.classList.toggle('lifted', on);
    $$('[data-lid]', pot).forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  var pots = $$('[data-pot]');
  pots.forEach(function (pot) {
    $$('[data-lid]', pot).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = !pot.classList.contains('lifted');
        setLid(pot, on);
        if (on) { burst(pot); }
      });
    });
  });
  var secs = $$('.psec');
  if (hasIO) {
    var ioVis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('vis', e.isIntersecting); });
    }, { threshold: 0 });
    pots.forEach(function (p) { ioVis.observe(p); });
    var ioLift = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var el = e.target;
        ioLift.unobserve(el);
        var d = parseInt(el.getAttribute('data-delay') || '0', 10) || 0;
        setTimeout(function () { setLid(el, true); }, reduce ? 0 : d);
      });
    }, { threshold: 0.25 });
    pots.forEach(function (p) { if (!p.hasAttribute('data-nolift')) { ioLift.observe(p); } });
    var ioSec = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('open'); ioSec.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    secs.forEach(function (s) { ioSec.observe(s); });
  } else {
    pots.forEach(function (p) { p.classList.add('vis'); if (!p.hasAttribute('data-nolift')) { setLid(p, true); } });
    secs.forEach(function (s) { s.classList.add('open'); });
  }
  /* a word drifts out of every talking pot now and then */
  setInterval(function () {
    if (document.hidden) { return; }
    pots.forEach(function (p) {
      if (p.hasAttribute('data-talk') && p.classList.contains('vis') && (p.classList.contains('lifted') || p.classList.contains('hot'))) { spawnWord(p); }
    });
  }, 4200);

  /* splash: tap enter, lid lifts, then go */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
      e.preventDefault();
      var pot = $('[data-pot]');
      if (pot) { setLid(pot, true); burst(pot); }
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 700);
    });
  }
})();
