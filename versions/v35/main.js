/* Noche Buena v35: La Pista. Skaters glide, trails fade, taps add trails. */
(function () {
  'use strict';
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NS = 'http://www.w3.org/2000/svg';
  var PI2 = Math.PI * 2;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function svgEl(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function angDiff(a, b) { return ((a - b + Math.PI) % PI2 + PI2) % PI2 - Math.PI; }
  function f1(n) { return Math.round(n * 10) / 10; }
  function seeded(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- skater figure (top down, faces +x) ---------- */
  var SCARF = '#E23B45';
  var COATS = ['#F4FBFE', '#22B5B5', '#9FD8F2', '#FFFFFF', '#3E8FD0', '#CDEBF7'];
  var HATS = ['#C8222C', '#F4FBFE', '#22B5B5', '#2C5FA8', '#C8222C'];
  var SKINS = ['#8A5A3B', '#C48A5C', '#E9B78E', '#5B3A29', '#F2CBA6', '#A56B45'];

  function makeSkater(parent, o) {
    o = o || {};
    var coat = o.coat || pick(COATS), hat = o.hat || pick(HATS), skin = o.skin || pick(SKINS);
    var g = svgEl('g', {}, parent);
    var b = svgEl('g', {}, g);
    svgEl('ellipse', { cx: 1.5, cy: 2.5, rx: 7, ry: 10, fill: '#020A1E', 'fill-opacity': '.28' }, b);
    svgEl('rect', { x: -11, y: -5, width: 11, height: 1.4, rx: .7, fill: '#E6F7FF' }, b);
    svgEl('rect', { x: -11, y: 3.6, width: 11, height: 1.4, rx: .7, fill: '#E6F7FF' }, b);
    var tail = svgEl('path', { d: 'M-3 0 C-8 -4 -13 4 -19 0 S-26 -3 -31 1', fill: 'none', stroke: SCARF, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, b);
    svgEl('path', { d: 'M0 -6 Q4 -9 6.5 -10.5', fill: 'none', stroke: coat, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, b);
    svgEl('path', { d: 'M0 6 Q4 9 6.5 10.5', fill: 'none', stroke: coat, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, b);
    svgEl('circle', { cx: 7.5, cy: -11, r: 2.4, fill: SCARF }, b);
    svgEl('circle', { cx: 7.5, cy: 11, r: 2.4, fill: SCARF }, b);
    svgEl('ellipse', { cx: -.5, cy: 0, rx: 5.2, ry: 8.6, fill: coat }, b);
    svgEl('ellipse', { cx: -1.8, cy: -2.2, rx: 2, ry: 4, fill: '#fff', 'fill-opacity': '.3' }, b);
    svgEl('path', { d: 'M2.6 -5.8 Q5.4 0 2.6 5.8', fill: 'none', stroke: SCARF, 'stroke-width': 3.6, 'stroke-linecap': 'round' }, b);
    svgEl('circle', { cx: 4.2, cy: 0, r: 4.4, fill: skin }, b);
    svgEl('circle', { cx: 3.2, cy: 0, r: 4, fill: hat }, b);
    svgEl('circle', { cx: 2.8, cy: -1.3, r: 1.2, fill: '#fff', 'fill-opacity': '.35' }, b);
    svgEl('circle', { cx: 2.6, cy: 0, r: 1.7, fill: '#fff' }, b);
    return { g: g, b: b, tail: tail };
  }
  function place(s, x, y, deg, sc, wob) {
    s.g.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y) + ') scale(' + f1(sc * 100) / 100 + ')');
    s.b.setAttribute('transform', 'rotate(' + f1(deg) + ')');
    if (wob != null) s.tail.setAttribute('transform', 'rotate(' + f1(wob) + ' -3 0)');
  }

  /* ---------- the rink simulation ---------- */
  var OP = [0.8, 0.5, 0.28, 0.12];
  var TAP_LIFE = 6.5;
  var rinks = [];

  function Rink(svg) {
    var self = this;
    this.svg = svg;
    this.host = svg.parentNode;
    this.layerT = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    this.layerS = svgEl('g', {}, svg);
    this.sk = [];
    this.now = 0;
    this.last = 0;
    this.running = false;
    this.inView = true;
    this.taps = 0;
    this.life = reduce ? 3 : 4.2;
    this.measure();
    var n = clamp(Math.round(this.w * this.h / 42000), 4, 9);
    for (var i = 0; i < n; i++) {
      var s = this.add(rnd(40, this.w - 40), rnd(40, this.h - 40), {});
      this.sim(s, 2.6);
    }
    this.render();
    this.hintEl = $('[data-hint]');
    this.countEl = $('[data-trail-count]');
    this.host.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,select,textarea,label')) return;
      var r = self.svg.getBoundingClientRect();
      self.tap(e.clientX - r.left, e.clientY - r.top);
    });
    var hint = $('[data-hint]', this.host);
    if (hint) hint.addEventListener('click', function () {
      self.tap(rnd(50, self.w - 50), rnd(50, self.h - 50));
    });
    if (!reduce) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { self.inView = es[0].isIntersecting; self.sync(); }, { threshold: 0 }).observe(this.host);
      }
      document.addEventListener('visibilitychange', function () { self.sync(); });
      this.sync();
    }
    var tmo;
    window.addEventListener('resize', function () {
      clearTimeout(tmo);
      tmo = setTimeout(function () { self.measure(); self.render(); }, 150);
    });
  }
  Rink.prototype.measure = function () {
    var r = this.svg.getBoundingClientRect();
    this.w = Math.max(r.width, 60);
    this.h = Math.max(r.height, 60);
    this.svg.setAttribute('viewBox', '0 0 ' + f1(this.w) + ' ' + f1(this.h));
    this.scale = this.w < 560 ? 1.15 : 1.4;
    this.speed = this.w < 560 ? 58 : 82;
    for (var i = 0; i < this.sk.length; i++) {
      this.sk[i].x = clamp(this.sk[i].x, 16, this.w - 16);
      this.sk[i].y = clamp(this.sk[i].y, 16, this.h - 16);
    }
  };
  Rink.prototype.add = function (x, y, o) {
    var s = {
      x: x, y: y, h: o.h != null ? o.h : rnd(0, PI2), t: rnd(0, 50),
      f1: rnd(.25, .6), p1: rnd(0, 6), a1: rnd(.5, 1.1), f2: rnd(.7, 1.4), p2: rnd(0, 6), a2: rnd(.2, .6),
      sp: this.speed * rnd(.8, 1.2), pts: [], tap: !!o.tap, born: this.now, dead: false, alpha: 1,
      ph: rnd(0, 6), paths: [], sk: makeSkater(this.layerS, {})
    };
    for (var i = 0; i < 4; i++) {
      s.paths.push(svgEl('path', { stroke: '#E8F8FF', 'stroke-opacity': OP[i], 'stroke-width': 2.2, d: '' }, this.layerT));
    }
    this.sk.push(s);
    return s;
  };
  Rink.prototype.step = function (s, dt, tm) {
    s.t += dt;
    var turn = Math.sin(s.t * s.f1 + s.p1) * s.a1 + Math.sin(s.t * s.f2 + s.p2) * s.a2;
    var pad = 14, m = 48, w = this.w, h = this.h;
    var px = Math.max(0, pad + m - s.x) - Math.max(0, s.x - (w - pad - m));
    var py = Math.max(0, pad + m - s.y) - Math.max(0, s.y - (h - pad - m));
    if (px || py) {
      var want = Math.atan2(py, px);
      var k = Math.min(1, Math.sqrt(px * px + py * py) / m);
      turn = turn * (1 - k) + clamp(angDiff(want, s.h) * 3, -3, 3) * k;
    }
    s.h += turn * dt;
    s.x = clamp(s.x + Math.cos(s.h) * s.sp * dt, pad, w - pad);
    s.y = clamp(s.y + Math.sin(s.h) * s.sp * dt, pad, h - pad);
    var l = s.pts[s.pts.length - 1];
    if (!l || Math.abs(l.x - s.x) + Math.abs(l.y - s.y) > 2.4) s.pts.push({ x: s.x, y: s.y, t: tm });
  };
  Rink.prototype.sim = function (s, secs) {
    var n = Math.round(secs * 30);
    for (var i = 0; i < n; i++) this.step(s, 1 / 30, this.now - (n - i) / 30);
  };
  Rink.prototype.drawTrail = function (s) {
    var q = this.life / 4, d = ['', '', '', ''], last = -1, prev = null, now = this.now;
    while (s.pts.length && now - s.pts[0].t > this.life) s.pts.shift();
    for (var i = 0; i < s.pts.length; i++) {
      var p = s.pts[i];
      var b = Math.min(3, Math.floor(Math.max(0, now - p.t) / q));
      var pt = f1(p.x) + ' ' + f1(p.y);
      if (!prev) d[b] += 'M' + pt;
      else if (b === last) d[b] += 'L' + pt;
      else d[b] += 'M' + f1(prev.x) + ' ' + f1(prev.y) + 'L' + pt;
      last = b; prev = p;
    }
    for (var j = 0; j < 4; j++) s.paths[j].setAttribute('d', d[j]);
  };
  Rink.prototype.render = function () {
    for (var i = 0; i < this.sk.length; i++) {
      var s = this.sk[i];
      var age = this.now - s.born;
      var sc = this.scale * (s.tap ? 0.6 + 0.4 * ease(age / 0.3) : 1);
      place(s.sk, s.x, s.y, s.h * 180 / Math.PI, sc, Math.sin(this.now * 7 + s.ph) * 11);
      s.sk.g.setAttribute('opacity', s.alpha);
      this.drawTrail(s);
    }
  };
  Rink.prototype.tap = function (x, y) {
    var taps = this.sk.filter(function (s) { return s.tap && !s.dead; });
    if (taps.length >= 7) taps[0].dead = true;
    var s = this.add(clamp(x, 20, this.w - 20), clamp(y, 20, this.h - 20), { tap: true });
    this.taps++;
    if (reduce) { this.sim(s, 2.4); s.dead = false; }
    if (this.countEl) this.countEl.textContent = this.taps;
    var hint = $('[data-hint-text]');
    if (hint) hint.textContent = this.taps === 1 ? 'Nice. Keep going, add another' : 'Trails laid: ' + this.taps;
    this.render();
    this.sync();
  };
  Rink.prototype.sync = function () {
    var should = !reduce && this.inView && !document.hidden;
    if (should && !this.running) {
      this.running = true; this.last = 0;
      var self = this;
      requestAnimationFrame(function loop(ts) {
        if (!self.running) return;
        self.frame(ts);
        requestAnimationFrame(loop);
      });
    } else if (!should) { this.running = false; }
  };
  Rink.prototype.frame = function (ts) {
    var dt = this.last ? Math.min(0.05, (ts - this.last) / 1000) : 0.016;
    this.last = ts;
    this.now += dt;
    for (var i = this.sk.length - 1; i >= 0; i--) {
      var s = this.sk[i];
      if (s.tap && !s.dead && this.now - s.born > TAP_LIFE) { s.dead = true; s.diedAt = this.now; }
      if (s.dead) {
        if (s.diedAt == null) s.diedAt = this.now;
        s.alpha = Math.max(0, 1 - (this.now - s.diedAt) / 0.7);
        if (s.alpha > 0) { s.t += dt; }
        if (!s.pts.length || this.now - s.pts[s.pts.length - 1].t > this.life) {
          this.layerS.removeChild(s.sk.g);
          for (var j = 0; j < 4; j++) this.layerT.removeChild(s.paths[j]);
          this.sk.splice(i, 1);
          continue;
        }
      } else {
        this.step(s, dt, this.now);
      }
    }
    this.render();
  };

  /* ---------- wordmark: trails spell it ---------- */
  function initWordmark(svg) {
    var masks = $$('[data-wm-mask]', svg), trails = $$('[data-wm-trail]', svg);
    var lead = $('[data-wm-lead]', svg), done = $('[data-wm-done]', svg);
    if (masks.length < 2 || trails.length < 3 || !lead || !done) return;
    function finish() {
      masks.forEach(function (m) { m.style.strokeDashoffset = 0; });
      trails.forEach(function (m) { m.style.strokeDashoffset = 0; });
      done.style.transition = ''; done.style.opacity = 1;
      lead.setAttribute('opacity', 0);
      svg.classList.add('is-done');
    }
    if (reduce) { finish(); return; }
    var dur = 1450;
    masks.forEach(function (m) { m.style.strokeDasharray = 1; m.style.strokeDashoffset = 1; });
    trails.forEach(function (m) { m.style.strokeDasharray = 1; m.style.strokeDashoffset = 1; });
    done.style.transition = 'none'; done.style.opacity = 0;
    var sk = makeSkater(lead, { coat: '#FFFFFF', hat: '#C8222C', skin: '#C48A5C' });
    var lenA = trails[0].getTotalLength(), lenB = trails[1].getTotalLength();
    var t0 = 0, ended = false;
    function pos(path, len, p) {
      var a = path.getPointAtLength(len * clamp(p, 0, 1));
      var b = path.getPointAtLength(len * clamp(p + 0.012, 0, 1));
      return { x: a.x, y: a.y, deg: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI };
    }
    function tick(ts) {
      if (!t0) t0 = ts;
      var t = (ts - t0) / dur;
      var pA = ease(t / 0.55), pB = ease((t - 0.45) / 0.6), pC = ease((t - 0.7) / 0.3);
      masks[0].style.strokeDashoffset = 1 - pA; trails[0].style.strokeDashoffset = 1 - pA;
      masks[1].style.strokeDashoffset = 1 - pB; trails[1].style.strokeDashoffset = 1 - pB;
      trails[2].style.strokeDashoffset = 1 - pC;
      var P = t < 0.55 ? pos(trails[0], lenA, pA) : pos(trails[1], lenB, pB);
      place(sk, P.x, P.y, P.deg, 2, Math.sin(ts / 90) * 12);
      if (t < 1) { requestAnimationFrame(tick); }
      else if (!ended) {
        ended = true; finish();
      }
    }
    requestAnimationFrame(tick);
    setTimeout(function () { if (!ended) { ended = true; finish(); } }, dur + 900);
  }

  /* ---------- skyline (city around the rink) ---------- */
  function drawSky(svg, n) {
    var box = svg.getBoundingClientRect();
    var W = Math.max(Math.round(box.width), 200), H = Math.max(Math.round(box.height), 80);
    var tree = svg.hasAttribute('data-tree');
    var rand = seeded(7 + (tree ? 3 : 0));
    var fills = ['#07142E', '#0A1B3D', '#0C2147', '#091836'];
    var html = '<defs><radialGradient id="tg' + n + '"><stop offset="0" stop-color="#CFEFFA" stop-opacity=".45"/><stop offset="1" stop-color="#CFEFFA" stop-opacity="0"/></radialGradient></defs>';
    var x = -10, k = 0, tw = 0;
    var treeW = tree ? Math.min(H * 0.62, 150) : 0;
    while (x < W) {
      var w = Math.round(30 + rand() * 36), h = Math.round(H * (0.32 + rand() * 0.5));
      var cx = x + w / 2;
      var skip = tree && Math.abs(cx - W / 2) < treeW * 0.5 + 6;
      if (!skip) {
        var y0 = H - h;
        html += '<rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="' + fills[k % 4] + '"/>';
        if (rand() > 0.6) html += '<rect x="' + (x + w / 2 - 1) + '" y="' + (y0 - 14) + '" width="2" height="14" fill="' + fills[k % 4] + '"/>';
        for (var wy = y0 + 8; wy < H - 6; wy += 12) {
          for (var wx = x + 6; wx < x + w - 6; wx += 10) {
            if (rand() < 0.26) {
              var gold = rand() < 0.14;
              var cls = (++tw % 9 === 0) ? ' class="tw" style="animation-delay:-' + f1(rand() * 3.5) + 's"' : '';
              html += '<rect x="' + wx + '" y="' + wy + '" width="4" height="5" fill="' + (gold ? '#F4C45A' : '#CFEFFA') + '" fill-opacity=".8"' + cls + '/>';
            }
          }
        }
      }
      x += w + (rand() < 0.3 ? 4 : 0);
      k++;
    }
    if (tree) {
      var th = H * 0.9, mid = W / 2, base = H;
      html += '<circle cx="' + mid + '" cy="' + (base - th * 0.5) + '" r="' + th * 0.7 + '" fill="url(#tg' + n + ')"/>';
      html += '<rect x="' + (mid - 4) + '" y="' + (base - 12) + '" width="8" height="12" fill="#2A1A14"/>';
      var tiers = [[0.0, 0.42, 0.5], [0.22, 0.34, 0.38], [0.46, 0.26, 0.28]];
      var cols = ['#CFEFFA', '#E23B45', '#FFFFFF', '#8FD3EE'];
      for (var i = 0; i < 3; i++) {
        var top = base - 12 - th * (1 - tiers[i][0]) + th * 0.0;
        var ty = base - 10 - th * (0.38 + (2 - i) * 0.0);
        var hh = th * (0.5 - i * 0.07), ww = th * (0.52 - i * 0.12);
        var yb = base - 10 - i * th * 0.22, yt = yb - hh;
        html += '<polygon points="' + (mid - ww / 2) + ',' + yb + ' ' + (mid + ww / 2) + ',' + yb + ' ' + mid + ',' + yt + '" fill="#0B4A57"/>';
        html += '<polygon points="' + mid + ',' + yt + ' ' + (mid + ww / 2) + ',' + yb + ' ' + mid + ',' + yb + '" fill="#0F6470" fill-opacity=".6"/>';
        for (var q = 0; q < 6; q++) {
          var fy = yt + hh * (0.25 + rand() * 0.7), spread = (fy - yt) / hh * ww / 2;
          var fx = mid + (rand() * 2 - 1) * spread * 0.85;
          var tcls = q % 2 ? ' class="tw" style="animation-delay:-' + f1(rand() * 3.5) + 's"' : '';
          html += '<circle cx="' + f1(fx) + '" cy="' + f1(fy) + '" r="2" fill="' + cols[q % 4] + '"' + tcls + '/>';
        }
        top = ty;
      }
      var sy = base - 10 - 2 * th * 0.22 - th * (0.5 - 2 * 0.07) - 6;
      html += '<path d="M' + mid + ' ' + (sy - 9) + ' L' + (mid + 2.4) + ' ' + (sy - 2.4) + ' L' + (mid + 9) + ' ' + sy + ' L' + (mid + 2.4) + ' ' + (sy + 2.4) + ' L' + mid + ' ' + (sy + 9) + ' L' + (mid - 2.4) + ' ' + (sy + 2.4) + ' L' + (mid - 9) + ' ' + sy + ' L' + (mid - 2.4) + ' ' + (sy - 2.4) + 'Z" fill="#F4C45A"/>';
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.innerHTML = html;
  }

  /* ---------- family on the ice (about) ---------- */
  function initFamily(svg) {
    var path = $('[data-fam-path]', svg), layer = $('[data-fam-layer]', svg);
    if (!path || !layer) return;
    var len = path.getTotalLength();
    var cast = [
      { sc: 1.45, o: { coat: '#F4FBFE', hat: '#C8222C', skin: '#8A5A3B' } },
      { sc: 1.35, o: { coat: '#22B5B5', hat: '#FFFFFF', skin: '#C48A5C' } },
      { sc: 0.95, o: { coat: '#9FD8F2', hat: '#C8222C', skin: '#E9B78E' }, kid: true },
      { sc: 1.25, o: { coat: '#3E8FD0', hat: '#CDEBF7', skin: '#5B3A29' } }
    ];
    var gap = 46;
    var links = [];
    for (var l = 0; l < cast.length - 1; l++) links.push(svgEl('line', { stroke: '#fff', 'stroke-opacity': '.75', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, layer));
    var sks = cast.map(function (c) { return makeSkater(layer, c.o); });
    var s0 = reduce ? len * 0.5 : 0, last = 0, running = false, inView = true;
    function draw(t) {
      var pts = [];
      for (var i = 0; i < cast.length; i++) {
        var d = clamp(s0 - i * gap, 0, len);
        var a = path.getPointAtLength(d), b = path.getPointAtLength(Math.min(len, d + 3));
        var deg = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        if (cast[i].kid) deg += Math.sin(t * 5) * 14;
        place(sks[i], a.x, a.y, deg, cast[i].sc, Math.sin(t * 6 + i) * 12);
        pts.push(a);
      }
      for (var j = 0; j < links.length; j++) {
        links[j].setAttribute('x1', f1(pts[j].x)); links[j].setAttribute('y1', f1(pts[j].y));
        links[j].setAttribute('x2', f1(pts[j + 1].x)); links[j].setAttribute('y2', f1(pts[j + 1].y));
      }
    }
    draw(0);
    if (reduce) return;
    var clock = 0;
    function loop(ts) {
      if (!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts; clock += dt;
      s0 += 34 * dt;
      if (s0 > len + gap * cast.length + 10) s0 = 0;
      draw(clock);
      requestAnimationFrame(loop);
    }
    function sync() {
      var should = inView && !document.hidden;
      if (should && !running) { running = true; last = 0; requestAnimationFrame(loop); }
      else if (!should) running = false;
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }).observe(svg);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- flags ---------- */
  function initFlags() {
    var ul = $('[data-flags]');
    if (!ul || !NB.flags) return;
    var base = ul.getAttribute('data-flag-base') || '';
    ul.innerHTML = '';
    NB.flags.forEach(function (f, i) {
      var li = document.createElement('li');
      li.className = 'flag';
      li.style.setProperty('--i', i);
      var pole = document.createElement('span'); pole.className = 'pole';
      var cloth = document.createElement('span'); cloth.className = 'cloth';
      var img = document.createElement('img');
      img.src = base + f.code + '.' + f.ext;
      img.alt = f.name;
      img.width = 60; img.height = 40;
      cloth.appendChild(img);
      li.appendChild(pole); li.appendChild(cloth);
      ul.appendChild(li);
    });
  }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var boxes = $$('[data-cd]');
    if (!boxes.length || !NB.openingDate) return;
    var open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate || NB.openingDate).getTime();
    var dateStr = '';
    try {
      dateStr = new Date(open).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
    } catch (e) { dateStr = ''; }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var now = Date.now();
      boxes.forEach(function (bx) {
        var label = $('[data-cd-label]', bx), date = $('[data-cd-date]', bx), grid = $('[data-cd-grid]', bx), state = $('[data-cd-state]', bx);
        if (now < open) {
          var s = Math.floor((open - now) / 1000);
          var map = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
          $$('[data-cd-n]', bx).forEach(function (n) { n.textContent = pad(map[n.getAttribute('data-cd-n')]); });
          if (label) label.hidden = false;
          if (date) { date.hidden = false; date.textContent = dateStr; }
          if (grid) grid.hidden = false;
          if (state) state.hidden = true;
        } else {
          if (label) label.hidden = true;
          if (date) date.hidden = true;
          if (grid) grid.hidden = true;
          if (state) { state.hidden = false; state.textContent = now < close ? 'Now Open' : 'See you next Navidad'; }
        }
      });
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $('[data-hours]');
    if (list && NB.hours) {
      var today = '';
      try { today = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date()); } catch (e) { }
      list.innerHTML = '';
      NB.hours.forEach(function (h) {
        var li = document.createElement('li');
        var d = document.createElement('span'); d.className = 'd'; d.textContent = h.day;
        var t = document.createElement('span'); t.className = 't';
        if (h.day === today) { li.className = 'is-today'; var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Today'; t.appendChild(tag); }
        t.appendChild(document.createTextNode(h.time));
        li.appendChild(d); li.appendChild(t); list.appendChild(li);
      });
    }
    $$('[data-closed]').forEach(function (e) { e.textContent = NB.closedLine || ''; });
    $$('[data-venue]').forEach(function (e) { e.textContent = NB.venue || ''; });
    $$('[data-address]').forEach(function (e) { e.textContent = NB.address || ''; });
    $$('[data-area]').forEach(function (e) { e.textContent = NB.area || ''; });
    var maps = $('[data-maps]');
    if (maps && NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var a = $('[data-map-apple]'), g = $('[data-map-google]');
      if (a) a.href = 'https://maps.apple.com/?q=' + q;
      if (g) g.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      maps.hidden = false;
    }
    var ig = $('[data-insta]');
    if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }
    $$('[data-reserve]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
        var card = b.closest('[data-card]'); var soon = card && $('[data-soon]', card);
        if (soon) soon.hidden = false;
      });
    });
    $$('[data-inquire]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (NB.email) { window.location.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry'); return; }
        var card = b.closest('[data-card]'); var soon = card && $('[data-soon]', card);
        if (soon) soon.hidden = false;
      });
    });
  }

  /* ---------- nav ---------- */
  function initNav() {
    var burger = $('[data-burger]'), menu = $('[data-menu]');
    if (!burger || !menu) return;
    function set(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.hidden = !open;
    }
    burger.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 860) set(false); });
  }

  /* ---------- reveals ---------- */
  function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- boot ---------- */
  function boot() {
    initFlags();
    initFacts();
    initCountdown();
    initNav();
    initReveal();
    $$('[data-skyline]').forEach(function (s, i) {
      drawSky(s, i);
      var tmo;
      window.addEventListener('resize', function () { clearTimeout(tmo); tmo = setTimeout(function () { drawSky(s, i); }, 200); });
    });
    $$('[data-rink]').forEach(function (s) { rinks.push(new Rink(s)); });
    $$('[data-wm]').forEach(initWordmark);
    $$('[data-family]').forEach(initFamily);
    window.__nbReady = true;
  }
  try { boot(); } catch (err) { window.__nbReady = true; root.classList.add('show-all'); if (window.console) console.warn('v35 boot', err); }
})();
