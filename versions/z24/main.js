/* Noche Buena z24: cassette mixtape. Shared by the entrance and the home page. */
(function () {
  'use strict';
  window.__nbOk = true;
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown / status ---------- */
  var opens = Date.parse(NB.openingDate || '');
  var closes = Date.parse(NB.closingDate || '');
  var live = $('[data-cd-live]');
  var msg = $('[data-cd-msg]');
  var status = $('[data-status]');
  var dateEl = $('[data-open-date]');
  var cd = {};
  $$('[data-cd]').forEach(function (el) { cd[el.getAttribute('data-cd')] = el; });

  var longDate = '', shortDate = '';
  if (!isNaN(opens)) {
    try {
      longDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
      shortDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { longDate = ''; shortDate = ''; }
  }
  if (dateEl) { if (longDate) dateEl.textContent = longDate; else dateEl.hidden = true; }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) status.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) status.textContent = text;
      if (dateEl) dateEl.hidden = true;
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- signature: the cassette ----------
     Reels turn on their own (CSS). Tap the tape to pause or play. Scrolling
     and tapping wind the reels faster, then they ease back to idle. On the
     home page the tape itself moves across the page: scroll progress shrinks
     the left spool and fattens the right one. On the entrance the spools
     trade tape slowly by themselves. */
  var deck = $('[data-play]');
  var hubs = $$('[data-reel]');
  var packL = $('[data-pack="l"]');
  var packR = $('[data-pack="r"]');
  var isHome = !!$('#hero');
  var playing = true;

  function setPack(p) {
    p = Math.max(0, Math.min(1, p));
    if (packL) packL.style.transform = 'scale(' + (1 - 0.4 * p).toFixed(3) + ')';
    if (packR) packR.style.transform = 'scale(' + (0.6 + 0.4 * p).toFixed(3) + ')';
  }
  setPack(0.2);

  function setRate(r) {
    hubs.forEach(function (h) {
      if (!h.getAnimations) return;
      h.getAnimations().forEach(function (a) { if (a.updatePlaybackRate) a.updatePlaybackRate(r); });
    });
  }

  var boost = 0, lastT = 0, raf = 0;
  function loop(now) {
    var dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    boost *= Math.exp(-dt / 0.8);
    if (boost < 0.03) { boost = 0; setRate(1); raf = 0; return; }
    setRate(1 + boost);
    raf = requestAnimationFrame(loop);
  }
  function kick(n) {
    if (reduce) return;
    boost = Math.min(boost + n, 9);
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
  }

  var phase = 0, wLast = 0, wRaf = 0;
  function wind(now) {
    if (!playing || document.hidden) { wRaf = 0; return; }
    phase += Math.min((now - wLast) / 1000, 0.05);
    wLast = now;
    setPack(0.5 + 0.45 * Math.sin(phase / 3.2));
    wRaf = requestAnimationFrame(wind);
  }
  function startWind() {
    if (isHome || reduce || wRaf || !playing) return;
    wLast = performance.now();
    wRaf = requestAnimationFrame(wind);
  }

  if (deck) {
    deck.addEventListener('click', function () {
      playing = !playing;
      deck.classList.toggle('is-paused', !playing);
      deck.setAttribute('aria-pressed', playing ? 'true' : 'false');
      deck.setAttribute('aria-label', playing ? 'Cassette tape, playing. Tap to pause.' : 'Cassette tape, paused. Tap to play.');
      if (playing) { kick(6); startWind(); }
    });
  }

  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
    if (!document.hidden) startWind();
  });
  startWind();

  if (isHome) {
    var ticking = false, lastY = window.pageYOffset || 0;
    var onScroll = function () {
      ticking = false;
      var y = window.pageYOffset || 0;
      var max = root.scrollHeight - window.innerHeight;
      setPack(max > 0 ? y / max : 0);
      var d = Math.abs(y - lastY);
      lastY = y;
      if (d > 0 && playing) kick(Math.min(d * 0.02, 1.2));
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- home page only from here ---------- */
  if (!isHome) return;

  /* menu */
  var burger = $('.burger');
  var panel = $('#menu');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(!panel.classList.contains('open')); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* scroll reveals (once) */
  var targets = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  /* hours from config */
  var list = $('[data-hours]');
  if (list && NB.hours && NB.hours.length) {
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'hd'; d.textContent = h.day;
      var i = document.createElement('i'); i.className = 'lead';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config */
  var pkg = $('[data-package]');
  if (pkg && NB.packageIncludes && NB.packageIncludes.length) {
    pkg.innerHTML = '';
    NB.packageIncludes.forEach(function (p) {
      var li = document.createElement('li');
      li.textContent = p;
      pkg.appendChild(li);
    });
  }

  /* location from config */
  var v = $('[data-venue]'); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $('[data-address]'); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $('[data-area]'); if (ar && NB.area) ar.textContent = NB.area;
  if (NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) { ap.href = 'https://maps.apple.com/?q=' + q; ap.hidden = false; }
    if (go) { go.href = 'https://www.google.com/maps/search/?api=1&query=' + q; go.hidden = false; }
  }
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else a quiet inline note */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  $$('[data-reserve]').forEach(function (a) {
    if (url) { a.setAttribute('href', url); return; }
    var box = a.closest('[data-box]');
    if (!box) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box);
      if (m) m.hidden = false;
    });
  });
  $$('[data-inquire]').forEach(function (a) {
    if (mail) { a.setAttribute('href', mail); return; }
    var box = a.closest('[data-box]');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var m = $('[data-msg]', box || document);
      if (m) m.hidden = false;
    });
  });
})();
