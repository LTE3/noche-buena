/* Noche Buena, w10: El Trineo. Shared by the entrance and the home page. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  function safe(fn) { try { fn(); } catch (e) { /* one broken block must not stop the others */ } }

  /* ---------- seeded random ---------- */
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mk(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]); }
    return e;
  }

  /* ---------- skyline: gold or wine rooftops, lit windows, puffing chimneys ---------- */
  function buildSkyline(svg, idx, variant) {
    var rnd = mulberry(idx * 7919 + 101);
    var W = 1200, H = 120, x, w, h;
    var back = mk("g", {});
    x = -10;
    while (x < W) {
      w = 40 + rnd() * 50; h = 30 + rnd() * 42;
      back.appendChild(mk("rect", { x: x.toFixed(1), y: (H - h).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), "class": "bb" }));
      x += w + rnd() * 6;
    }
    svg.appendChild(back);

    var front = mk("g", {});
    var wins = mk("g", {});
    var towerX = 380 + rnd() * 420, towerDone = false, chimneys = 0;
    x = -6;
    function windowsFor(bx, bw, top, bh) {
      var cols = Math.floor((bw - 8) / 10), rows = Math.floor((bh - 16) / 12), r, c;
      for (r = 0; r < rows; r++) {
        for (c = 0; c < cols; c++) {
          if (rnd() < 0.27) {
            var cls = rnd() < 0.2 ? "w tw" : "w";
            var d = Math.round(rnd() * 1400);
            var rect = mk("rect", { x: (bx + 5 + c * 10).toFixed(1), y: (top + 9 + r * 12).toFixed(1), width: 5, height: 6, "class": cls });
            rect.style.transitionDelay = d + "ms";
            if (cls === "w tw") rect.style.animationDelay = (d + 900) + "ms";
            wins.appendChild(rect);
          }
        }
      }
    }
    while (x < W) {
      if (!towerDone && x >= towerX) {
        towerDone = true;
        var parts = [[46, 64], [30, 80], [14, 92]], px = x, pi, pw, ph;
        for (pi = 0; pi < parts.length; pi++) {
          pw = parts[pi][0]; ph = parts[pi][1];
          var rr = mk("rect", { x: (px + (46 - pw) / 2).toFixed(1), y: H - ph, width: pw, height: ph, "class": "bf" });
          if (variant === "gold") rr.setAttribute("fill", "url(#gBld)");
          front.appendChild(rr);
        }
        front.appendChild(mk("path", { d: "M" + (px + 23) + " " + (H - 92) + " V" + (H - 106), stroke: variant === "gold" ? "#c98a32" : "#4a0a18", "stroke-width": 2 }));
        windowsFor(px, 46, H - 64, 64);
        x += 50;
        continue;
      }
      w = 34 + rnd() * 44; h = 38 + rnd() * 54;
      var b = mk("rect", { x: x.toFixed(1), y: (H - h).toFixed(1), width: w.toFixed(1), height: h.toFixed(1), "class": "bf" });
      if (variant === "gold") b.setAttribute("fill", "url(#gBld)");
      front.appendChild(b);
      windowsFor(x, w, H - h, h);
      if (w < 54 && chimneys < 3 && rnd() < 0.3) {
        chimneys++;
        var cx = x + w * 0.6;
        front.appendChild(mk("rect", { x: cx.toFixed(1), y: (H - h - 12).toFixed(1), width: 8, height: 13, "class": "ch" }));
        for (var p = 0; p < 3; p++) {
          var puff = mk("circle", { cx: (cx + 4).toFixed(1), cy: (H - h - 16).toFixed(1), r: 4, "class": "puff" });
          puff.style.animationDelay = (p * 1.8) + "s";
          front.appendChild(puff);
        }
      }
      x += w + 1 + rnd() * 3;
    }
    svg.appendChild(front);
    svg.appendChild(wins);
  }

  safe(function () {
    var list = $$("[data-skyline]");
    list.forEach(function (svg, i) { buildSkyline(svg, i, svg.getAttribute("data-skyline") === "gold" ? "gold" : "wine"); });
    if (!("IntersectionObserver" in window)) { list.forEach(function (s) { s.classList.add("on"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    list.forEach(function (s) { io.observe(s); });
    setTimeout(function () { list.forEach(function (s) { s.classList.add("on"); }); }, 2600);
  });

  /* ---------- countdown / status ---------- */
  safe(function () {
    var open = new Date(NB.openingDate).getTime();
    var close = new Date(NB.closingDate).getTime();
    var box = $("[data-countdown]");
    var stats = $$("[data-status]");
    var dateEl = $("[data-opendate]");
    var cells = {};
    $$("[data-u]").forEach(function (el) { cells[el.getAttribute("data-u")] = el; });
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (e) { fmt = null; }
    var openText = isNaN(open) ? "" : (fmt ? fmt.format(new Date(open)) : new Date(open).toDateString());
    if (dateEl && openText) dateEl.textContent = openText + " (New York time)";
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var timer = 0;

    function setStatus(text, quietHide) {
      stats.forEach(function (el) {
        el.textContent = text;
        el.hidden = !text || (quietHide && el.hasAttribute("data-quiet"));
      });
    }
    function tick() {
      var now = Date.now();
      if (isNaN(open)) { if (box) box.hidden = true; return; }
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        if (box) box.hidden = false;
        if (cells.d) cells.d.textContent = pad(Math.floor(s / 86400));
        if (cells.h) cells.h.textContent = pad(Math.floor(s % 86400 / 3600));
        if (cells.m) cells.m.textContent = pad(Math.floor(s % 3600 / 60));
        if (cells.s) cells.s.textContent = pad(s % 60);
        setStatus(openText ? "Opening night: " + openText : "", true);
      } else {
        if (box) box.hidden = true;
        if (!isNaN(close) && now >= close) setStatus("See you next Navidad", false);
        else setStatus("Now Open", false);
        if (timer) { clearInterval(timer); timer = 0; }
      }
    }
    tick();
    if (box || stats.length) {
      timer = setInterval(function () { if (!document.hidden) tick(); }, 1000);
    }
  });

  /* ---------- hours, location, links from NB ---------- */
  safe(function () {
    var list = $("[data-hours]");
    if (list && NB.hours && NB.hours.length) {
      var today = "";
      try { today = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(new Date()); } catch (e) { today = ""; }
      list.innerHTML = "";
      NB.hours.forEach(function (h) {
        var li = document.createElement("li");
        li.className = "dep" + (h.day === today ? " today" : "");
        var d = document.createElement("span"); d.className = "day"; d.textContent = h.day;
        var dots = document.createElement("span"); dots.className = "dots";
        var t = document.createElement("span"); t.className = "time"; t.textContent = h.time;
        li.appendChild(d); li.appendChild(dots);
        if (h.day === today) { var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "Tonight"; li.appendChild(tag); }
        li.appendChild(t);
        list.appendChild(li);
      });
    }
    var closed = $("[data-closed]");
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $("[data-venue]"), a = $("[data-area]"), ad = $("[data-address]");
    if (v && NB.venue) v.textContent = NB.venue;
    if (a && NB.area) a.textContent = NB.area;
    if (ad && NB.address) ad.textContent = NB.address;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $('[data-map="apple"]'), gg = $('[data-map="google"]');
      if (ap) { ap.href = "https://maps.apple.com/?q=" + q; ap.hidden = false; }
      if (gg) { gg.href = "https://www.google.com/maps/search/?api=1&query=" + q; gg.hidden = false; }
    }
    var ig = $("[data-insta]");
    if (ig && NB.instagram) {
      var link = $("a", ig);
      if (link) { link.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }
    }
  });

  safe(function () {
    function showSoon(el) {
      var card = el.closest(".seat, .card");
      var note = card ? $(".note-soon", card) : null;
      if (note) note.hidden = false;
    }
    $$("a[data-reserve]").forEach(function (a) {
      if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.removeAttribute("target"); }
      else if (a.getAttribute("data-reserve") === "seat") {
        a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$("a[data-inquire]").forEach(function (a) {
      if (NB.email) { a.setAttribute("href", "mailto:" + NB.email); }
      else {
        a.addEventListener("click", function (e) {
          var card = a.closest(".seat, .card");
          if (card && $(".note-soon", card)) { e.preventDefault(); showSoon(a); }
        });
      }
    });
  });

  /* ---------- menu ---------- */
  safe(function () {
    var btn = $(".burger"), panel = $("#panel");
    if (!btn || !panel) return;
    function set(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function () { set(panel.hidden); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 820) set(false); });
  });

  /* ---------- reveals ---------- */
  safe(function () {
    var els = $$(".rv");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  });

  /* ---------- signature: the sleigh crosses the sky on a curved path as you scroll ---------- */
  safe(function () {
    var fl = $("[data-flyer]");
    if (!fl) return;
    var cur = 0, target = 0, raf = 0, lastX = null, lastY = null, acc = 0;
    var pool = [], POOL_MAX = 34;

    function prog() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return 0;
      return Math.min(1, Math.max(0, window.pageYOffset / max));
    }
    function at(p) {
      var W = window.innerWidth, Hh = window.innerHeight, fw = fl.offsetWidth || 100;
      var x = -fw * 1.3 + p * (W + fw * 2.6);
      var y = Hh * (0.36 - 0.2 * Math.sin(p * Math.PI) + 0.05 * Math.sin(p * Math.PI * 7));
      return { x: x, y: y, fw: fw };
    }
    function spawn(x, y) {
      var s = null, i;
      for (i = 0; i < pool.length; i++) { if (!pool[i].busy) { s = pool[i]; break; } }
      if (!s) {
        if (pool.length >= POOL_MAX) return;
        var el = document.createElement("div");
        el.className = "spark"; el.setAttribute("aria-hidden", "true");
        document.body.appendChild(el);
        s = { el: el, busy: false };
        pool.push(s);
      }
      s.busy = true;
      var dx = -10 - Math.random() * 30, dy = 24 + Math.random() * 46, sc = 0.7 + Math.random() * 0.9;
      var ox = x + (Math.random() - 0.5) * 10, oy = y + (Math.random() - 0.5) * 10;
      if (!s.el.animate) { s.busy = false; return; }
      var an = s.el.animate([
        { transform: "translate(" + ox + "px," + oy + "px) scale(" + sc + ")", opacity: 1 },
        { transform: "translate(" + (ox + dx) + "px," + (oy + dy) + "px) scale(" + (sc * 0.4) + ")", opacity: 0 }
      ], { duration: 900 + Math.random() * 700, easing: "cubic-bezier(.23,1,.32,1)" });
      an.onfinish = function () { s.busy = false; s.el.style.opacity = "0"; };
    }
    function apply(spawnOk) {
      var a = at(cur), b = at(Math.min(1, cur + 0.003));
      var ang = Math.atan2(b.y - a.y, Math.max(1, b.x - a.x)) * 180 / Math.PI;
      fl.style.transform = "translate3d(" + a.x.toFixed(1) + "px," + a.y.toFixed(1) + "px,0) rotate(" + ang.toFixed(2) + "deg)";
      if (spawnOk && !reduce) {
        var tx = a.x + a.fw * 0.1, ty = a.y + a.fw * 0.28;
        if (lastX !== null) acc += Math.abs(tx - lastX) + Math.abs(ty - lastY);
        lastX = tx; lastY = ty;
        var n = 0;
        while (acc > 18 && n < 4) { spawn(tx, ty); acc -= 18; n++; }
        if (acc > 80) acc = 0;
        // chimney-side glitter: an occasional extra spark above the sleigh
        if (n && Math.random() < 0.35) spawn(a.x + a.fw * 0.5, a.y + a.fw * 0.1);
      }
    }
    function tick() {
      raf = 0;
      if (reduce) { cur = target; } else {
        cur += (target - cur) * 0.14;
        if (Math.abs(target - cur) < 0.0004) cur = target;
      }
      apply(true);
      if (cur !== target && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function onScroll() {
      target = prog();
      if (!raf) raf = requestAnimationFrame(tick);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { target = prog(); cur = target; apply(false); }, { passive: true });
    window.addEventListener("load", function () { target = prog(); cur = target; apply(false); });
    target = prog(); cur = target; apply(false);
  });

  window.__nbOk = true;
})();
