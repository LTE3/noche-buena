/* Noche Buena v22: star chart. Constellation engine, lead star, countdown, menu, reserve states. */
(function () {
  'use strict';
  window.__nbReady = true;

  var NB = window.NB || {};
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var root = document.documentElement;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- facts from config ---------- */
  $$('[data-nb]').forEach(function (el) {
    var k = el.getAttribute('data-nb');
    if (NB[k]) el.textContent = NB[k];
  });
  $$('a[data-reserve]').forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  var maps = $('[data-maps]');
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    [['Apple Maps', 'https://maps.apple.com/?q=' + q], ['Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + q]].forEach(function (m) {
      var a = document.createElement('a');
      a.className = 'btn line'; a.textContent = m[0]; a.href = m[1]; a.target = '_blank'; a.rel = 'noopener';
      maps.appendChild(a);
    });
    maps.hidden = false;
  }
  var ig = $('[data-ig]');
  if (ig && NB.instagram) {
    ig.href = 'https://instagram.com/' + String(NB.instagram).replace(/^@/, '');
    ig.target = '_blank'; ig.rel = 'noopener'; ig.hidden = false;
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---------- countdown and open state ---------- */
  var cd = $('[data-cd]'), cdLabel = $('[data-cd-label]'), cdDate = $('[data-cd-date]'), openLine = $('[data-open-line]');
  var cdCells = {};
  $$('[data-u]').forEach(function (b) { cdCells[b.getAttribute('data-u')] = b; });
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (err) { fmt = null; }
  var openAt = new Date(NB.openingDate).getTime();
  var closeAt = new Date(NB.closingDate).getTime();
  var dateText = '';
  if (fmt && !isNaN(openAt)) { try { dateText = fmt.format(new Date(openAt)); } catch (e2) { dateText = ''; } }

  function tick() {
    var now = Date.now();
    var state = 'before';
    if (!isNaN(openAt) && now >= openAt) state = (!isNaN(closeAt) && now >= closeAt) ? 'closed' : 'open';
    if (state === 'before') {
      if (cd) cd.hidden = isNaN(openAt);
      if (cdLabel) cdLabel.textContent = 'Opening Night';
      if (cdDate) cdDate.textContent = dateText || 'Date coming soon';
      if (openLine) openLine.textContent = dateText ? 'Opening Night · ' + dateText : 'Opening night, date coming soon';
      if (!isNaN(openAt)) {
        var s = Math.max(0, Math.floor((openAt - now) / 1000));
        var parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        for (var k in parts) { if (cdCells[k]) cdCells[k].textContent = pad2(parts[k]); }
      }
    } else {
      if (cd) cd.hidden = true;
      var msg = state === 'open' ? 'Now Open' : 'See you next Navidad';
      if (cdLabel) cdLabel.textContent = msg;
      if (cdDate) cdDate.textContent = state === 'open' ? 'Feliz Navidad, la casa is open.' : '';
      if (openLine) openLine.textContent = msg;
    }
  }
  var cdTimer = null;
  function startTick() { tick(); if (!cdTimer) cdTimer = setInterval(tick, 1000); }
  function stopTick() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
  if (cd || cdLabel || openLine) startTick();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { root.classList.add('paused'); stopTick(); }
    else { root.classList.remove('paused'); if (cd || cdLabel || openLine) startTick(); }
  });

  /* ---------- hours: the Southern Cross ---------- */
  var cross = $('#cross');
  if (cross) {
    var hs = Array.isArray(NB.hours) ? NB.hours : [];
    var four = hs.length === 4;
    var gp = [[2, 1], [1, 2], [3, 2], [2, 3]];
    if (!four) cross.classList.add('lst');
    if (!four) cross.removeAttribute('data-links');
    hs.forEach(function (h, i) {
      var cell = document.createElement('div');
      cell.className = 'cell';
      if (four) { cell.style.gridColumn = String(gp[i][0]); cell.style.gridRow = String(gp[i][1]); }
      var dot = document.createElement('span');
      dot.className = 'dot';
      dot.setAttribute('data-star', '');
      dot.setAttribute('data-gap', '10');
      dot.style.setProperty('--sz', '22px');
      dot.innerHTML = '<svg class="spark" aria-hidden="true"><use href="#sp"/></svg>';
      var day = document.createElement('span'); day.className = 'day'; day.textContent = h.day;
      var time = document.createElement('span'); time.className = 'time'; time.textContent = h.time;
      if (four && i === 0) { cell.appendChild(day); cell.appendChild(time); cell.appendChild(dot); }
      else { cell.appendChild(dot); cell.appendChild(day); cell.appendChild(time); }
      cross.appendChild(cell);
    });
  }

  /* ---------- reserve states ---------- */
  function showSoon(node) {
    if (!node) return;
    node.hidden = false;
  }
  $$('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var act = b.getAttribute('data-act');
      if (act === 'table' || act === 'package') {
        if (NB.reserveUrl) { window.open(NB.reserveUrl, '_blank', 'noopener'); return; }
        var plate = b.closest('.plate');
        showSoon(plate ? $('.soon', plate) : null);
        return;
      }
      if (NB.email) {
        window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
        return;
      }
      showSoon($('#soon-large'));
      if (act === 'inquire') showSoon($('[data-soon-private]'));
      var r = $('#reserve');
      if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- constellation engine ---------- */
  function center(s, rootEl) {
    var x = 0, y = 0, n = s;
    while (n && n !== rootEl) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x + s.offsetWidth / 2, y: y + s.offsetHeight / 2 };
  }

  function Cn(el) {
    this.el = el;
    var mode = el.getAttribute('data-draw');
    this.auto = mode === 'auto';
    this.hub = el.hasAttribute('data-hub') ? parseInt(el.getAttribute('data-hub'), 10) : -1;
    this.stars = $$('[data-star]', el);
    this.pairs = [];
    this.lines = [];
    this.spokes = {};
    this.joined = {};
    this.drawn = false;
    this.svg = null;
    this.st = [];
    this.pts = [];
    var n = this.stars.length, self = this;
    var l = el.getAttribute('data-links');
    if (l) {
      l.split(',').forEach(function (s) {
        var a = s.trim().split('-');
        if (a.length === 2) {
          var x = parseInt(a[0], 10), y = parseInt(a[1], 10);
          if (x >= 0 && y >= 0 && x < n && y < n) self.pairs.push([x, y]);
        }
      });
    } else if (this.hub < 0) {
      for (var i = 0; i < n - 1; i++) this.pairs.push([i, i + 1]);
    }
    this.stars.forEach(function (s) {
      s.style.setProperty('--t', (-Math.random() * 4).toFixed(2) + 's');
    });
    this.build();
    if (this.auto) {
      if (reduce) { this.drawn = true; this.applyDrawn(); }
      else { setTimeout(function () { self.play(); }, 450); }
    } else {
      this.update(true);
    }
  }

  Cn.prototype.mk = function (a, b, cls) {
    var A = this.pts[a], B = this.pts[b];
    var dx = B.x - A.x, dy = B.y - A.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ga = parseFloat(this.stars[a].getAttribute('data-gap')) || 0;
    var gb = parseFloat(this.stars[b].getAttribute('data-gap')) || 0;
    var x1 = A.x + dx / len * ga, y1 = A.y + dy / len * ga;
    var x2 = B.x - dx / len * gb, y2 = B.y - dy / len * gb;
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1));
    p.setAttribute('pathLength', '1');
    p.setAttribute('class', cls);
    this.svg.appendChild(p);
    return p;
  };

  Cn.prototype.build = function () {
    var el = this.el, w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    if (this.svg && this.svg.parentNode) this.svg.parentNode.removeChild(this.svg);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'cl instant');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    this.svg = svg;
    var self = this;
    this.pts = this.stars.map(function (s) { return center(s, el); });
    this.lines = [];
    this.spokes = {};
    this.st = [];
    var cls = this.hub >= 0 ? 'ring' : '';
    this.pairs.forEach(function (pr) {
      self.lines.push({ el: self.mk(pr[0], pr[1], cls), a: pr[0], b: pr[1], d: 0 });
    });
    if (this.hub >= 0) {
      this.stars.forEach(function (s, i) {
        if (i !== self.hub) self.spokes[i] = self.mk(i, self.hub, 'spoke');
      });
    }
    el.insertBefore(svg, el.firstChild);
    for (var k in this.joined) {
      if (this.joined[k] && this.spokes[k]) this.spokes[k].style.strokeDashoffset = '0';
    }
    if (this.auto && this.drawn) this.applyDrawn();
    requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.remove('instant'); }); });
    if (!this.auto) this.update(true);
  };

  Cn.prototype.applyDrawn = function () {
    var self = this;
    this.lines.forEach(function (L) {
      L.el.style.strokeDashoffset = '0';
      self.setLit(L.a, true); self.setLit(L.b, true);
    });
  };

  Cn.prototype.setLit = function (i, on) {
    var s = this.stars[i];
    if (s) s.classList.toggle('lit', on);
  };

  Cn.prototype.play = function () {
    var self = this;
    this.drawn = true;
    this.lines.forEach(function (L, i) {
      var d = i * 0.1;
      L.el.style.transitionDelay = d + 's';
      L.el.style.strokeDashoffset = '0';
      setTimeout(function () { self.setLit(L.a, true); }, d * 1000 + 100);
      setTimeout(function () { self.setLit(L.b, true); }, d * 1000 + 650);
    });
  };

  Cn.prototype.setSpoke = function (i, on) {
    this.joined[i] = on;
    var p = this.spokes[i];
    if (p) { p.style.transitionDelay = '0s'; p.style.strokeDashoffset = on ? '0' : '1'; }
  };

  Cn.prototype.update = function (force) {
    if (this.auto || !this.svg) return;
    var r = this.el.getBoundingClientRect(), vh = window.innerHeight;
    if (!force && (r.bottom < -80 || r.top > vh + 80)) return;
    var p = reduce ? 1 : clamp((vh * 0.9 - r.top) / (r.height * 0.85 + vh * 0.12), 0, 1);
    if (window.scrollY + vh >= root.scrollHeight - 4) p = 1;
    var n = this.lines.length, lit = {}, self = this;
    this.lines.forEach(function (L, i) {
      var d = clamp(p * n - i, 0, 1);
      if (d !== L.d) { L.d = d; L.el.style.strokeDashoffset = (1 - d).toFixed(3); }
      if (d > 0) lit[L.a] = true;
      if (d >= 1) lit[L.b] = true;
    });
    this.stars.forEach(function (s, i) {
      var on = !!lit[i];
      if (self.st[i] !== on) { self.st[i] = on; s.classList.toggle('lit', on); }
    });
  };

  var cons = [];
  function initCons() {
    $$('.cn').forEach(function (el) {
      if (el.querySelector('[data-star]')) cons.push(new Cn(el));
    });
  }
  initCons();

  var rb = false;
  function rebuildAll() {
    if (rb) return;
    rb = true;
    requestAnimationFrame(function () {
      rb = false;
      cons.forEach(function (c) { c.build(); });
    });
  }
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(rebuildAll);
    cons.forEach(function (c) { ro.observe(c.el); });
  } else {
    window.addEventListener('resize', rebuildAll);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuildAll);
  window.addEventListener('load', rebuildAll);

  /* ---------- hero: tap a flag-star, draw its line to the main star ---------- */
  var map = $('#skymap'), rd = $('#rd'), cnt = $('#cnt');
  var hc = null;
  cons.forEach(function (c) { if (c.el === map) hc = c; });
  if (map && hc) {
    var hub = $('.hub', map);
    $$('.fs', map).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-i'), 10);
        var name = b.getAttribute('data-name') || '';
        var on = !hc.joined[i];
        hc.setSpoke(i, on);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var total = 0;
        for (var k in hc.joined) { if (hc.joined[k]) total++; }
        if (cnt) cnt.textContent = String(total);
        map.classList.toggle('full', total === 9);
        if (rd) {
          rd.textContent = total === 9
            ? 'All nine stars are joined. Feliz Navidad, la casa is open.'
            : (on ? name + ' is joined to Estrella de Belén.' : 'The line to ' + name + ' is released.');
        }
        if (hub && on && !reduce) {
          hub.classList.remove('ping');
          void hub.offsetWidth;
          hub.classList.add('ping');
        }
      });
    });
  }

  /* ---------- rail: the lead star travels down the page ---------- */
  var rail = $('.rail'), fill = $('.rail-fill'), rstar = $('.rail-star');
  function railUpdate() {
    if (!rail || !fill || !rstar) return;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    rstar.style.transform = 'translate3d(0,' + (p * rail.offsetHeight).toFixed(1) + 'px,0)';
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      railUpdate();
      cons.forEach(function (c) { c.update(); });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  railUpdate();
})();
