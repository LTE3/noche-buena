/* Noche Buena v08 "El Arbol". Shared by the entrance and the home page. */
(function () {
  "use strict";
  window.__nbReady = true;
  var NB = window.NB || {};
  var page = document.body.getAttribute("data-page") || "home";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- text from config ---------- */
  $$("[data-nb]").forEach(function (el) {
    var v = NB[el.getAttribute("data-nb")];
    if (v) el.textContent = v;
  });

  /* ---------- reserve / inquire links ---------- */
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) a.setAttribute("href", "mailto:" + NB.email);
  });

  /* ---------- opening state / countdown ---------- */
  var openAt = new Date(NB.openingDate || 0).getTime();
  var closeAt = new Date(NB.closingDate || 0).getTime();
  function phase() {
    var now = Date.now();
    if (now < openAt) return "before";
    if (now < closeAt) return "open";
    return "after";
  }
  var openFmt = "";
  try {
    openFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(openAt));
  } catch (e) { openFmt = ""; }
  var openDay = "";
  try {
    openDay = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "long", day: "numeric" }).format(new Date(openAt));
  } catch (e) { openDay = ""; }

  var cdWrap = $("#cd"), openLine = $("#openLine"), badgeLive = $("#liveBadge");
  var cdNums = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
  var secBall = $("#cdSecItem");
  var timer = 0;
  function tick() {
    var p = phase();
    if (p === "before") {
      var diff = Math.max(0, openAt - Date.now());
      var s = Math.floor(diff / 1000);
      var vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(cdNums).forEach(function (k) { if (cdNums[k]) cdNums[k].textContent = pad2(vals[k]); });
      if (cdWrap) cdWrap.hidden = false;
      if (openLine) { openLine.classList.remove("big"); openLine.textContent = openFmt ? "Opening night: " + openFmt : "Opening night"; }
      if (badgeLive) { badgeLive.textContent = openDay ? "Opens " + openDay : "Opening soon"; badgeLive.classList.remove("live"); }
      if (secBall && !reduce) restart(secBall, "swing");
      if (secBall) secBall.style.setProperty("--a", "6");
    } else {
      if (cdWrap) cdWrap.hidden = true;
      var txt = p === "open" ? "Now Open" : "See you next Navidad";
      if (openLine) { openLine.classList.add("big"); openLine.textContent = txt; }
      if (badgeLive) { badgeLive.textContent = txt; badgeLive.classList.add("live"); }
    }
  }
  function startTimer() { stopTimer(); tick(); if (phase() === "before") timer = setInterval(tick, 1000); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = 0; } }
  if (cdWrap || openLine || badgeLive) {
    startTimer();
    document.addEventListener("visibilitychange", function () { if (document.hidden) stopTimer(); else startTimer(); });
  }

  /* ---------- light strings ---------- */
  var scrollBulbs = [];
  function buildStrings() {
    scrollBulbs = [];
    $$("[data-string]").forEach(function (el) {
      el.innerHTML = "";
      var W = el.clientWidth;
      if (!W) return;
      var D = parseFloat(el.getAttribute("data-sag")) || 20;
      var auto = el.hasAttribute("data-auto");
      var n = Math.max(5, Math.round(W / 38));
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", W); svg.setAttribute("height", el.clientHeight);
      svg.setAttribute("viewBox", "0 0 " + W + " " + el.clientHeight);
      svg.setAttribute("aria-hidden", "true");
      var path = document.createElementNS(NS, "path");
      path.setAttribute("class", "wire-p");
      path.setAttribute("d", "M0 4 Q " + (W / 2) + " " + (4 + 2 * D) + " " + W + " 4");
      svg.appendChild(path);
      el.appendChild(svg);
      for (var i = 0; i < n; i++) {
        var u = (i + 0.5) / n;
        var b = document.createElement("i");
        b.className = "bulb";
        b.style.left = (u * W).toFixed(1) + "px";
        b.style.top = (4 + 4 * D * u * (1 - u)).toFixed(1) + "px";
        b.style.setProperty("--k", i);
        b.style.setProperty("--dl", ((i % 10) * 45) + "ms");
        b.appendChild(document.createElement("b"));
        el.appendChild(b);
        if (reduce) b.classList.add("on");
        else if (auto) { (function (bb, idx) { setTimeout(function () { bb.classList.add("on"); }, 450 + idx * 80); })(b, i); }
        else scrollBulbs.push({ el: b, y: 0, on: false });
      }
    });
    measure();
  }
  function measure() {
    var sy = window.pageYOffset;
    scrollBulbs.forEach(function (o) { o.y = o.el.getBoundingClientRect().top + sy; });
    updateLights();
  }
  function updateLights() {
    var line = window.pageYOffset + window.innerHeight * 0.88;
    for (var i = 0; i < scrollBulbs.length; i++) {
      var o = scrollBulbs[i], on = o.y < line;
      if (on !== o.on) { o.on = on; o.el.classList.toggle("on", on); }
    }
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; updateLights(); });
  }
  buildStrings();
  window.addEventListener("scroll", onScroll, { passive: true });
  var rz = 0, lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (window.innerWidth !== lastW) { lastW = window.innerWidth; buildStrings(); } else measure();
    }, 150);
  });
  window.addEventListener("load", function () { setTimeout(measure, 60); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(measure, 60); });

  /* ---------- star: tap to flash every lit bulb ---------- */
  var tree = $(".arbol") || document.body;
  var starBtn = $("[data-star]");
  if (starBtn) {
    starBtn.addEventListener("click", function () {
      if (reduce) return;
      tree.classList.remove("celebrate"); void tree.offsetWidth; tree.classList.add("celebrate");
      setTimeout(function () { tree.classList.remove("celebrate"); }, 2200);
    });
  }

  /* ---------- ornaments (flags) ---------- */
  var orns = $$(".orn");
  var nameEl = $("#ornName");
  function kick(el, amp, delay) {
    if (reduce) return;
    el.style.setProperty("--a", amp.toFixed(1));
    el.style.setProperty("--ad", delay + "ms");
    restart(el, "swing");
  }
  orns.forEach(function (o, i) {
    o.addEventListener("animationend", function () { o.classList.remove("swing"); });
    o.addEventListener("click", function () {
      if (nameEl) nameEl.textContent = o.getAttribute("data-name") || "";
      var dir = Math.random() < 0.5 ? -1 : 1;
      kick(o, dir * 17, 0);
      [1, 2].forEach(function (d) {
        var f = d === 1 ? 0.55 : 0.28;
        if (orns[i - d]) kick(orns[i - d], -dir * 17 * f, d * 90);
        if (orns[i + d]) kick(orns[i + d], -dir * 17 * f, d * 90);
      });
    });
  });
  if (orns[4]) setTimeout(function () { kick(orns[4], 7, 0); }, 1700);

  /* ---------- menu ---------- */
  var burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    function setMenu(open) {
      menu.hidden = !open;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    burger.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
  }

  /* ---------- hours ---------- */
  var hoursList = $("#hoursList");
  if (hoursList && NB.hours) {
    var today = "";
    try { today = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(new Date()); } catch (e) {}
    hoursList.innerHTML = "";
    NB.hours.forEach(function (h) {
      var li = document.createElement("li");
      if (h.day === today) li.className = "today";
      var d = document.createElement("span"); d.className = "day"; d.textContent = h.day;
      var dots = document.createElement("span"); dots.className = "dots"; dots.setAttribute("aria-hidden", "true");
      var t = document.createElement("span"); t.className = "time"; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hoursList.appendChild(li);
    });
  }
  var closed = $("#closedLine");
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
  var maps = $("#maps");
  if (maps) {
    if (q) {
      var a1 = $("#mapApple"), a2 = $("#mapGoogle");
      if (a1) a1.href = "https://maps.apple.com/?q=" + q;
      if (a2) a2.href = "https://www.google.com/maps/search/?api=1&query=" + q;
      maps.hidden = false;
    } else maps.hidden = true;
  }
  var ig = $("#ig"), igLink = $("#igLink");
  if (ig && igLink && NB.instagram) { igLink.href = "https://instagram.com/" + encodeURIComponent(NB.instagram); ig.hidden = false; }

  /* ---------- gifts ---------- */
  $$("[data-gift]").forEach(function (g) {
    var btn = $("[data-gift-btn]", g), msg = $(".gift-msg", g);
    if (!btn) return;
    var kind = btn.getAttribute("data-gift-btn");
    btn.addEventListener("click", function () {
      var url = kind === "large" ? (NB.email ? "mailto:" + NB.email : "") : (NB.reserveUrl || "");
      if (url) {
        if (kind === "large") window.location.href = url; else window.open(url, "_blank", "noopener");
        return;
      }
      var open = !g.classList.contains("open");
      g.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (msg) msg.hidden = !open;
    });
  });

  /* ---------- scroll reveals ---------- */
  var rv = $$(".rv");
  if (rv.length) {
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- entrance: light up, then walk in ---------- */
  var enter = $("#enter");
  if (enter && page === "splash") {
    enter.addEventListener("click", function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      var href = enter.getAttribute("href");
      $$(".bulb").forEach(function (b) { b.classList.add("on"); });
      document.body.classList.add("celebrate");
      setTimeout(function () { window.location.href = href; }, 380);
    });
  }
})();
