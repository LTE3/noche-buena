/* Vinilo: record spin, tonearm, tracklist, countdown, facts. Vanilla JS, no deps. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var doc = document, root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  window.__nbok = true;

  /* ---------- Countdown / status ---------- */
  function initCountdown() {
    var cells = $$('[data-cd]'), dates = $$('[data-opening]'), states = $$('[data-state]'),
        labels = $$('[data-cd-label]'), chips = $$('[data-chip]');
    if (!cells.length && !dates.length && !states.length && !chips.length) return;
    var open = Date.parse(NB.openingDate), close = Date.parse(NB.closingDate);
    var dateText = '';
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      if (!isNaN(open)) dateText = f.format(new Date(open)) + ' ET';
    } catch (e) { dateText = ''; }
    var chipDefault = chips.length ? chips[0].textContent : '';

    function tick() {
      var now = Date.now();
      var phase = (isNaN(open) || now < open) ? 'before' : (isNaN(close) || now < close ? 'open' : 'after');
      var diff = Math.max(0, open - now);
      var d = Math.floor(diff / 864e5), h = Math.floor(diff % 864e5 / 36e5), m = Math.floor(diff % 36e5 / 6e4), s = Math.floor(diff % 6e4 / 1e3);
      cells.forEach(function (w) {
        w.hidden = phase !== 'before';
        var a = $('[data-cd-d]', w), b = $('[data-cd-h]', w), c = $('[data-cd-m]', w), e = $('[data-cd-s]', w);
        if (a) a.textContent = pad(d);
        if (b) b.textContent = pad(h);
        if (c) c.textContent = pad(m);
        if (e) e.textContent = pad(s);
      });
      labels.forEach(function (l) { l.hidden = phase !== 'before'; });
      dates.forEach(function (el) { el.hidden = phase !== 'before' || !dateText; el.textContent = dateText; });
      states.forEach(function (el) {
        el.hidden = phase === 'before';
        el.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad';
      });
      chips.forEach(function (el) {
        if (phase === 'before') el.textContent = dateText ? 'Opening night ' + dateText : chipDefault;
        else el.textContent = phase === 'open' ? 'Now Open' : 'See you next Navidad';
      });
    }
    tick();
    var timer = setInterval(tick, 1000);
    doc.addEventListener('visibilitychange', function () {
      clearInterval(timer);
      if (!doc.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- Facts from NB ---------- */
  function initFacts() {
    $$('[data-nb]').forEach(function (el) {
      var v = NB[el.getAttribute('data-nb')];
      if (v) el.textContent = v;
    });
    var ul = $('[data-hours]');
    if (ul && NB.hours && NB.hours.length) {
      ul.innerHTML = '';
      NB.hours.forEach(function (r) {
        var li = doc.createElement('li');
        var d = doc.createElement('span'); d.className = 'd'; d.textContent = r.day;
        var dots = doc.createElement('i'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
        var t = doc.createElement('span'); t.className = 't'; t.textContent = r.time;
        li.appendChild(d); li.appendChild(dots); li.appendChild(t);
        ul.appendChild(li);
      });
      var rng = $('[data-hours-range]');
      if (rng) rng.textContent = NB.hours[0].day + ' to ' + NB.hours[NB.hours.length - 1].day;
    }
    var cl = $('[data-closed]');
    if (cl) { if (NB.closedLine) cl.textContent = NB.closedLine; else cl.hidden = true; }

    var apple = $('[data-apple]'), google = $('[data-google]');
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      if (apple) { apple.href = 'https://maps.apple.com/?q=' + q; apple.hidden = false; }
      if (google) { google.href = 'https://www.google.com/maps/search/?api=1&query=' + q; google.hidden = false; }
    }
    var ig = $('[data-ig]');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram);
      ig.textContent = '@' + NB.instagram;
      ig.hidden = false;
    }
  }

  /* ---------- Reserve buttons ---------- */
  function initReserve() {
    $$('[data-reserve]').forEach(function (el) {
      var kind = el.getAttribute('data-reserve');
      if (el.tagName === 'A') {
        if (NB.reserveUrl) { el.href = NB.reserveUrl; }
        return;
      }
      el.addEventListener('click', function () {
        var soon = $('[data-soon="' + kind + '"]');
        if (kind === 'table' || kind === 'package') {
          if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
        } else if (NB.email) {
          var subj = kind === 'private' ? 'Private party inquiry' : 'Large party inquiry';
          window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena: ' + subj);
          return;
        } else {
          var r = $('#reserve');
          if (r && kind !== 'private' && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
        $$('[data-soon]').forEach(function (n) { n.hidden = true; });
        if (soon) soon.hidden = false;
      });
    });
  }

  /* ---------- Menu ---------- */
  function initMenu() {
    var btn = $('#menuBtn'), menu = $('#menu');
    if (!btn || !menu) return;
    function set(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close the tracklist menu' : 'Open the tracklist menu');
    }
    btn.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    var items = $$('.rv');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Record spin (all discs, speed follows scroll velocity) ---------- */
  var anims = [];
  var rate = 0.05, target = 1, raf = 0, lastY = window.pageYOffset, lastT = 0;

  function applyRate() {
    for (var i = 0; i < anims.length; i++) { try { anims[i].playbackRate = rate; } catch (e) {} }
  }
  function loop() {
    raf = 0;
    target += (1 - target) * 0.04;
    rate += (target - rate) * 0.07;
    if (Math.abs(rate - 1) < 0.01 && Math.abs(target - 1) < 0.01) { rate = 1; target = 1; applyRate(); return; }
    applyRate();
    raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !doc.hidden) raf = requestAnimationFrame(loop); }

  function initSpin() {
    if (reduce || !Element.prototype.animate) return;
    $$('.disc, [data-spin]').forEach(function (d) {
      var dur = d.classList.contains('disc') ? 3800 : 5200;
      var a = d.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: dur, iterations: Infinity, easing: 'linear' });
      a.playbackRate = rate;
      anims.push(a);
    });
    kick();
    window.addEventListener('scroll', function () {
      var t = performance.now(), y = window.pageYOffset;
      if (lastT) {
        var v = Math.abs(y - lastY) / Math.max(8, t - lastT);
        target = Math.max(target, 1 + Math.min(v * 1.3, 2.4));
        kick();
      }
      lastY = y; lastT = t;
    }, { passive: true });
    doc.addEventListener('visibilitychange', function () {
      anims.forEach(function (a) { try { if (doc.hidden) a.pause(); else a.play(); } catch (e) {} });
      if (!doc.hidden) kick();
    });
  }

  /* ---------- Tonearm, tracklist, mini player (home only) ---------- */
  function initDeck() {
    var hero = $('#heroDeck');
    if (!hero) return;
    var steps = [
      { id: 'hero',     arm: 17, no: '',   name: 'Lead-in groove' },
      { id: 'about',    arm: 20, no: 'A1', name: 'La Casa' },
      { id: 'barra',    arm: 25, no: 'A2', name: 'La Barra' },
      { id: 'reserve',  arm: 30, no: 'B1', name: 'Las Reservas' },
      { id: 'hours',    arm: 35, no: 'B2', name: 'Las Horas' },
      { id: 'location', arm: 39, no: 'B3', name: 'La Dirección' },
      { id: 'foot',     arm: 0,  no: '',   name: 'Run-out groove' }
    ];
    var els = steps.map(function (s) { return doc.getElementById(s.id); });
    var rows = $$('.trk');
    var mini = $('[data-mini]'), miniDeck = $('[data-mini-deck]'), miniTitle = $('[data-mini-title]');

    if (miniDeck) {
      var c = hero.cloneNode(true);
      c.removeAttribute('id');
      c.setAttribute('aria-hidden', 'true');
      c.removeAttribute('role');
      c.removeAttribute('aria-label');
      miniDeck.appendChild(c);
    }

    var cur = -1, lock = 0, lockTimer = 0;

    function show(i) {
      if (i === cur) return;
      cur = i;
      root.style.setProperty('--arm', String(steps[i].arm));
      rows.forEach(function (r) {
        var on = Number(r.getAttribute('data-step')) === i;
        r.classList.toggle('is-now', on);
        if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
      });
      if (miniTitle) miniTitle.textContent = steps[i].no ? steps[i].no + ' · ' + steps[i].name : steps[i].name;
    }
    function which() {
      var h = doc.documentElement.scrollHeight;
      if (window.pageYOffset + window.innerHeight >= h - 6) return steps.length - 1;
      var line = window.innerHeight * 0.42, idx = 0;
      for (var i = 0; i < els.length; i++) {
        if (els[i] && els[i].getBoundingClientRect().top <= line) idx = i;
      }
      return idx;
    }
    var ticking = false;
    function update() {
      ticking = false;
      if (performance.now() < lock) return;
      show(which());
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);

    /* Tap a track: needle moves first, then the page follows (native anchor scroll). */
    $$('[data-step]').forEach(function (a) {
      a.addEventListener('click', function () {
        var i = Number(a.getAttribute('data-step'));
        if (isNaN(i) || !steps[i]) return;
        lock = performance.now() + 1100;
        clearTimeout(lockTimer);
        lockTimer = setTimeout(update, 1150);
        cur = -1;
        show(i);
      });
    });

    /* Mini player appears once the big record scrolls away. */
    if (mini && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { mini.classList.toggle('on', !e.isIntersecting); });
      }, { threshold: 0.02 }).observe(hero);
    }

    /* Entrance: the needle drops. */
    var start = which();
    function drop() { root.classList.add('landed'); show(start); }
    if (reduce) { drop(); } else { setTimeout(drop, 380); }
  }

  initCountdown();
  initFacts();
  initReserve();
  initMenu();
  initReveals();
  initDeck();
  initSpin();
})();
