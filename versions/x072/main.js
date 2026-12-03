(function () {
  'use strict';
  var D = document, NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EO = 'cubic-bezier(.23,1,.32,1)';
  function q(s, r) { return (r || D).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function nyFmt(d, o) { try { return d.toLocaleString('en-US', Object.assign({ timeZone: 'America/New_York' }, o)); } catch (e) { return ''; } }
  function plain(e) { return e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey; }

  /* ---------- countdown ---------- */
  (function () {
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var wrap = q('[data-cdwrap]'), status = q('[data-status]');
    var el = { d: q('[data-cd="d"]'), h: q('[data-cd="h"]'), m: q('[data-cd="m"]'), s: q('[data-cd="s"]') };
    if (!status && !wrap) return;
    var timer = null;
    function tick() {
      var now = Date.now();
      if (isNaN(open.getTime())) { if (wrap) wrap.hidden = true; return; }
      if (now < open.getTime()) {
        var t = Math.floor((open.getTime() - now) / 1000);
        if (el.d) el.d.textContent = Math.floor(t / 86400);
        if (el.h) el.h.textContent = pad(Math.floor(t % 86400 / 3600));
        if (el.m) el.m.textContent = pad(Math.floor(t % 3600 / 60));
        if (el.s) el.s.textContent = pad(t % 60);
        if (wrap) wrap.hidden = false;
        if (status) status.textContent = 'Opening night: ' + nyFmt(open, { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + nyFmt(open, { hour: 'numeric', minute: '2-digit' });
      } else if (!isNaN(close.getTime()) && now < close.getTime()) {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'Now Open';
      } else {
        if (wrap) wrap.hidden = true;
        if (status) status.textContent = 'See you next Navidad';
      }
    }
    function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    D.addEventListener('visibilitychange', function () { D.hidden ? stop() : start(); });
    start();
  })();

  /* ---------- hours ---------- */
  (function () {
    var box = q('[data-hours]');
    if (box && NB.hours && NB.hours.length) {
      var today = nyFmt(new Date(), { weekday: 'long' });
      box.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = D.createElement('li');
        if (h.day === today) li.className = 'today';
        li.innerHTML = '<span class="day"></span><span class="time"></span>';
        li.firstChild.textContent = h.day;
        li.lastChild.textContent = h.time;
        box.appendChild(li);
      });
    }
    var c = q('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;
  })();

  /* ---------- reserve (stamp, then go), inquire, location ---------- */
  qa('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute('href', NB.reserveUrl); a.removeAttribute('target');
      var card = a.closest('.tk');
      if (card && !reduce) {
        a.addEventListener('click', function (e) {
          if (plain(e) || card.classList.contains('go')) return;
          e.preventDefault();
          card.classList.add('go');
          setTimeout(function () { window.location.href = NB.reserveUrl; }, 300);
        });
      }
    } else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.tk'), s = card && q('.soon', card);
        if (s) { e.preventDefault(); s.hidden = false; }
      });
    }
  });
  qa('[data-inquire]').forEach(function (a) {
    if (NB.email) { a.setAttribute('href', 'mailto:' + NB.email); }
    else {
      a.addEventListener('click', function (e) {
        var card = a.closest('.tk, .memo'), s = card && q('.soon', card);
        e.preventDefault();
        if (s) s.hidden = false;
      });
    }
  });
  (function () {
    var v = q('[data-venue]'), ad = q('[data-address]'), ar = q('[data-area]');
    if (v && NB.venue) v.textContent = NB.venue;
    if (ad && NB.address) ad.textContent = NB.address;
    if (ar && NB.area) ar.textContent = NB.area;
    var m = q('[data-maps]');
    if (m) {
      if (NB.mapsQuery) {
        var enc = encodeURIComponent(NB.mapsQuery);
        var a = q('[data-map="apple"]', m), g = q('[data-map="google"]', m);
        if (a) a.href = 'https://maps.apple.com/?q=' + enc;
        if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
        m.hidden = false;
      } else m.hidden = true;
    }
    var ig = q('[data-ig]');
    if (ig) { if (NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; } else ig.hidden = true; }
    var pk = q('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = D.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
  })();

  /* ---------- nav ---------- */
  (function () {
    var bar = q('[data-bar]'), btn = q('[data-nav-btn]');
    if (!bar || !btn) return;
    function set(o) { bar.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    qa('[data-nav-panel] a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  })();

  /* ---------- reveal ---------- */
  (function () {
    var els = qa('[data-r]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- splash: stamp the Enter button, then go ---------- */
  (function () {
    var b = q('[data-enter]');
    if (!b) return;
    b.addEventListener('click', function (e) {
      if (plain(e) || reduce) return;
      e.preventDefault();
      b.classList.add('press');
      setTimeout(function () { window.location.href = b.getAttribute('href'); }, 230);
    });
  })();

  /* ---------- flags: tap a stamp to thump it again ---------- */
  (function () {
    var out = q('[data-fname]');
    qa('.pst').forEach(function (b) {
      b.addEventListener('click', function () {
        var img = q('img', b);
        if (out && img) out.textContent = img.alt + ', stamped.';
        if (reduce) return;
        b.style.animation = 'none'; void b.offsetWidth;
        b.style.animation = 'thump .5s ' + EO + ' both';
      });
    });
  })();

  /* ---------- SIGNATURE: the stamp station ---------- */
  (function () {
    var st = q('[data-station]');
    if (!st) return;
    var paper = q('[data-paper]', st), marks = q('[data-marks]', st), padEl = q('[data-pad]', st), tool = q('[data-tool]', st);
    var picks = qa('[data-face]', st), clr = q('[data-clear]', st);
    if (!paper || !marks || !padEl || !tool || !picks.length) return;
    var FACES = [
      { cls: 'k0', html: '<b>Abierto</b><i>Thu &ndash; Sun</i>' },
      { cls: 'k1', html: '<b>Feliz</b><b>Navidad</b>' },
      { cls: 'k2', html: '<b>Reservado</b>' },
      { cls: 'k3', html: '<b>Parranda</b><i>Noche Buena</i>' }
    ];
    var TW = 38, TH = 112, cur = '', busy = false, shown = false;
    function T(x, y, s) { return 'translate(' + (x - TW).toFixed(1) + 'px,' + (y - TH).toFixed(1) + 'px) scale(' + (s || 1) + ')'; }
    function geo() {
      var W = st.clientWidth;
      return { W: W, px: padEl.offsetLeft + padEl.offsetWidth / 2, py: padEl.offsetTop + 34, rx: W - 44, ry: padEl.offsetTop + 54, pt: paper.offsetTop, ph: paper.offsetHeight };
    }
    function rest() { var g = geo(); cur = T(g.rx, g.ry, 1); tool.style.transform = cur; }
    function mv(x, y, d, s) {
      return new Promise(function (res) {
        var to = T(x, y, s);
        if (reduce || !tool.animate) { tool.style.transform = to; cur = to; res(); return; }
        var a = tool.animate([{ transform: cur }, { transform: to }], { duration: d, easing: EO, fill: 'forwards' });
        a.onfinish = function () { tool.style.transform = to; cur = to; a.cancel(); res(); };
      });
    }
    function setBusy(b) {
      busy = b;
      picks.forEach(function (p) { p.setAttribute('aria-disabled', b ? 'true' : 'false'); });
    }
    function addMark(i, x, y) {
      var f = FACES[i] || FACES[0];
      if (marks.children.length >= 6) marks.removeChild(marks.firstChild);
      var m = D.createElement('div');
      m.className = 'mk ' + f.cls;
      m.style.left = x.toFixed(0) + 'px'; m.style.top = y.toFixed(0) + 'px';
      var c = D.createElement('div');
      c.className = 'mkc'; c.innerHTML = f.html;
      c.style.setProperty('--r', ((Math.random() * 16) - 8).toFixed(1) + 'deg');
      m.appendChild(c); marks.appendChild(m);
      if (clr) clr.hidden = false;
      if (!reduce) { paper.classList.remove('jolt'); void paper.offsetWidth; paper.classList.add('jolt'); }
    }
    function stamp(i) {
      if (busy) return;
      setBusy(true);
      var g = geo();
      var tx = 84 + Math.random() * Math.max(10, g.W - 168);
      var ty = g.pt + 76 + Math.random() * Math.max(10, g.ph - 120);
      if (reduce) { addMark(i, tx, ty - g.pt); setBusy(false); return; }
      mv(g.px, g.py - 60, 300, 1)
        .then(function () { return mv(g.px, g.py, 150, 1); })
        .then(function () { padEl.classList.add('dip'); return wait(90); })
        .then(function () { padEl.classList.remove('dip'); return mv(g.px, g.py - 56, 170, 1); })
        .then(function () { return mv(tx, ty - 74, 340, 1); })
        .then(function () { return mv(tx, ty, 120, .97); })
        .then(function () { addMark(i, tx, ty - g.pt); return wait(90); })
        .then(function () { return mv(tx, ty - 64, 200, 1); })
        .then(function () { var g2 = geo(); return mv(g2.rx, g2.ry, 380, 1); })
        .then(function () { setBusy(false); })
        .catch(function () { padEl.classList.remove('dip'); rest(); setBusy(false); });
    }
    picks.forEach(function (p) {
      p.addEventListener('click', function () { stamp(parseInt(p.getAttribute('data-face'), 10) || 0); });
    });
    if (clr) { clr.hidden = true; clr.addEventListener('click', function () { marks.innerHTML = ''; clr.hidden = true; }); }
    rest();
    window.addEventListener('resize', function () { if (!busy) rest(); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (l) {
        if (l[0].isIntersecting && !shown) { shown = true; io.disconnect(); setTimeout(function () { if (!marks.children.length) stamp(0); }, 500); }
      }, { threshold: 0.6 });
      io.observe(st);
    }
  })();

  window.__nbOk = 1;
})();
