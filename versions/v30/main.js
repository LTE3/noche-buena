(function () {
  'use strict';
  window.__nbOk = true;
  var d = document, root = d.documentElement, NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isHome = d.body.classList.contains('page-home');

  function q(s, c) { return (c || d).querySelector(s); }
  function qa(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function flick(e) {
    e.style.setProperty('--fd', rnd(2.4, 4.8).toFixed(2) + 's');
    e.style.setProperty('--fo', '-' + rnd(0, 4).toFixed(2) + 's');
  }

  /* ---------- lantern builder ---------- */
  var PAL = ['amber', 'rose', 'amber', 'ember', 'cream', 'amber', 'rose'];
  var SC = [1, 0.82, 1.12, 0.92, 1.04, 0.86, 1.08];

  function lantern(i, flag, base) {
    var isFlag = !!flag;
    var e = el(isFlag ? 'button' : 'div', 'lantern pal-' + (isFlag ? 'cream' : PAL[i % PAL.length]));
    if (isFlag) {
      e.type = 'button';
      e.setAttribute('aria-label', flag.name);
      e.setAttribute('data-name', flag.name);
    } else {
      e.style.setProperty('--sc', SC[i % SC.length]);
    }
    e.innerHTML = '<span class="glow" aria-hidden="true"><i></i></span><span class="bag"><span class="win' + (isFlag ? '' : ' plain') + '">' +
      (isFlag ? '<img src="' + base + flag.code + '.' + flag.ext + '" alt="' + esc(flag.name) + '" width="60" height="40" decoding="async">' : '') +
      '</span><span class="dim"></span></span>';
    flick(e);
    return e;
  }

  function sway(e) {
    e.classList.remove('sway');
    void e.offsetWidth;
    e.classList.add('sway');
  }

  qa('[data-ledge]').forEach(function (row) {
    var kind = row.getAttribute('data-kind') || 'mix';
    if (kind === 'flags') {
      var flags = NB.flags || [];
      var from = +row.getAttribute('data-from') || 0;
      var to = +row.getAttribute('data-to') || flags.length;
      var base = row.getAttribute('data-base') || '';
      var caption = q('[data-flagname]');
      flags.slice(from, to).forEach(function (f, i) {
        var l = lantern(i, f, base);
        l.addEventListener('click', function () {
          sway(l);
          if (caption) caption.textContent = f.name;
        });
        row.appendChild(l);
      });
      return;
    }
    var n = row.hasAttribute('data-fill') ? Math.min(40, Math.ceil(window.innerWidth / 42)) : (+row.getAttribute('data-n') || 1);
    for (var i = 0; i < n; i++) {
      var l2 = lantern(i + (+row.getAttribute('data-seed') || 0));
      (function (x) { x.addEventListener('click', function () { sway(x); }); })(l2);
      row.appendChild(l2);
    }
  });

  qa('[data-arches]').forEach(function (box) {
    var n = Math.min(24, Math.ceil(window.innerWidth / 96));
    for (var i = 0; i < n; i++) { var a = el('span', 'arch'); flick(a); box.appendChild(a); }
  });

  /* ---------- hours ---------- */
  var hg = q('[data-hours]');
  if (hg) {
    (NB.hours || []).forEach(function (h) {
      var c = el('div', 'hday pal-' + (['amber', 'ember', 'rose', 'amber'][hg.children.length % 4]),
        '<span class="glow" aria-hidden="true"><i></i></span><span class="paper"><span class="dim"></span><span class="hd-day">' + esc(h.day) + '</span><span class="hd-time">' + esc(h.time) + '</span></span>');
      flick(c);
      hg.appendChild(c);
    });
  }
  var cl = q('[data-closed]');
  if (cl) { if (NB.closedLine) cl.textContent = NB.closedLine; else cl.hidden = true; }

  qa('.rcard').forEach(flick);

  /* ---------- lantern wave (lights along the ledges as they scroll in) ---------- */
  function light(group) {
    var items = qa('.lantern,.hday,.rcard', group);
    if (!items.length && group.matches('.lantern,.hday,.rcard')) items = [group];
    if (group.hasAttribute('data-rev')) items.reverse();
    var base = +group.getAttribute('data-delay') || 0;
    var step = +group.getAttribute('data-step') || 85;
    items.forEach(function (it, i) {
      it.style.setProperty('--ld', (reduce ? 0 : Math.round(base + i * step + rnd(0, 40))) + 'ms');
      it.classList.add('lit');
    });
  }
  var groups = qa('[data-ledge],[data-wave]');
  if (reduce || !('IntersectionObserver' in window)) {
    groups.forEach(light);
  } else {
    var wio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { light(en.target); wio.unobserve(en.target); }
      });
    }, { threshold: 0.2 });
    groups.forEach(function (g) { wio.observe(g); });
  }

  /* ---------- reveals ---------- */
  var rvs = qa('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rvs.forEach(function (r) { r.classList.add('in'); });
  } else {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (r) { rio.observe(r); });
  }

  /* ---------- sky deepens with scroll ---------- */
  if (isHome) {
    var ticking = false;
    var setSky = function () {
      ticking = false;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, (window.pageYOffset || root.scrollTop || 0) / max));
      root.style.setProperty('--p', p.toFixed(3));
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(setSky); }
    }, { passive: true });
    window.addEventListener('resize', setSky);
    setSky();
  }

  /* ---------- opening status + countdown ---------- */
  var openAt = new Date(NB.openingDate).getTime();
  var closeAt = new Date(NB.closingDate).getTime();
  var fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { fmt = null; }
  var cd = q('[data-cd]');
  var statusEls = qa('[data-status]');
  var nums = { d: q('[data-cd-d]'), h: q('[data-cd-h]'), m: q('[data-cd-m]'), s: q('[data-cd-s]') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function setText(node, t) { if (node && node.textContent !== t) node.textContent = t; }
  function tick() {
    var now = Date.now(), msg;
    if (isNaN(openAt) || now < openAt) {
      var diff = Math.max(0, openAt - now);
      setText(nums.d, pad(Math.floor(diff / 86400000)));
      setText(nums.h, pad(Math.floor(diff / 3600000) % 24));
      setText(nums.m, pad(Math.floor(diff / 60000) % 60));
      setText(nums.s, pad(Math.floor(diff / 1000) % 60));
      if (cd) cd.hidden = false;
      msg = fmt && !isNaN(openAt) ? 'Opening night: ' + fmt.format(new Date(openAt)) : 'Opening night coming soon';
    } else if (isNaN(closeAt) || now < closeAt) {
      if (cd) cd.hidden = true;
      msg = 'Now Open';
    } else {
      if (cd) cd.hidden = true;
      msg = 'See you next Navidad';
    }
    statusEls.forEach(function (s) { setText(s, msg); });
  }
  tick();
  var timer = window.setInterval(function () { if (!d.hidden) tick(); }, 1000);
  d.addEventListener('visibilitychange', function () { if (!d.hidden) tick(); });
  var cdBox = q('.cd-label');
  if (cdBox && !isNaN(openAt) && Date.now() >= openAt) cdBox.hidden = true;

  /* ---------- nav ---------- */
  var top = q('.top'), burger = q('.burger');
  if (top && burger) {
    var setOpen = function (o) {
      top.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setOpen(!top.classList.contains('open')); });
    qa('.menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    d.addEventListener('click', function (e) { if (top.classList.contains('open') && !top.contains(e.target)) setOpen(false); });
  }

  /* ---------- reserve buttons ---------- */
  qa('[data-act]').forEach(function (b) {
    var act = b.getAttribute('data-act');
    if ((act === 'table' || act === 'package') && NB.reserveUrl) {
      b.href = NB.reserveUrl; b.target = '_blank'; b.rel = 'noopener'; return;
    }
    if (act === 'large' && NB.email) {
      b.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: large party or private event'); return;
    }
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var box = b.closest('[data-soonbox]');
      var s = box && q('.soon', box);
      if (s) s.hidden = false;
    });
  });

  /* ---------- location ---------- */
  var lv = q('[data-venue]');
  if (lv) lv.innerHTML = NB.venue ? 'Hosted at <strong>' + esc(NB.venue) + '</strong>, ' + esc(NB.area || 'New York City') : esc(NB.area || 'New York City');
  var la = q('[data-address]');
  if (la) la.textContent = NB.address || 'Address coming soon';
  var ap = q('[data-apple]'), gp = q('[data-google]');
  if (NB.mapsQuery) {
    var enc = encodeURIComponent(NB.mapsQuery);
    if (ap) ap.href = 'https://maps.apple.com/?q=' + enc;
    if (gp) gp.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
  } else {
    if (ap) ap.hidden = true;
    if (gp) gp.hidden = true;
    var mb = q('[data-mapbtns]'); if (mb) mb.hidden = true;
  }
  var ig = q('[data-ig]');
  if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); } else { ig.hidden = true; } }
  void timer;
})();
