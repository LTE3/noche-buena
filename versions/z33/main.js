/* Noche Buena z33: Orange grove. Shared by the entrance and the home page. */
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
  if (dateEl) {
    var dt = $('[data-date-text]', dateEl);
    if (longDate && dt) dt.textContent = longDate;
    else if (!longDate) dateEl.hidden = true;
  }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(opens) && now >= opens) state = 'open';
    if (!isNaN(closes) && now >= closes) state = 'closed';
    var st = status ? $('[data-status-text]', status) : null;
    if (state === 'before') {
      var t = Math.max(0, Math.floor((opens - now) / 1000));
      var parts = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
      Object.keys(cd).forEach(function (k) { if (cd[k] && parts[k] !== undefined) cd[k].textContent = pad(parts[k]); });
      if (live) live.hidden = false;
      if (msg) msg.hidden = true;
      if (st) st.textContent = shortDate ? 'Opening night: ' + shortDate : 'Opening night coming soon';
    } else {
      var text = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (live) live.hidden = true;
      if (msg) { msg.hidden = false; msg.textContent = text; }
      if (st) st.textContent = text;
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
  window.addEventListener('pageshow', function () {
    $$('.busy').forEach(function (b) { b.classList.remove('busy'); });
  });

  /* ---------- signature: the orange slice answers the visitor ----------
     It turns slowly by itself (CSS). Scrolling adds speed that decays back
     to idle. Tapping it spins it hard and squirts juice drops. */
  var rec = $('[data-record]');
  var dropBox = $('[data-drops]');
  if (rec && !reduce && typeof rec.getAnimations === 'function') {
    var boost = 0, lastT = 0, raf = 0, anim = null, lastY = window.pageYOffset || 0;
    var getAnim = function () {
      if (!anim) { var a = rec.getAnimations(); anim = a.length ? a[0] : null; }
      return anim;
    };
    var loop = function (now) {
      var dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;
      boost *= Math.exp(-dt / 0.8);
      var a = getAnim();
      if (boost < 0.03) {
        boost = 0;
        if (a && a.updatePlaybackRate) a.updatePlaybackRate(1);
        raf = 0;
        return;
      }
      if (a && a.updatePlaybackRate) a.updatePlaybackRate(1 + boost);
      raf = requestAnimationFrame(loop);
    };
    var kick = function (n) {
      boost = Math.min(boost + n, 14);
      if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); }
    };
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      var d = Math.abs(y - lastY);
      lastY = y;
      if (d > 0) kick(Math.min(d * 0.02, 1.2));
    }, { passive: true });

    var colors = ['#FFFFFF', '#FFD9A3', '#FF8C00', '#2E7D32'];
    var squirt = function () {
      if (!dropBox || typeof dropBox.appendChild !== 'function') return;
      for (var i = 0; i < 12; i++) {
        var d = document.createElement('span');
        d.className = 'drop';
        d.style.background = colors[i % colors.length];
        dropBox.appendChild(d);
        var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
        var far = 60 + Math.random() * 34;
        var dx = Math.cos(ang) * far, dy = Math.sin(ang) * far - 8;
        if (d.animate) {
          var an = d.animate([
            { transform: 'translate(0px,0px) scale(1)', opacity: 1 },
            { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 18).toFixed(1) + 'px) scale(.6)', opacity: 0 }
          ], { duration: 650, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
          an.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(d);
        } else if (d.parentNode) { d.parentNode.removeChild(d); }
      }
    };
    $$('[data-spin]').forEach(function (b) {
      b.addEventListener('click', function () { kick(10); squirt(); });
    });
  }

  /* ---------- loader: a slice spins inside a button once it is tapped ---------- */
  function wireBusy() {
    $$('[data-reserve], [data-go]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href') || '';
        if (e.defaultPrevented || h.charAt(0) === '#') return;
        a.classList.add('busy');
      });
    });
  }

  /* ---------- home page only from here ---------- */
  if (!$('#hero')) { wireBusy(); return; }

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
      var i = document.createElement('i'); i.className = 'lead-dots';
      var t = document.createElement('span'); t.className = 'ht'; t.textContent = h.time;
      li.appendChild(d); li.appendChild(i); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $('[data-closed]');
  if (closed) { if (NB.closedLine) closed.textContent = NB.closedLine; else closed.hidden = true; }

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
    if (url) { a.setAttribute('href', url); a.removeAttribute('target'); return; }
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
  wireBusy();
})();
