/* Noche Buena x030: twelve grapes. Shared by the entrance and the home page. */
(function () {
  "use strict";
  window.__nbReady = true;

  var NB = window.NB || {};
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var root = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? "0" + n : String(n); }

  /* ---------- pause loops when tab hidden ---------- */
  document.addEventListener("visibilitychange", function () {
    root.classList.toggle("paused", document.hidden);
  });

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

  /* ---------- entrance: clock strikes midnight ---------- */
  function initEnter() {
    var link = $("[data-enter]");
    var clock = $("#clock");
    if (!link || !clock) return;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (clock.classList.contains("strike")) return;
      clock.classList.add("strike");
      var href = link.getAttribute("href");
      setTimeout(function () { window.location.href = href; }, 800);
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

  /* ---------- menu ---------- */
  function initMenu() {
    var burger = $("#burger");
    var menu = $("#menu");
    if (!burger || !menu) return;
    function set(open) {
      menu.hidden = !open;
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.textContent = open ? "Close" : "Menu";
    }
    burger.addEventListener("click", function () { set(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { set(false); burger.focus(); } });
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    var items = $$(".rv");
    if (!items.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- flag grapes ---------- */
  function initBunch() {
    var gf = $$(".gf");
    var cap = $("[data-cap]");
    if (!gf.length) return;
    gf.forEach(function (g) {
      g.addEventListener("click", function () {
        g.classList.remove("pop");
        void g.offsetWidth;
        g.classList.add("pop");
        if (cap) cap.textContent = g.getAttribute("data-name");
      });
    });
  }

  /* ---------- chimes: scroll maps to 11:59:48 -> 12:00:00 ---------- */
  var SECS = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12];
  function initChimes() {
    var marks = $$("[data-chime]").filter(function (el) { return el.hasAttribute("data-chime"); });
    var grapes = $$("[data-gr] .grape");
    var nEl = $("[data-n]");
    var tEl = $("[data-time]");
    var bell = $(".bell");
    var sh = $(".hud-clock .sh"), mh = $(".hud-clock .mh"), hh = $(".hud-clock .hh");
    var final = $("#final");
    if (!marks.length) return;
    marks.sort(function (a, b) { return parseInt(a.getAttribute("data-chime"), 10) - parseInt(b.getAttribute("data-chime"), 10); });
    var current = 0, queued = false, fired = false;

    function render(n) {
      var secs = SECS[n - 1];
      var s = 48 + secs;
      if (nEl) nEl.textContent = String(n);
      if (tEl) tEl.textContent = s >= 60 ? "12:00:00 AM" : "11:59:" + pad(s) + " PM";
      grapes.forEach(function (g, i) { g.classList.toggle("eaten", n === 12 ? true : i < n - 1); });
      marks.forEach(function (m) {
        var k = parseInt(m.getAttribute("data-chime"), 10);
        m.classList.toggle("eaten", k < n);
      });
      if (sh) sh.setAttribute("transform", "rotate(" + (((s % 60) * 6)) + " 20 20)");
      if (mh) mh.setAttribute("transform", "rotate(" + (354 + secs * 0.5) + " 20 20)");
      if (hh) hh.setAttribute("transform", "rotate(" + (359 + secs * 0.08) + " 20 20)");
      if (bell && !reduce) {
        bell.classList.remove("rung");
        void bell.getBoundingClientRect();
        bell.classList.add("rung");
      }
      if (n === 12 && final && !fired) { fired = true; final.classList.add("midnight"); }
    }

    function update() {
      queued = false;
      var vh = window.innerHeight || 700;
      var n = 1;
      marks.forEach(function (m) {
        if (m.getBoundingClientRect().top <= vh * 0.6) n = Math.max(n, parseInt(m.getAttribute("data-chime"), 10));
      });
      var doc = document.documentElement;
      if (window.scrollY + vh >= doc.scrollHeight - 6) n = 12;
      if (n !== current) { current = n; render(n); }
    }
    function onScroll() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    current = 1; render(1);
    update();
  }

  function boot() {
    initCountdown();
    initEnter();
    initReserve();
    initFacts();
    initMenu();
    initReveal();
    initBunch();
    initChimes();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
