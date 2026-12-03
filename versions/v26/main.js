/* Noche Buena v26: street of painted houses. Shared by the entrance and home pages. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var NB = window.NB || {};
  var NY = 'America/New_York';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  var COLORS = ['#ff6b57', '#1fd1c8', '#ffb627', '#ff5fa2', '#6d92ff', '#ffd24a'];

  function q(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function qa(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function byId(id) { return doc.getElementById(id); }

  root.classList.add('ready');

  /* ---------- pause ambient loops when the tab is hidden ---------- */
  doc.addEventListener('visibilitychange', function () {
    root.classList.toggle('paused', doc.hidden);
  });

  /* ---------- string lights ---------- */
  var wires = qa('.wire');
  var lampWrap = q('.nav-lamps');
  var lamps = [];
  var BULBS = 12;

  function buildWire(w) {
    var html = '<svg viewBox="0 0 100 58" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q25 82 50 6Q75 82 100 6"/></svg>';
    for (var i = 0; i < BULBS; i++) {
      var u = (i + 0.5) / BULBS;
      var half = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      var y = 6 + 152 * half * (1 - half);
      html += '<span class="bulb" style="--x:' + (u * 100).toFixed(2) + ';--y:' + y.toFixed(1) +
        ';--i:' + i + ';--c:' + COLORS[i % COLORS.length] + '"></span>';
    }
    w.innerHTML = html;
  }

  function buildLamps() {
    if (!lampWrap || !wires.length) return;
    var html = '';
    for (var i = 0; i < wires.length; i++) {
      html += '<i style="--c:' + COLORS[i % COLORS.length] + '"></i>';
    }
    lampWrap.innerHTML = html;
    lamps = qa('i', lampWrap);
  }

  function lightWire(w, idx) {
    if (w.classList.contains('lit')) return;
    w.classList.add('lit');
    if (lamps[idx]) lamps[idx].classList.add('on');
  }

  wires.forEach(buildWire);
  buildLamps();

  if (!hasIO || reduce) {
    wires.forEach(lightWire);
  } else {
    var wireIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          lightWire(e.target, wires.indexOf(e.target));
          wireIO.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    wires.forEach(function (w) {
      if (doc.body.classList.contains('page-splash')) {
        setTimeout(function () { lightWire(w, 0); }, 350);
      } else {
        wireIO.observe(w);
      }
    });
  }

  /* ---------- windows (hours shutters) ---------- */
  function setWin(li, open, byUser) {
    var btn = q('.js-win', li);
    if (byUser) li.setAttribute('data-user', '1');
    li.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function openWindowsIn(house) {
    qa('.win', house).forEach(function (li, i) {
      if (!q('.js-win', li)) return;
      setTimeout(function () {
        if (!li.getAttribute('data-user')) setWin(li, true, false);
      }, 300 + i * 150);
    });
  }

  /* ---------- render hours + location from config ---------- */
  function renderHours() {
    var list = byId('hoursList');
    if (!list || !NB.hours || !NB.hours.length) return;
    list.innerHTML = '';
    NB.hours.forEach(function (h) {
      var li = doc.createElement('li');
      li.className = 'win is-open';
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'win-btn js-win';
      btn.setAttribute('aria-expanded', 'true');
      var l = doc.createElement('span'); l.className = 'shut shut-l';
      var r = doc.createElement('span'); r.className = 'shut shut-r';
      var g = doc.createElement('span'); g.className = 'win-glass';
      var d = doc.createElement('span'); d.className = 'win-day'; d.textContent = h.day;
      var t = doc.createElement('span'); t.className = 'win-time'; t.textContent = h.time;
      g.appendChild(d); g.appendChild(t);
      btn.appendChild(l); btn.appendChild(r); btn.appendChild(g);
      li.appendChild(btn);
      list.appendChild(li);
    });
    var cl = byId('closedLine');
    if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  }

  function renderLocation() {
    var v = byId('venueLine');
    if (v && NB.venue) {
      v.textContent = 'Hosted at ';
      var s = doc.createElement('strong');
      s.textContent = NB.venue;
      v.appendChild(s);
      v.appendChild(doc.createTextNode(NB.area ? ', ' + NB.area + '.' : '.'));
    }
    var a = byId('addressLine');
    if (a && NB.address) {
      a.textContent = '';
      var st = doc.createElement('strong');
      st.textContent = 'Address:';
      a.appendChild(st);
      a.appendChild(doc.createTextNode(' ' + (/coming soon/i.test(NB.address) ? 'coming soon' : NB.address)));
    }
    var ab = byId('areaBadge');
    if (ab && NB.area) ab.textContent = NB.area;
    var btns = byId('mapBtns');
    var soon = byId('mapSoon');
    if (NB.mapsQuery) {
      var enc = encodeURIComponent(NB.mapsQuery);
      var am = byId('appleMaps');
      var gm = byId('googleMaps');
      if (am) am.href = 'https://maps.apple.com/?q=' + enc;
      if (gm) gm.href = 'https://www.google.com/maps/search/?api=1&query=' + enc;
      if (btns) btns.hidden = false;
      if (soon) soon.hidden = true;
    }
    var ig = byId('igLink');
    if (ig && NB.instagram) {
      ig.href = 'https://instagram.com/' + String(NB.instagram).replace(/^@/, '');
      ig.target = '_blank';
      ig.rel = 'noopener';
      ig.hidden = false;
    }
    qa('[data-tagline]').forEach(function (el) { if (NB.tagline) el.textContent = NB.tagline; });
    qa('[data-subline]').forEach(function (el) { if (NB.subline) el.textContent = NB.subline; });
  }

  renderHours();
  renderLocation();

  /* ---------- scroll reveal + house in-view ---------- */
  var panes = qa('.panes .pane');
  panes.forEach(function (p, i) { p.style.setProperty('--d', i); });

  var revealTargets = qa('.rv, .house');
  function markIn(el) {
    el.classList.add('in');
    if (el.classList.contains('house')) openWindowsIn(el);
  }

  // Close hour windows first so they can swing open as the house comes into view.
  if (hasIO && !reduce) {
    qa('.js-win').forEach(function (btn) {
      var li = btn.parentNode;
      li.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          markIn(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(function (t) { io.observe(t); });
  } else {
    revealTargets.forEach(function (t) { t.classList.add('in'); });
  }

  /* ---------- hours window taps ---------- */
  doc.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('.js-win') : null;
    if (!btn) return;
    var li = btn.parentNode;
    setWin(li, !li.classList.contains('is-open'), true);
  });

  /* ---------- doors ---------- */
  function setDoor(card, open) {
    if (!card) return;
    card.classList.toggle('open', open);
    qa('.js-door, .js-hint', card).forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    var hint = q('.js-hint', card);
    if (hint) hint.textContent = open ? 'Close the door' : 'Tap the door';
  }

  qa('.doorcard').forEach(function (card) {
    qa('.js-door, .js-hint', card).forEach(function (b) {
      b.addEventListener('click', function () {
        setDoor(card, !card.classList.contains('open'));
      });
    });
  });

  /* ---------- reserve and inquire actions ---------- */
  function showSoon(id) {
    var el = id ? byId(id) : null;
    if (el) el.hidden = false;
  }

  qa('[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) {
      a.href = NB.reserveUrl;
      a.target = '_blank';
      a.rel = 'noopener';
    }
  });

  qa('[data-act]').forEach(function (a) {
    var act = a.getAttribute('data-act');
    if (act === 'book' || act === 'notify') {
      if (NB.reserveUrl) {
        a.href = NB.reserveUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        return;
      }
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        showSoon(a.getAttribute('data-soon'));
      });
    } else if (act === 'inquire') {
      if (NB.email) {
        a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
        return;
      }
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var target = a.getAttribute('data-open');
        if (target) {
          setDoor(byId(target), true);
          var res = byId('reserve');
          if (res && res.scrollIntoView) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
        showSoon(a.getAttribute('data-soon'));
      });
    }
  });

  /* ---------- mobile menu ---------- */
  var burger = byId('burger');
  var menu = byId('menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      setMenu(!menu.classList.contains('open'));
    });
    qa('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        burger.focus();
      }
    });
    doc.addEventListener('click', function (ev) {
      if (!menu.classList.contains('open')) return;
      var t = ev.target;
      if (menu.contains(t) || burger.contains(t)) return;
      setMenu(false);
    });
  }

  /* ---------- opening night: countdown + status ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function fmtDate(d) {
    try {
      var day = d.toLocaleDateString('en-US', { timeZone: NY, weekday: 'long', month: 'long', day: 'numeric' });
      var time = d.toLocaleTimeString('en-US', { timeZone: NY, hour: 'numeric', minute: '2-digit' });
      return day + ' at ' + time;
    } catch (e) {
      return d.toDateString();
    }
  }
  function fmtShort(d) {
    try {
      var day = d.toLocaleDateString('en-US', { timeZone: NY, weekday: 'short', month: 'short', day: 'numeric' });
      var time = d.toLocaleTimeString('en-US', { timeZone: NY, hour: 'numeric', minute: '2-digit' });
      return day + ', ' + time;
    } catch (e) {
      return d.toDateString();
    }
  }

  var open = NB.openingDate ? new Date(NB.openingDate) : null;
  var close = NB.closingDate ? new Date(NB.closingDate) : null;
  var plates = byId('cdPlates');
  var cdLabel = byId('cdLabel');
  var cdDate = byId('cdDate');
  var cdState = byId('cdState');
  var status = byId('status');
  var timer = null;

  function setCd(key, val) {
    var el = q('[data-cd="' + key + '"]');
    if (el) el.textContent = val;
  }

  function tick() {
    if (!open || isNaN(open.getTime())) return;
    var now = new Date();
    var state = now < open ? 'before' : (close && now >= close ? 'after' : 'open');

    if (state === 'before') {
      var diff = Math.floor((open.getTime() - now.getTime()) / 1000);
      setCd('d', pad(Math.floor(diff / 86400)));
      setCd('h', pad(Math.floor((diff % 86400) / 3600)));
      setCd('m', pad(Math.floor((diff % 3600) / 60)));
      setCd('s', pad(diff % 60));
      if (plates) plates.hidden = false;
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) { cdDate.textContent = fmtDate(open); cdDate.hidden = false; }
      if (cdState) cdState.hidden = true;
      if (status) status.textContent = 'Opening night: ' + fmtShort(open);
    } else {
      if (plates) plates.hidden = true;
      if (cdDate) cdDate.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdLabel) cdLabel.textContent = state === 'open' ? 'Feliz Navidad' : 'Gracias';
      if (cdState) { cdState.textContent = msg; cdState.hidden = false; }
      if (status) status.textContent = msg;
      if (timer) { clearInterval(timer); timer = null; }
    }
  }

  function startTimer() {
    if (timer || !open) return;
    timer = setInterval(tick, 1000);
  }

  if (plates || status) {
    tick();
    startTimer();
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        if (timer) { clearInterval(timer); timer = null; }
      } else {
        tick();
        startTimer();
      }
    });
  }
})();
