/* Noche Buena x012: the orchestra pit. A baton draws gold arcs as you scroll, sweep or tap. */
(function () {
  "use strict";
  window.__nb = 1;
  var NB = window.NB || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- countdown: four measures ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
    } catch (e) { return ""; }
  }
  var wrap = $("[data-cd-wrap]");
  if (wrap) {
    var open = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00");
    var close = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00");
    var lab = $("[data-cd-label]"), st = $("[data-cd-state]"), when = $("[data-when]");
    var cells = {};
    ["d", "h", "m", "s"].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var tick = function () {
      var now = new Date();
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        for (var k in vals) { if (cells[k]) cells[k].textContent = pad(vals[k]); }
        if (when) when.textContent = fmtDate(open) + " ET";
      } else {
        wrap.hidden = true;
        if (st) { st.hidden = false; st.textContent = now < close ? "Now Open" : "See you next Navidad"; }
        if (lab) lab.textContent = now < close ? "La casa is" : "Gracias";
        if (when) when.textContent = "";
      }
    };
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- menu ---------- */
  var burger = $("[data-burger]"), panel = $("#panel");
  function setMenu(o) {
    if (!burger || !panel) return;
    panel.hidden = !o;
    burger.setAttribute("aria-expanded", o ? "true" : "false");
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setMenu(panel.hidden); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- facts from config ---------- */
  var prog = $("[data-hours]");
  if (prog && NB.hours && NB.hours.length) {
    prog.innerHTML = "";
    NB.hours.forEach(function (h) {
      var li = doc.createElement("li");
      li.innerHTML = '<span class="day"></span><span class="dots"></span><span class="time"></span>';
      $(".day", li).textContent = h.day;
      $(".time", li).textContent = h.time;
      prog.appendChild(li);
    });
  }
  var closed = $("[data-closed]"); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
  $$("[data-map]").forEach(function (a) {
    if (!q) return;
    a.href = a.getAttribute("data-map") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
    a.hidden = false;
  });
  var ig = $("[data-ig]"); if (ig && NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }

  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); }
    else if (a.hasAttribute("data-card")) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var s = a.parentNode.querySelector(".soon");
        if (s) s.hidden = false;
      });
    }
  });
  $$("[data-inquire]").forEach(function (a) { if (NB.email) a.setAttribute("href", "mailto:" + NB.email); });

  /* ---------- reveals ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    rv.forEach(function (n) { io.observe(n); });
  } else { rv.forEach(function (n) { n.classList.add("in"); }); }

  /* ---------- stands: tap to turn the page ---------- */
  $$("[data-tap]").forEach(function (s) {
    s.addEventListener("click", function () {
      s.classList.remove("turn");
      void s.offsetWidth;
      s.classList.add("turn");
    });
    s.addEventListener("animationend", function () { s.classList.remove("turn"); });
  });

  /* ---------- the baton ---------- */
  var cv = $("#baton");
  if (!cv || reduce || !cv.getContext) return;
  var g = cv.getContext("2d");
  if (!g) return;
  var W = 0, H = 0;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener("resize", size);

  var LIFE = 1100;
  var pts = [], burst = [], raf = 0, phase = 0;
  // the four-beat conducting pattern: down, out left, across to the right, up
  var SEG = [
    [[0, -1], [0.05, -0.3], [0.05, 0.5], [0, 1]],
    [[0, 1], [-0.35, 0.85], [-0.9, 0.75], [-0.95, 0.3]],
    [[-0.95, 0.3], [-0.5, 0.1], [0.5, 0.1], [0.95, 0.3]],
    [[0.95, 0.3], [0.9, -0.3], [0.4, -0.9], [0, -1]]
  ];
  function posAt(ph) {
    ph = ((ph % 4) + 4) % 4;
    var i = Math.floor(ph), t = ph - i, s = SEG[i], u = 1 - t;
    var a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    var px = a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0];
    var py = a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1];
    var R = Math.min(W, H) * 0.3;
    return { x: W / 2 + px * R * 1.2, y: H * 0.5 + py * R * 0.85 };
  }
  function add(x, y) {
    pts.push({ x: x, y: y, t: performance.now() });
    if (pts.length > 140) pts.shift();
    wake();
  }
  function advance(dph) {
    var n = Math.max(1, Math.ceil(Math.abs(dph) / 0.05)), step = dph / n;
    for (var i = 0; i < n; i++) { phase += step; var p = posAt(phase); add(p.x, p.y); }
  }
  function flourish(x, y) {
    var now = performance.now(), a0 = Math.random() * 6.28, dir = Math.random() < 0.5 ? 1 : -1;
    for (var i = 0; i < 26; i++) {
      var k = i / 25, ang = a0 + dir * k * 4.4, r = 10 + 46 * k;
      burst.push({ x: x + Math.cos(ang) * r, y: y + Math.sin(ang) * r * 0.8, at: now + k * 380 });
    }
    wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(draw); }
  function draw(now) {
    raf = 0;
    g.clearRect(0, 0, W, H);
    while (burst.length && burst[0].at <= now) { var b = burst.shift(); pts.push({ x: b.x, y: b.y, t: now }); }
    while (pts.length && now - pts[0].t > LIFE) pts.shift();
    if (!pts.length && !burst.length) return;
    g.lineCap = "round"; g.lineJoin = "round";
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i];
      if (p1.t - p0.t > 160) continue;
      var al = 1 - (now - p1.t) / LIFE;
      if (al <= 0) continue;
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y);
      g.strokeStyle = "rgba(217,166,63," + (al * 0.22).toFixed(3) + ")";
      g.lineWidth = 3 + 11 * al; g.stroke();
      g.strokeStyle = "rgba(255,236,176," + al.toFixed(3) + ")";
      g.lineWidth = 0.8 + 3.6 * al; g.stroke();
    }
    var last = pts[pts.length - 1];
    if (last) {
      var fa = 1 - (now - last.t) / 280;
      if (fa > 0) {
        g.strokeStyle = "rgba(248,236,210," + fa.toFixed(3) + ")";
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(last.x + 30, last.y + 54); g.stroke();
        g.fillStyle = "rgba(217,166,63," + fa.toFixed(3) + ")";
        g.beginPath(); g.arc(last.x + 30, last.y + 54, 5, 0, 6.283); g.fill();
        g.fillStyle = "rgba(255,244,200," + fa.toFixed(3) + ")";
        g.beginPath(); g.arc(last.x, last.y, 4, 0, 6.283); g.fill();
      }
    }
    raf = requestAnimationFrame(draw);
  }

  var acted = false;
  doc.addEventListener("pointermove", function (e) { acted = true; add(e.clientX, e.clientY); }, { passive: true });
  doc.addEventListener("pointerdown", function (e) { acted = true; flourish(e.clientX, e.clientY); }, { passive: true });
  var lastY = window.pageYOffset;
  window.addEventListener("scroll", function () {
    var y = window.pageYOffset, dy = y - lastY;
    lastY = y;
    if (Math.abs(dy) < 2) return;
    acted = true;
    advance(Math.max(-1.5, Math.min(1.5, dy / 240)));
  }, { passive: true });

  // on the entrance page the baton gives a short demonstration until the visitor takes over
  if ($(".splash")) {
    setTimeout(function () {
      var t0 = performance.now();
      (function demo(now) {
        if (acted || doc.hidden) return;
        var d = (now - t0) / 1000;
        if (d > 7) return;
        var target = d * 1.25;
        if (target - phase > 0.02) advance(target - phase);
        requestAnimationFrame(demo);
      })(t0);
    }, 900);
  }
})();
