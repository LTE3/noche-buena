/* Noche Buena v01 "Mockup Faithful": shared by splash and home. Facts come from window.NB. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.body.getAttribute("data-root") || "../../";
  var html = document.documentElement;
  html.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- palm frond fan (drawn here so the leaflets stay crisp) ---- */
  function buildPalm(host) {
    var NS = "http://www.w3.org/2000/svg", out = "", i, j, s;
    var fronds = [{ a: 14, L: 300 }, { a: 33, L: 330 }, { a: 52, L: 320 }, { a: 71, L: 290 }, { a: 86, L: 240 }];
    fronds.forEach(function (f, fi) {
      var r = Math.PI / 180, O = [-14, -14];
      var E = [O[0] + f.L * Math.cos(f.a * r), O[1] + f.L * Math.sin(f.a * r)];
      var C = [O[0] + f.L * 0.62 * Math.cos((f.a - 24) * r), O[1] + f.L * 0.62 * Math.sin((f.a - 24) * r)];
      var P = function (t) { return [(1 - t) * (1 - t) * O[0] + 2 * (1 - t) * t * C[0] + t * t * E[0], (1 - t) * (1 - t) * O[1] + 2 * (1 - t) * t * C[1] + t * t * E[1]]; };
      var T = function (t) { return Math.atan2(2 * (1 - t) * (C[1] - O[1]) + 2 * t * (E[1] - C[1]), 2 * (1 - t) * (C[0] - O[0]) + 2 * t * (E[0] - C[0])) / r; };
      out += '<path d="M' + O[0] + " " + O[1] + "Q" + C[0].toFixed(1) + " " + C[1].toFixed(1) + " " + E[0].toFixed(1) + " " + E[1].toFixed(1) + '" fill="none" stroke="#C98A32" stroke-width="1.6" opacity=".8"/>';
      for (j = 0; j < 15; j++) {
        var t = 0.14 + j * 0.058, p = P(t), ta = T(t);
        var len = 62 * Math.pow(Math.sin(Math.PI * Math.min(1, t + 0.05)), 0.55) + 8;
        for (s = -1; s <= 1; s += 2) {
          var ang = ta + s * (52 - t * 14);
          out += '<path transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ") rotate(" + ang.toFixed(1) + ")\" d=\"M0 0Q" + (len * 0.5).toFixed(1) + " -" + (len * 0.16).toFixed(1) + " " + len.toFixed(1) + " " + (s * 3).toFixed(1) + "Q" + (len * 0.5).toFixed(1) + " " + (len * 0.14).toFixed(1) + ' 0 0Z" fill="url(#pg' + ((j + fi) % 2) + ')"/>';
        }
      }
    });
    host.innerHTML = '<svg xmlns="' + NS + '" viewBox="0 0 330 330" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="pg0" x1="0" x2="1"><stop offset="0" stop-color="#0B2E1E"/><stop offset="1" stop-color="#1E6B45"/></linearGradient>' +
      '<linearGradient id="pg1" x1="0" x2="1"><stop offset="0" stop-color="#0F3D2E"/><stop offset="1" stop-color="#2F8A57"/></linearGradient></defs>' + out + "</svg>";
  }
  $$("[data-palm]").forEach(buildPalm);

  /* ---- flags ---- */
  var flags = NB.flags || [];
  $$("[data-flags]").forEach(function (ul) {
    ul.innerHTML = flags.map(function (f, i) {
      return '<li class="flag" style="--i:' + i + '"><img src="' + root + "assets/flags/" + f.code + "." + f.ext + '" alt="' + f.name + '" width="96" height="64" decoding="async"></li>';
    }).join("");
  });
  $$("[data-flag-cap]").forEach(function (el) { el.textContent = flags.map(function (f) { return f.name; }).join(" • "); });
  $$("[data-flags-mini]").forEach(function (el) {
    el.innerHTML = flags.map(function (f) { return '<img src="' + root + "assets/flags/" + f.code + "." + f.ext + '" alt="' + f.name + '" width="30" height="20" loading="lazy">'; }).join("");
  });

  /* ---- opening state + countdown ---- */
  var opening = Date.parse(NB.openingDate), closing = Date.parse(NB.closingDate);
  var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
  var dateTxt = "";
  if (!isNaN(opening)) {
    try {
      dateTxt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(opening));
    } catch (e) { dateTxt = ""; }
  }
  $$("[data-open-date]").forEach(function (el) { el.textContent = dateTxt; });
  var nums = { d: $$('[data-cd="d"]'), h: $$('[data-cd="h"]'), m: $$('[data-cd="m"]'), s: $$('[data-cd="s"]') };
  var lastState = "";
  function setAll(list, v) { list.forEach(function (el) { el.textContent = v; }); }
  function tick() {
    var now = Date.now(), st = now < opening ? "before" : (now < closing ? "open" : "after");
    if (st !== lastState) {
      html.classList.remove("is-before", "is-open", "is-after"); html.classList.add("is-" + st); lastState = st;
      $$("[data-status]").forEach(function (el) { el.textContent = st === "before" ? "Opening Night" : (st === "open" ? "Now Open" : "See you next Navidad"); });
    }
    if (st === "before") {
      var diff = Math.max(0, Math.floor((opening - now) / 1000));
      setAll(nums.d, pad(Math.floor(diff / 86400))); setAll(nums.h, pad(Math.floor(diff % 86400 / 3600)));
      setAll(nums.m, pad(Math.floor(diff % 3600 / 60))); setAll(nums.s, pad(diff % 60));
    }
  }
  var timer = null;
  function run() { tick(); if (!timer) timer = setInterval(tick, 1000); }
  function stop() { clearInterval(timer); timer = null; }
  if ($$("[data-cd],[data-status]").length) {
    run();
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : run(); });
  }

  /* ---- nav ---- */
  var burger = $(".burger"), panel = $(".panel");
  if (burger && panel) {
    var setMenu = function (open) { burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); panel.classList.toggle("open", open); };
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); burger.focus(); } });
    window.addEventListener("resize", function () { if (innerWidth >= 900) setMenu(false); });
  }

  /* ---- reserve + inquire wiring ---- */
  var toReserve = function (a) { a.setAttribute("href", "#reserve"); };
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; return; }
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var note = a.closest(".card").querySelector(".soon");
      if (note) { note.hidden = !note.hidden; }
    });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"); return; }
    if (a.hasAttribute("data-soon")) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var note = a.closest(".card").querySelector(".soon");
        if (note) { note.hidden = !note.hidden; }
      });
    } else { toReserve(a); }
  });

  /* ---- hours + location from config ---- */
  var hrs = $("[data-hours]");
  if (hrs && NB.hours) hrs.innerHTML = NB.hours.map(function (h) { return "<li><b>" + h.day + "</b><span>" + h.time + "</span></li>"; }).join("");
  $$("[data-closed]").forEach(function (el) { el.textContent = NB.closedLine || ""; });
  $$("[data-venue]").forEach(function (el) { el.textContent = NB.venue || ""; });
  $$("[data-area]").forEach(function (el) { el.textContent = NB.area || ""; });
  $$("[data-address]").forEach(function (el) { el.textContent = NB.address || ""; });
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
  $$("[data-map]").forEach(function (a) {
    if (!q) { a.hidden = true; return; }
    a.href = a.getAttribute("data-map") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
    a.target = "_blank"; a.rel = "noopener";
  });
  $$("[data-ig]").forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.href = "https://instagram.com/" + NB.instagram; a.target = "_blank"; a.rel = "noopener"; a.textContent = "@" + NB.instagram;
  });

  /* ---- smooth anchor scroll ---- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1), t = id && document.getElementById(id);
      if (!t || e.defaultPrevented) return;
      e.preventDefault(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---- scroll reveals (once) ---- */
  var rv = $$(".rv");
  if (rv.length) {
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      rv.forEach(function (el) { io.observe(el); });
    } else { rv.forEach(function (el) { el.classList.add("in"); }); }
  }
})();
