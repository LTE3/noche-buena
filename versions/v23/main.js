/* Noche Buena v23: the midnight toast. Shared by the entrance and the home page. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROOT = (document.body && document.body.getAttribute('data-root')) || '../../';

  /* ---------- shared SVG defs (gradients, clip, fan, mark) ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="nbFoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6420"/><stop offset=".25" stop-color="#e3c26a"/><stop offset=".45" stop-color="#fff1b8"/><stop offset=".62" stop-color="#d1a43f"/><stop offset=".85" stop-color="#9c6f1d"/><stop offset="1" stop-color="#f0d27c"/></linearGradient>' +
    '<linearGradient id="nbLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9a8"/><stop offset=".6" stop-color="#e8c25e"/><stop offset="1" stop-color="#c9962f"/></linearGradient>' +
    '<linearGradient id="nbGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>' +
    '<clipPath id="nbBowl"><path d="M6 10C6 40 30 50 50 50S94 40 94 10Z"/></clipPath>' +
    '<g id="fanp" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
    '<path d="M78 100A22 22 0 0 1 122 100M60 100A40 40 0 0 1 140 100M40 100A60 60 0 0 1 160 100M4 100A96 96 0 0 1 196 100"/>' +
    '<path d="M78 100L4 100M78.7 94.3L7.3 75.1M80.9 89L16.9 52M84.4 84.4L32.1 32.1M89 81L52 16.9M94.3 78.7L75.1 7.3M100 78L100 4M105.7 78.7L124.9 7.3M111 81L148 16.9M115.6 84.4L167.9 32.1M119.1 89L183.1 52M121.3 94.3L192.7 75.1M122 100L196 100"/></g>' +
    '<g id="mark"><path d="M6 10C6 40 30 50 50 50S94 40 94 10Z" fill="url(#nbFoil)"/><path d="M46 49Q50 53 54 49L52.6 71H47.4Z" fill="url(#nbFoil)"/><ellipse cx="50" cy="75" rx="23" ry="5.5" fill="url(#nbFoil)"/></g>' +
    '</defs></svg>';
  if (document.body) document.body.insertAdjacentHTML('afterbegin', DEFS);

  /* ---------- sound: a small glass clink on tap ---------- */
  var ac = null;
  function ping() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = ac || new AC();
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime;
      [2637, 3951, 5274].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = f * (1 + Math.random() * 0.01);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05 / (i + 1), t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45 + i * 0.1);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + 0.7);
      });
    } catch (e) { /* audio is a bonus */ }
  }

  /* ---------- rising bubbles (canvas, capped) ---------- */
  var bubbleBurst = function () {};
  (function bubbles() {
    if (reduce || !document.body) return;
    var c = document.createElement('canvas');
    c.className = 'bubbles';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext && c.getContext('2d');
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, list = [], last = 0, raf = 0;
    var CAP = window.innerWidth < 600 ? 20 : 34;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(x, y) {
      list.push({
        x: x == null ? Math.random() * W : x,
        y: y == null ? H + 10 : y,
        r: 1.6 + Math.random() * 4.6,
        v: 22 + Math.random() * 38,
        a: 4 + Math.random() * 12,
        p: Math.random() * 6.28,
        f: 0.5 + Math.random() * 0.9
      });
    }
    bubbleBurst = function (x, y) {
      for (var i = 0; i < 7 && list.length < CAP + 14; i++) spawn(x + (Math.random() - 0.5) * 40, y);
    };
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (list.length < CAP && Math.random() < dt * 5) spawn();
      ctx.clearRect(0, 0, W, H);
      for (var i = list.length - 1; i >= 0; i--) {
        var b = list[i];
        b.y -= b.v * dt; b.p += b.f * dt;
        var x = b.x + Math.sin(b.p) * b.a;
        if (b.y < -12) { list.splice(i, 1); continue; }
        var fade = Math.min(1, (b.y + 12) / (H * 0.25));
        ctx.globalAlpha = 0.5 * fade;
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#f6e3a1';
        ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.283); ctx.stroke();
        ctx.fillStyle = 'rgba(246,227,161,.08)'; ctx.fill();
        ctx.globalAlpha = 0.8 * fade;
        ctx.strokeStyle = '#fff';
        ctx.beginPath(); ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.45, 3.6, 4.9); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    size(); start();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  })();

  /* ---------- coupe builder ---------- */
  var SPARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8Z" fill="#fff1b8"/></svg>';
  function coupe(flag, delay) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'coupe';
    b.style.setProperty('--fd', delay.toFixed(2) + 's');
    b.setAttribute('aria-label', (flag ? flag.name : 'Champagne coupe') + ', tap to clink');
    b.setAttribute('data-name', flag ? flag.name : '');
    var pick = '';
    if (flag) {
      var src = ROOT + 'assets/flags/' + flag.code + '.' + flag.ext;
      pick = '<span class="pick"><span class="stick"><img src="' + src + '" alt="' + flag.name + '" width="60" height="40" decoding="async"></span></span>';
    }
    b.innerHTML = '<span class="cin">' +
      '<svg class="cg" viewBox="0 0 100 84" aria-hidden="true">' +
      '<path d="M6 10C6 40 30 50 50 50S94 40 94 10Z" fill="url(#nbGlass)" stroke="url(#nbFoil)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<g clip-path="url(#nbBowl)"><g class="liq">' +
      '<rect x="0" y="19" width="100" height="40" fill="url(#nbLiq)"/>' +
      '<ellipse cx="50" cy="19" rx="44" ry="3.6" fill="#fff4cf" opacity=".85"/>' +
      '<circle class="bb" cx="34" cy="40" r="1.6" style="--b:0s"/><circle class="bb" cx="58" cy="42" r="1.3" style="--b:1.1s"/><circle class="bb" cx="70" cy="34" r="1.5" style="--b:2s"/>' +
      '</g></g>' +
      '<path d="M12 14C13 32 26 42 40 45" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="10" rx="44" ry="3" fill="none" stroke="url(#nbFoil)" stroke-width="1.6"/>' +
      '<path d="M46 49Q50 53 54 49L52.6 71H47.4Z" fill="url(#nbFoil)"/>' +
      '<ellipse cx="50" cy="75" rx="23" ry="5.5" fill="url(#nbFoil)"/>' +
      '<ellipse cx="50" cy="73.6" rx="19" ry="3" fill="#fff" opacity=".2"/>' +
      '</svg>' + pick + '</span>';
    return b;
  }

  function clinkPair(btn, toastEl) {
    ping();
    var next = btn.nextElementSibling, prev = btn.previousElementSibling;
    var mate = next || prev;
    var dir = next ? 'cl-r' : 'cl-l';
    var mdir = next ? 'cl-l' : 'cl-r';
    function go(el, cls) {
      el.classList.remove('cl-r', 'cl-l');
      void el.offsetWidth;
      el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, 650);
    }
    if (!reduce) {
      go(btn, dir);
      if (mate && mate.classList && mate.classList.contains('coupe')) go(mate, mdir);
      var s = document.createElement('span');
      s.className = 'spark';
      s.style.left = next ? '100%' : (prev ? '0%' : '50%');
      s.innerHTML = SPARK;
      btn.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 700);
    }
    var r = btn.getBoundingClientRect();
    bubbleBurst(r.left + r.width / 2, r.top + r.height * 0.4);
    if (toastEl && btn.getAttribute('data-name')) {
      toastEl.textContent = 'Salud, ' + btn.getAttribute('data-name') + '!';
      toastEl.classList.remove('pop'); void toastEl.offsetWidth; toastEl.classList.add('pop');
    }
  }

  function buildTower(host, counts, flags) {
    var list = [], n = 0;
    counts.forEach(function (c) {
      var row = document.createElement('div');
      row.className = 'trow';
      for (var k = 0; k < c; k++) {
        var b = coupe(flags ? flags[n] : null, 0.55 + n * 0.17);
        row.appendChild(b); list.push(b); n++;
      }
      host.appendChild(row);
    });
    return list;
  }

  var toast = $('[data-toast]');
  var splashHost = $('[data-tower="splash"]');
  var flagHost = $('[data-tower="flags"]');
  var allCoupes = [];
  if (splashHost) allCoupes = buildTower(splashHost, [1, 2, 3], null);
  if (flagHost) allCoupes = buildTower(flagHost, [2, 3, 4], NB.flags || []);
  allCoupes.forEach(function (b) {
    b.addEventListener('click', function () { clinkPair(b, toast); });
  });

  /* ---------- countdown / status ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var dateFmt;
  try {
    dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { dateFmt = null; }
  var openStr = (openAt && dateFmt) ? dateFmt.format(openAt) + ' ET' : '';
  var cdTitle = $('[data-cd-title]'), cdGrid = $('[data-cd-grid]'), cdDate = $('[data-cd-date]'), statusEl = $('[data-status]');
  var cdEls = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cdEls[k] = $('[data-cd="' + k + '"]'); });
  var lastS = null;
  function setNum(k, v) {
    var el = cdEls[k];
    if (!el) return;
    var t = pad(v);
    if (el.textContent !== t) {
      el.textContent = t;
      if (k === 's' && !reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    }
  }
  function tickClock() {
    if (!openAt || isNaN(openAt)) return;
    var now = new Date();
    var state = now < openAt ? 'before' : (closeAt && now >= closeAt ? 'after' : 'open');
    if (cdGrid) {
      if (state === 'before') {
        var diff = Math.max(0, Math.floor((openAt - now) / 1000));
        setNum('d', Math.floor(diff / 86400));
        setNum('h', Math.floor(diff % 86400 / 3600));
        setNum('m', Math.floor(diff % 3600 / 60));
        setNum('s', diff % 60);
      } else {
        cdGrid.hidden = true;
      }
    }
    if (cdTitle) cdTitle.textContent = state === 'before' ? 'Opening Night' : (state === 'open' ? 'Tonight' : 'Until next time');
    if (cdDate) {
      if (state === 'before') cdDate.textContent = openStr;
      else {
        cdDate.innerHTML = '';
        var big = document.createElement('span');
        big.className = 'cd-big';
        big.textContent = state === 'open' ? 'Now Open' : 'See you next Navidad';
        cdDate.appendChild(big);
      }
    }
    if (statusEl) {
      statusEl.textContent = state === 'before' ? (openStr ? 'Opening night: ' + openStr : 'Opening night coming soon') : (state === 'open' ? 'Now Open' : 'See you next Navidad');
    }
    if (state !== 'before' && tickTimer) { clearInterval(tickTimer); tickTimer = 0; }
  }
  var tickTimer = 0;
  if (cdGrid || statusEl) {
    tickClock();
    tickTimer = setInterval(function () { if (!document.hidden) tickClock(); }, 1000);
  }

  /* ---------- splash enter ---------- */
  var enter = $('[data-enter]');
  if (enter) {
    enter.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      ping();
      allCoupes.forEach(function (b, i) {
        setTimeout(function () {
          var cls = (i % 2) ? 'cl-l' : 'cl-r';
          if (!reduce) { b.classList.remove('cl-r', 'cl-l'); void b.offsetWidth; b.classList.add(cls); }
        }, i * 40);
      });
      var r = enter.getBoundingClientRect();
      bubbleBurst(r.left + r.width / 2, r.top);
      var href = enter.getAttribute('href');
      setTimeout(function () { window.location.href = href; }, reduce ? 0 : 380);
    });
  }

  /* ---------- home: nav, hours, location, reserve ---------- */
  var burger = $('[data-burger]'), panel = $('[data-panel]');
  function setMenu(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && panel) {
    burger.addEventListener('click', function () { setMenu(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 760) setMenu(false); });
  }

  var hrs = $('[data-hours]');
  if (hrs && NB.hours) {
    var today = '';
    try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (h) {
      var li = document.createElement('li');
      var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
      var l = document.createElement('span'); l.className = 'lead'; l.setAttribute('aria-hidden', 'true');
      var t = document.createElement('span'); t.className = 't'; t.textContent = h.time;
      li.appendChild(d);
      if (h.day === today) { var n = document.createElement('span'); n.className = 'now'; n.textContent = 'Today'; li.appendChild(n); }
      li.appendChild(l); li.appendChild(t);
      hrs.appendChild(li);
    });
  }
  var closedEl = $('[data-closed]');
  if (closedEl) closedEl.textContent = NB.closedLine || '';

  var areaEl = $('[data-area]'), venueEl = $('[data-venue]'), addrEl = $('[data-addr]');
  if (areaEl && NB.area) areaEl.textContent = NB.area;
  if (venueEl) { if (NB.venue) venueEl.textContent = 'Hosted at ' + NB.venue; else venueEl.hidden = true; }
  if (addrEl) { if (NB.address) addrEl.textContent = NB.address; else addrEl.hidden = true; }
  var mapsBox = $('[data-maps]');
  if (mapsBox && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-apple]'), go = $('[data-google]');
    if (ap) ap.href = 'https://maps.apple.com/?q=' + q;
    if (go) go.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    mapsBox.hidden = false;
  }
  var igBox = $('[data-ig]');
  if (igBox && NB.instagram) {
    var ig = $('a', igBox);
    if (ig) ig.href = 'https://instagram.com/' + NB.instagram;
    igBox.hidden = false;
  }

  $$('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });

  function showState(card, msg) {
    if (!card) return;
    var st = $('.state', card);
    if (!st) return;
    st.hidden = false;
    st.textContent = msg;
    st.style.animation = 'none'; void st.offsetWidth; st.style.animation = '';
  }
  $$('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      var card = btn.closest ? btn.closest('.card') : null;
      ping();
      if (act === 'table' || act === 'package') {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        showState(card, act === 'package' ? 'Holiday Package details are coming soon. Check back before opening night.' : 'Reservations open soon. Check back before opening night.');
        return;
      }
      if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
      var large = $('[data-card="large"]');
      if (act === 'inquire') {
        var rs = document.getElementById('reserve');
        if (rs) rs.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
      showState(large, 'Inquiries open soon. Check back before opening night.');
    });
  });

  /* ---------- scroll reveals ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }
  window.__nbok = true;
})();
