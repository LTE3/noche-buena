/* Noche Buena v19 "Plata": shared by the splash and the home page. */
(function () {
  "use strict";
  window.__nbOK = 1;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  var XL = "http://www.w3.org/1999/xlink";

  /* ---------- silver tinsel strands with hanging, twinkling stars ---------- */
  function buildTinsel(svg) {
    var r = svg.getBoundingClientRect();
    var W = Math.round(r.width) || window.innerWidth, H = Math.round(r.height) || 180;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var n = Math.max(2, Math.round(W / 190)), sw = W / n;
    var strands = [
      { y: -6, drop: H * 0.36, off: 0, star: 17, delay: "0s" },
      { y: -10, drop: H * 0.5, off: sw / 2, star: 21, delay: "-2.4s" }
    ];
    if (W > 700) strands.push({ y: -4, drop: H * 0.24, off: sw * 0.25, star: 14, delay: "-4.1s" });
    var html = "", stars = [];
    strands.forEach(function (s) {
      var x0 = s.off - sw, d = "M" + x0 + "," + s.y;
      for (var k = 0; k < n + 2; k++) {
        var cx = x0 + sw * (k + 0.5), ex = x0 + sw * (k + 1);
        d += " Q" + cx + "," + (s.y + s.drop * 2) + " " + ex + "," + s.y;
        var lx = cx, ly = s.y + s.drop;
        if (lx > 12 && lx < W - 12) stars.push({ x: lx, y: ly, s: s.star });
      }
      html += '<path class="t-line" d="' + d + '"/>';
      html += '<path class="t-fur" d="' + d + '"/>';
      html += '<path class="t-fur2" d="' + d + '"/>';
      html += '<path class="t-shine" d="' + d + '" style="animation-delay:' + s.delay + '"/>';
    });
    stars.sort(function (a, b) { return a.x - b.x; });
    stars.forEach(function (st, i) {
      var dly = ((i % 18) * 0.32).toFixed(2);
      html += '<line class="t-cord" x1="' + st.x + '" y1="' + st.y + '" x2="' + st.x + '" y2="' + (st.y + 12) + '"/>';
      html += '<g class="tw" style="--d:' + dly + 's"><use href="#nb-star" x="' + (st.x - st.s / 2) + '" y="' + (st.y + 10) + '" width="' + st.s + '" height="' + st.s + '"/></g>';
    });
    svg.innerHTML = html;
    svg.__w = W;
  }
  var tins = $$("svg[data-tinsel]");
  tins.forEach(buildTinsel);
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      tins.forEach(function (t) {
        var w = Math.round(t.getBoundingClientRect().width);
        if (w && w !== t.__w) buildTinsel(t);
      });
    }, 200);
  });
  // stars outside the tinsel twinkle one after another too
  $$(".tw").filter(function (e) { return !e.closest("[data-tinsel]"); }).forEach(function (e, i) {
    e.style.setProperty("--d", ((i % 12) * 0.4).toFixed(1) + "s");
  });

  /* ---------- countdown + status ---------- */
  var openAt = new Date(NB.openingDate), closeAt = new Date(NB.closingDate);
  var TZ = "America/New_York";
  function f(opts, d) { return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: TZ }, opts)).format(d); }
  var longDate = isNaN(openAt) ? "" : f({ weekday: "long", month: "long", day: "numeric" }, openAt) + " at " + f({ hour: "numeric", minute: "2-digit" }, openAt) + ", New York time";
  var shortDate = isNaN(openAt) ? "" : f({ weekday: "long", month: "long", day: "numeric" }, openAt);
  var cd = $("#cd"), cdLabel = $("#cdLabel"), cdDate = $("#cdDate");
  var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  var statusEls = $$("[data-status]");
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function put(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function tick() {
    var now = Date.now(), state = now < +openAt ? "before" : (now < +closeAt ? "open" : "after");
    if (cd) cd.hidden = state !== "before";
    if (state === "before") {
      var t = Math.max(0, Math.floor((+openAt - now) / 1000));
      put(cells.d, pad(Math.floor(t / 86400)));
      put(cells.h, pad(Math.floor(t % 86400 / 3600)));
      put(cells.m, pad(Math.floor(t % 3600 / 60)));
      put(cells.s, pad(t % 60));
      put(cdLabel, "Opening Night"); put(cdDate, longDate);
    } else if (state === "open") {
      put(cdLabel, "Now Open"); put(cdDate, "Feliz Navidad, la casa is open.");
    } else {
      put(cdLabel, "See you next Navidad"); put(cdDate, "Thank you for celebrating with us.");
    }
    var s = state === "before" ? "Opening Night: " + shortDate : (state === "open" ? "Now Open" : "See you next Navidad");
    statusEls.forEach(function (e) { put(e, s); });
  }
  var timer = null;
  function startTimer() { if (timer || (!cd && !statusEls.length)) return; tick(); timer = setInterval(tick, 1000); }
  function stopTimer() { clearInterval(timer); timer = null; }
  startTimer();
  document.addEventListener("visibilitychange", function () { document.hidden ? stopTimer() : startTimer(); });

  /* ---------- flags (rendered from NB.flags; static HTML is the fallback) ---------- */
  var fl = $("#flags");
  if (fl && NB.flags && NB.flags.length) {
    var assets = document.body.getAttribute("data-assets") || "";
    fl.innerHTML = NB.flags.map(function (g, i) {
      return '<li class="flag" style="--i:' + i + '"><span class="fr"><img src="' + assets + "flags/" + g.code + "." + g.ext +
        '" alt="Flag of ' + g.name + '" width="96" height="64" decoding="async"></span></li>';
    }).join("");
  }

  /* ---------- nav ---------- */
  var burger = $("#burger"), panel = $("#navPanel");
  function setNav(open) {
    if (!burger || !panel) return;
    panel.hidden = !open;
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setNav(panel.hidden); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 860) setNav(false); });
  }

  /* ---------- reserve / inquire wiring ---------- */
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.setAttribute("rel", "noopener"); }
  });
  $$("[data-soon]").forEach(function (b) {
    var msg = document.getElementById("soon-" + b.getAttribute("data-soon"));
    b.addEventListener("click", function () {
      if (NB.reserveUrl) { window.location.href = NB.reserveUrl; return; }
      if (!msg) return;
      var show = msg.hidden;
      msg.hidden = !show;
      b.setAttribute("aria-expanded", show ? "true" : "false");
    });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"));
  });

  /* ---------- hours + location from config ---------- */
  var hl = $("#hoursList");
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = "";
    NB.hours.forEach(function (h) {
      var li = document.createElement("li"); li.className = "hr";
      li.innerHTML = '<span class="d"></span><span class="l" aria-hidden="true"></span><span class="t"></span>';
      li.children[0].textContent = h.day; li.children[2].textContent = h.time;
      hl.appendChild(li);
    });
  }
  var cl = $("#closedLine"); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var venue = $("#venue");
  if (venue && NB.venue) {
    venue.innerHTML = "Hosted at <strong></strong>.";
    venue.firstElementChild.textContent = NB.venue;
  }
  var addr = $("#address");
  if (addr) {
    addr.innerHTML = "<strong>Address:</strong> <span></span>";
    addr.lastElementChild.textContent = (NB.address || "Address coming soon");
  }
  var ar = $("#area"); if (ar && NB.area) ar.textContent = NB.area;
  var maps = $("#mapBtns");
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $('[data-map="apple"]').href = "https://maps.apple.com/?q=" + q;
      $('[data-map="google"]').href = "https://www.google.com/maps/search/?api=1&query=" + q;
    } else maps.hidden = true;
  }
  $$("[data-ig]").forEach(function (a) {
    if (NB.instagram) a.href = "https://instagram.com/" + NB.instagram; else a.hidden = true;
  });

  /* ---------- scroll reveals ---------- */
  $$("[data-stagger]").forEach(function (g) {
    $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--i", i); });
  });
  var rev = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("in"); });
})();
