/* Noche Buena y06: velvet lounge. Shared by the entrance and the home page. */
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

  var openText = '';
  if (!isNaN(opens)) {
    try {
      openText = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(new Date(opens));
    } catch (e) { openText = ''; }
  }
  if (dateEl) { if (openText) dateEl.textContent = openText; else dateEl.hidden = true; }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k]) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (status) { status.textContent = openText ? 'Opening night, ' + openText : ''; status.hidden = !openText; }
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (status) { status.hidden = false; status.textContent = text; }
    }
  }
  if (live || status) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  document.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', document.hidden);
  });

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) return;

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
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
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
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

  /* package perks from config (no prices shown) */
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
  var mapsBox = $('.maps');
  if (mapsBox && !NB.mapsQuery) mapsBox.hidden = true;
  if (NB.instagram) {
    var ig = $('[data-ig]'), igw = $('[data-ig-wrap]');
    if (ig && igw) { ig.href = 'https://instagram.com/' + encodeURIComponent(NB.instagram); igw.hidden = false; }
  }

  /* reserve links: same tab when NB.reserveUrl is set, else a quiet inline message */
  var url = NB.reserveUrl || '';
  var mail = NB.email ? 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry') : '';
  function wire(selector, dest) {
    $$(selector).forEach(function (a) {
      if (dest) a.setAttribute('href', dest);
      a.addEventListener('click', function (e) {
        if (dest) return;
        var box = a.closest('[data-box]');
        var m = box ? $('[data-msg]', box) : null;
        if (m) { e.preventDefault(); m.hidden = false; }
      });
    });
  }
  wire('[data-reserve]', url);
  wire('[data-inquire]', mail);

  /* ---------- the gold thread: draws itself down the page and lights each section ---------- */
  var trail = $('.trail');
  var fill = $('.tfill');
  var head = $('.thead');
  var nodes = $$('.node');
  if (trail && fill) {
    var cur = 0, target = 0, raf = 0, top = 0, H = 1;
    var ys = [];
    function measure() {
      var sy = window.pageYOffset;
      var r = trail.getBoundingClientRect();
      top = r.top + sy;
      H = Math.max(1, r.height);
      ys = nodes.map(function (n) { return n.getBoundingClientRect().top + sy + 6; });
    }
    function paint() {
      fill.style.transform = 'scaleY(' + cur.toFixed(5) + ')';
      if (head) {
        head.style.transform = 'translate3d(0,' + (cur * H).toFixed(1) + 'px,0)';
        head.style.opacity = (cur > 0.002 && cur < 0.998) ? '1' : '0';
      }
      var lineY = top + cur * H;
      nodes.forEach(function (n, i) { n.classList.toggle('lit', ys[i] <= lineY + 1); });
    }
    function step() {
      raf = 0;
      if (reduce) cur = target;
      else cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      paint();
      if (cur !== target) raf = requestAnimationFrame(step);
    }
    function aim() {
      measure();
      var y = window.pageYOffset + window.innerHeight * 0.6;
      target = Math.min(1, Math.max(0, (y - top) / H));
      if (!raf) raf = requestAnimationFrame(step);
    }
    window.addEventListener('scroll', aim, { passive: true });
    window.addEventListener('resize', aim);
    window.addEventListener('load', aim);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(aim);
    if (window.ResizeObserver) new ResizeObserver(aim).observe(trail);
    aim();
  }
})();
