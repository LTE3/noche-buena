/* Noche Buena x028: cookie tin. Shared by the entrance and the home page. */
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
        cells.forEach(function (c) { var v = vals[c.getAttribute("data-cd")]; c.textContent = pad(v); });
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

  /* ---------- entrance: pop the lid ---------- */
  function initEnter() {
    var link = $("[data-enter]");
    var tin = $("#tin");
    if (!link || !tin) return;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      if (reduce) return;
      e.preventDefault();
      if (tin.classList.contains("is-open")) return;
      tin.classList.add("is-open");
      var href = link.getAttribute("href");
      setTimeout(function () { window.location.href = href; }, 720);
    });
  }

  /* ---------- reserve wiring ---------- */
  function initReserve() {
    $$("[data-reserve]").forEach(function (a) {
      if (NB.reserveUrl) {
        a.setAttribute("href", NB.reserveUrl);
        a.removeAttribute("target");
      } else if (a.getAttribute("data-soon")) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var n = document.getElementById(a.getAttribute("data-soon"));
          if (n) n.hidden = false;
        });
      }
    });
    $$("[data-inquire]").forEach(function (a) {
      if (NB.email) {
        a.setAttribute("href", "mailto:" + NB.email);
      } else {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var n = document.getElementById(a.getAttribute("data-soon"));
          if (n) n.hidden = false;
        });
      }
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
    var btn = $(".burger"), menu = $("#menu");
    if (!btn || !menu) return;
    function set(open) {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function () { set(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
    if (window.matchMedia) {
      var mq = window.matchMedia("(min-width:900px)");
      var fn = function () { if (mq.matches) set(false); };
      if (mq.addEventListener) mq.addEventListener("change", fn);
    }
  }

  /* ---------- scroll reveals ---------- */
  function initReveal() {
    var items = $$(".rv");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) { items.forEach(function (n) { n.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- hero: lift a flag out of its cup ---------- */
  function initCups() {
    var cups = $$(".cup");
    var cap = $("[data-cap]");
    if (!cups.length) return;
    cups.forEach(function (c) {
      c.addEventListener("click", function () {
        var wasUp = c.classList.contains("up");
        cups.forEach(function (o) { o.classList.remove("up"); });
        if (!wasUp) {
          c.classList.add("up");
          if (cap) cap.textContent = c.getAttribute("data-name");
        } else if (cap) {
          cap.textContent = "Tap a cup to meet la familia";
        }
      });
    });
  }

  /* ---------- reserve: pick your cup ---------- */
  function initTabs() {
    var tabs = $$("[data-tab]");
    var panels = $$("[data-panel]");
    if (!tabs.length || !panels.length) return;
    function show(id, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-tab") === id;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(function (p) { p.hidden = p.id !== id; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(t.getAttribute("data-tab"), false); });
      t.addEventListener("keydown", function (e) {
        var j = -1;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        if (j > -1) { e.preventDefault(); show(tabs[j].getAttribute("data-tab"), true); }
      });
    });
    show(tabs[0].getAttribute("data-tab"), false);
  }

  function boot() {
    initCountdown();
    initEnter();
    initReserve();
    initFacts();
    initMenu();
    initReveal();
    initCups();
    initTabs();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
