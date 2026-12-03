/* Noche Buena x029: bonbon box. Shared by the entrance and the home page. */
(function () {
  "use strict";
  window.__nbReady = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? "0" + n : String(n); }

  /* ---------- countdown ---------- */
  function initCountdown() {
    var cells = $$("[data-cd]");
    var msg = $("[data-cd-msg]");
    var box = $("[data-cd-box]");
    if (!cells.length || !NB.openingDate) return;
    var open = new Date(NB.openingDate).getTime();
    var close = NB.closingDate ? new Date(NB.closingDate).getTime() : Infinity;
    var openText = "";
    try {
      var d = new Date(open);
      openText = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" }).format(d) +
        " at " + new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d);
    } catch (e) { openText = ""; }

    function tick() {
      var now = Date.now();
      if (now < open) {
        var s = Math.floor((open - now) / 1000);
        var vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
        cells.forEach(function (c) { c.textContent = pad(vals[c.getAttribute("data-cd")]); });
        if (box) box.hidden = false;
        if (msg) msg.textContent = openText;
      } else if (now < close) {
        if (box) box.hidden = true;
        if (msg) msg.textContent = "Now Open";
      } else {
        if (box) box.hidden = true;
        if (msg) msg.textContent = "See you next Navidad";
      }
    }
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  }

  /* ---------- entrance: open the box ---------- */
  function initEnter() {
    var link = $("[data-enter]");
    var stage = $("#stage");
    if (!link || !stage) return;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (stage.classList.contains("opening")) return;
      stage.classList.add("opening");
      var href = link.getAttribute("href");
      setTimeout(function () { window.location.href = href; }, 700);
    });
  }

  /* ---------- reserve wiring ---------- */
  function showSoon(a) {
    var id = a.getAttribute("data-soon");
    var n = id ? document.getElementById(id) : null;
    if (n) n.hidden = false;
  }
  function initReserve() {
    $$("[data-reserve]").forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute("href", NB.reserveUrl);
        a.removeAttribute("target");
      } else if (a.getAttribute("data-soon")) {
        a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
      }
    });
    $$("[data-inquire]").forEach(function (a) {
      if (NB.email) a.setAttribute("href", "mailto:" + NB.email);
      else a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
    });
  }

  /* ---------- facts from config ---------- */
  function initFacts() {
    var list = $("[data-hours]");
    if (list && NB.hours && NB.hours.length) {
      list.innerHTML = "";
      NB.hours.forEach(function (h) {
        var li = document.createElement("li");
        var b = document.createElement("b"); b.textContent = h.day;
        var s = document.createElement("span"); s.textContent = h.time;
        li.appendChild(b); li.appendChild(s); list.appendChild(li);
      });
    }
    var closed = $("[data-closed]");
    if (closed && NB.closedLine) closed.textContent = NB.closedLine;
    var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
    var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
    var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      var ap = $("[data-maps='apple']"), gg = $("[data-maps='google']");
      if (ap) { ap.href = "https://maps.apple.com/?q=" + q; ap.hidden = false; }
      if (gg) { gg.href = "https://www.google.com/maps/search/?api=1&query=" + q; gg.hidden = false; }
    }
    var ig = $("[data-ig]");
    if (ig && NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }
  }

  /* ---------- reveal + unwrap each chocolate as it arrives ---------- */
  function initReveal() {
    var items = $$(".rv");
    var pieces = $$("[data-piece]");
    if (reduce) pieces.forEach(function (p) { p.classList.add("on"); });
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("in"); });
      pieces.forEach(function (p) { p.classList.add("on"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        if (el.hasAttribute("data-piece")) setTimeout(function () { el.classList.add("on"); }, reduce ? 0 : 420);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- tap a chocolate: unwrap, then take bites ---------- */
  function initBites() {
    $$(".choc").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var piece = btn.closest("[data-piece]");
        if (piece && !piece.classList.contains("on")) { piece.classList.add("on"); return; }
        var n = (parseInt(btn.getAttribute("data-bite"), 10) || 0) + 1;
        if (n > 3) n = 0;
        btn.setAttribute("data-bite", String(n));
        btn.classList.remove("m-1", "m-2", "m-3", "chomp");
        if (n > 0) btn.classList.add("m-" + n);
        void btn.offsetWidth;
        btn.classList.add("chomp");
      });
    });
  }

  /* ---------- hero tray ---------- */
  function initTray() {
    var slots = $$(".slot2");
    var cap = $("[data-cap]");
    if (!slots.length) return;
    slots.forEach(function (s) {
      s.addEventListener("click", function () {
        var was = s.classList.contains("sel");
        slots.forEach(function (o) { o.classList.remove("sel"); });
        if (!was) { s.classList.add("sel"); if (cap) cap.textContent = s.getAttribute("data-name"); }
        else if (cap) cap.textContent = "Tap a bonbon";
      });
    });
  }

  /* ---------- dock: mark the section you are in ---------- */
  function initDock() {
    var links = $$(".dock a[data-sec]");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("act", a.getAttribute("data-sec") === en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "reserve", "hours", "location"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  function boot() {
    initCountdown();
    initEnter();
    initReserve();
    initFacts();
    initReveal();
    initBites();
    initTray();
    initDock();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
