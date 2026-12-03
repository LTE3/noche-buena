(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var D = document;
  var root = D.documentElement;
  var page = (D.body && D.body.getAttribute('data-page')) || '';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  var flagBase = page === 'home' ? '../../../assets/flags/' : '../../assets/flags/';
  var VARIANTS = ['v-red', 'v-gold', 'v-cream', 'v-wine'];

  /* ---------- art ---------- */
  var BOW = '<svg class="g-bow" viewBox="0 0 40 22" aria-hidden="true"><path d="M20 20C12 22 2 18 3 9C4 2 13 2 20 15C27 2 36 2 37 9C38 18 28 22 20 20Z"/><circle cx="20" cy="15" r="3.4" fill="rgba(0,0,0,.28)"/></svg>';

  var CLAW = '<div class="claw-in"><div class="cable"></div>' +
    '<svg viewBox="0 0 64 88" width="64" height="88" aria-hidden="true">' +
    '<defs><linearGradient id="cm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#e8ad48"/><stop offset="1" stop-color="#9a6417"/></linearGradient>' +
    '<linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0243b"/><stop offset="1" stop-color="#8f0a20"/></linearGradient></defs>' +
    '<path d="M27 24h10l-1 42-4 7-4-7z" fill="#5a3a10"/>' +
    '<g class="pr pl"><path d="M19 26h8l-1 24q-1 16 8 26l-3 6q-17-10-16-32z" fill="url(#cm)" stroke="#6b4310" stroke-width="1"/></g>' +
    '<g class="pr prr"><path d="M45 26h-8l1 24q1 16-8 26l3 6q17-10 16-32z" fill="url(#cm)" stroke="#6b4310" stroke-width="1"/></g>' +
    '<rect x="12" y="2" width="40" height="24" rx="7" fill="url(#cr)" stroke="#5a0610" stroke-width="1.5"/>' +
    '<rect x="12" y="10" width="40" height="5" fill="url(#cm)"/>' +
    '<circle cx="32" cy="26" r="7" fill="url(#cm)" stroke="#6b4310"/><circle cx="32" cy="26" r="2.4" fill="#3a2208"/>' +
    '<path d="M17 6h14" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/></svg></div>';

  function giftInner(f, i) {
    var h = '<span class="g-box"></span><span class="g-lid"></span><span class="g-rib"></span>';
    if (f) {
      h += '<span class="g-flag"><img src="' + flagBase + f.code + '.' + f.ext + '" alt="' + f.name + '" width="60" height="40" decoding="async"></span>';
    }
    return h + BOW;
  }

  /* ---------- shared bits ---------- */
  function initCountdown() {
    var box = $('[data-countdown]');
    if (!box) return;
    var grid = $('[data-cd-grid]', box), msg = $('[data-cd-msg]', box), label = $('[data-cd-label]', box);
    var els = { d: $('[data-cd="d"]', box), h: $('[data-cd="h"]', box), m: $('[data-cd="m"]', box), s: $('[data-cd="s"]', box) };
    var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
    var fmt = '';
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(open) + ' ET';
    } catch (e) {}
    function tick() {
      var now = Date.now(), o = open.getTime(), c = close.getTime();
      if (isNaN(o)) {
        if (grid) grid.hidden = true;
        if (msg) msg.textContent = 'Opening night coming soon';
        return;
      }
      if (now < o) {
        var s = Math.floor((o - now) / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        if (els.d) els.d.textContent = pad(d);
        if (els.h) els.h.textContent = pad(h);
        if (els.m) els.m.textContent = pad(m);
        if (els.s) els.s.textContent = pad(s);
        if (grid) grid.hidden = false;
        if (label) label.hidden = false;
        if (msg) msg.textContent = fmt;
      } else if (!isNaN(c) && now < c) {
        if (grid) grid.hidden = true;
        if (label) label.hidden = true;
        if (msg) msg.textContent = 'Now Open';
      } else {
        if (grid) grid.hidden = true;
        if (label) label.hidden = true;
        if (msg) msg.textContent = 'See you next Navidad';
      }
    }
    tick();
    setInterval(function () { if (!D.hidden) tick(); }, 1000);
  }

  function showNote(a, t) {
    var p = a.parentNode;
    var n = p ? p.querySelector('[data-note]') : null;
    if (n) { n.textContent = t; n.hidden = false; }
  }

  function initReserve() {
    var url = NB.reserveUrl;
    $$('[data-reserve]').forEach(function (a) {
      if (url) {
        a.setAttribute('href', url);
        a.removeAttribute('target');
      } else {
        a.setAttribute('href', '#reserve');
        if (a.hasAttribute('data-card')) {
          a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Reservations open soon.'); });
        }
      }
    });
    $$('[data-inquire]').forEach(function (a) {
      if (NB.email) {
        a.setAttribute('href', 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'));
      } else {
        a.addEventListener('click', function (e) { e.preventDefault(); showNote(a, 'Email details coming soon. Check back shortly.'); });
      }
    });
  }

  function initNav() {
    var b = $('[data-burger]'), m = $('#menu');
    if (!b || !m) return;
    function set(o) {
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
      m.hidden = !o;
    }
    set(false);
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) set(false); });
  }

  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { root.classList.add('show-all'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function renderFacts() {
    var b = $('[data-hours]');
    if (b && NB.hours && NB.hours.length) {
      b.innerHTML = '';
      NB.hours.forEach(function (h) {
        var r = D.createElement('div'); r.className = 'row';
        var d = D.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = D.createElement('span'); t.className = 't'; t.textContent = h.time;
        r.appendChild(d); r.appendChild(t); b.appendChild(r);
      });
    }
    var c = $('[data-closed]');
    if (c && NB.closedLine) c.textContent = NB.closedLine;

    var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-apple]'), gg = $('[data-google]');
      if (ap) ap.setAttribute('href', 'https://maps.apple.com/?q=' + q);
      if (gg) gg.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + q);
      maps.hidden = false;
    }
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    if (igw && ig && NB.instagram) {
      ig.setAttribute('href', 'https://www.instagram.com/' + NB.instagram);
      igw.hidden = false;
    }
    var pk = $('[data-package]');
    if (pk && NB.packageIncludes && NB.packageIncludes.length) {
      pk.innerHTML = '';
      NB.packageIncludes.forEach(function (t) { var li = D.createElement('li'); li.textContent = t; pk.appendChild(li); });
    }
  }

  /* ---------- splash ---------- */
  function initSplash() {
    var flags = NB.flags || [];
    var claw = $('[data-claw]');
    if (claw) claw.innerHTML = CLAW;
    var carry = $('[data-carry]'), st = $('[data-static]');
    function mk(i, col) {
      var s = D.createElement('span');
      s.className = 'gift ' + VARIANTS[i % 4];
      s.style.setProperty('--c', col);
      s.innerHTML = giftInner(flags[i], i);
      return s;
    }
    if (carry && flags.length > 2) carry.appendChild(mk(0, 0));
    if (st && flags.length > 2) { st.appendChild(mk(1, 1)); st.appendChild(mk(2, 2)); }

    var go = $('[data-enter]');
    if (go) {
      go.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0 || reduce) return;
        e.preventDefault();
        D.body.classList.add('leaving');
        var h = go.getAttribute('href');
        setTimeout(function () { window.location.href = h; }, 480);
      });
    }
  }

  /* ---------- home: the claw machine ---------- */
  var MSG = [
    'Feliz Navidad, {n}! Raise a glass with us.',
    '{n} is on the guest list. Bring your people.',
    'A gift from {n}: save one dance for salsa night.',
    'Christmas, the way la familia does it. {n} says hola.',
    '{n} says the parranda starts when you walk in.',
    'Feliz Navidad, with the volume up. Cheers, {n}!'
  ];

  function initClaw() {
    var glass = $('[data-glass]'), pit = $('[data-pit]'), claw = $('[data-claw]'), chute = $('[data-chute]');
    var ledEl = $('[data-led]'), prize = $('[data-prize]'), grabBtn = $('[data-grab]');
    if (!glass || !pit || !claw || !chute) return;
    claw.innerHTML = CLAW;
    var flags = NB.flags || [];
    var gifts = [];
    var busy = false, last = -1;
    var TIP = 82;
    var k = reduce ? 0.12 : 1;

    function led(t) { if (ledEl) ledEl.textContent = t; }
    function move(x, y) { claw.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }

    flags.forEach(function (f, i) {
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'gift ' + VARIANTS[i % 4];
      b.style.setProperty('--c', i % 3);
      b.style.setProperty('--r2', Math.floor(i / 3));
      b.setAttribute('aria-label', 'Grab the ' + f.name + ' gift');
      b.innerHTML = giftInner(f, i);
      b.addEventListener('click', function () { grab(i); });
      pit.appendChild(b);
      gifts.push(b);
    });

    var pFlag = $('[data-prize-flag]'), pName = $('[data-prize-name]'), pMsg = $('[data-prize-msg]');
    function showPrize(i) {
      var f = flags[i];
      if (!prize || !f) return;
      if (pFlag) { pFlag.src = flagBase + f.code + '.' + f.ext; pFlag.alt = f.name; }
      if (pName) pName.textContent = f.name;
      if (pMsg) pMsg.textContent = MSG[i % MSG.length].replace('{n}', f.name);
      prize.hidden = false;
      led('WON: ' + f.name.toUpperCase());
      var rb = $('[data-prize-reserve]', prize);
      if (rb) { try { rb.focus({ preventScroll: true }); } catch (e) {} }
    }
    function hidePrize() {
      if (prize) prize.hidden = true;
      led('TAP A GIFT TO GRAB IT');
    }

    function grab(i) {
      if (busy || !gifts[i]) return;
      busy = true;
      if (prize) prize.hidden = true;
      var g = gifts[i], f = flags[i];
      var gr = glass.getBoundingClientRect(), r = g.getBoundingClientRect(), cr = chute.getBoundingClientRect();
      var gcx = r.left - gr.left + r.width / 2, gtop = r.top - gr.top, gh = r.height;
      var chx = cr.left - gr.left + cr.width / 2;
      var home = gr.width / 2;
      var dx = gcx - home, dx2 = chx - home;
      var dy = Math.max(0, gtop + 14 - TIP);
      var finalCy = gr.height - 8 - gh * 0.8 / 2;
      var ty = finalCy - (gtop + gh / 2);
      led('GRABBING ' + f.name.toUpperCase() + '...');
      claw.classList.add('open');
      move(dx, 0);
      wait(780 * k).then(function () {
        move(dx, dy);
        return wait(860 * k);
      }).then(function () {
        claw.classList.remove('open');
        g.classList.add('held');
        return wait(420 * k);
      }).then(function () {
        move(dx, 0);
        g.style.transform = 'translate(0px,' + (-dy) + 'px)';
        return wait(860 * k);
      }).then(function () {
        move(dx2, 0);
        g.style.transform = 'translate(' + (chx - gcx) + 'px,' + (-dy) + 'px)';
        return wait(980 * k);
      }).then(function () {
        claw.classList.add('open');
        g.style.transition = 'transform .6s cubic-bezier(.5,0,.9,.55)';
        g.style.transform = 'translate(' + (chx - gcx) + 'px,' + ty + 'px) scale(.8)';
        return wait(640 * k);
      }).then(function () {
        g.classList.add('gone');
        glass.classList.add('flash');
        move(0, 0);
        return wait(300 * k);
      }).then(function () {
        showPrize(i);
        g.style.transition = 'none';
        g.style.transform = '';
        g.classList.remove('held', 'gone');
        void g.offsetWidth;
        g.style.transition = '';
        g.classList.add('pop');
        setTimeout(function () { g.classList.remove('pop'); glass.classList.remove('flash'); }, 700);
        busy = false;
      }).catch(function () { busy = false; });
    }

    if (grabBtn) {
      grabBtn.addEventListener('click', function () {
        if (!gifts.length) return;
        var i;
        do { i = Math.floor(Math.random() * gifts.length); } while (i === last && gifts.length > 1);
        last = i;
        grab(i);
      });
    }
    var again = $('[data-prize-again]');
    if (again) again.addEventListener('click', hidePrize);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && prize && !prize.hidden) hidePrize(); });
  }

  /* ---------- go ---------- */
  D.addEventListener('visibilitychange', function () { root.classList.toggle('is-hidden', D.hidden); });

  function start() {
    initCountdown();
    initReserve();
    renderFacts();
    if (page === 'splash') initSplash();
    if (page === 'home') { initNav(); initReveal(); initClaw(); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
