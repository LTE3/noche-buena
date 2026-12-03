/* Noche Buena v17 "Nieve" */
(function () {
  "use strict";
  window.__nb = true;
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- holly sprigs (drawn in, then sway) ---------- */
  var LEAF = "M0 0C4-7 9-9 14-8L18-14 24-8 31-11 31-3 40 0 31 3 31 11 24 8 18 14 14 8C9 9 4 7 0 0Z";
  var LEAVES = [
    [50, 166, -30, 1], [49, 150, 210, 1], [53, 122, -40, .95], [48, 104, 220, .95],
    [50, 76, -45, .85], [51, 58, 225, .8], [51, 32, -80, .7], [50, 26, 260, .65]
  ];
  var BERRIES = [[46, 142], [55, 140], [51, 149], [48, 92], [57, 90], [52, 99]];
  function sprig() {
    var s = '<svg viewBox="0 0 100 190" aria-hidden="true" focusable="false">';
    s += '<path class="stem" pathLength="1" d="M50 186 C46 150 58 120 48 88 C42 66 54 40 50 10"/>';
    LEAVES.forEach(function (l, i) {
      var d = (0.35 + i * 0.16).toFixed(2);
      s += '<g transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ') scale(' + l[3] + ')">' +
        '<g class="lf" style="animation-delay:calc(var(--hd,0s) + ' + d + 's)">' +
        '<path d="' + LEAF + '" fill="#1E6B45" stroke="#D5E8DD" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M3 0H31" stroke="#D5E8DD" stroke-width=".9" stroke-linecap="round" fill="none"/></g></g>';
    });
    BERRIES.forEach(function (b, i) {
      var d = (1.5 + i * 0.12).toFixed(2);
      s += '<g class="bry" style="animation-delay:calc(var(--hd,0s) + ' + d + 's)">' +
        '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="5.4" fill="#D3202D" stroke="#fff" stroke-width="1"/>' +
        '<circle cx="' + (b[0] - 1.7) + '" cy="' + (b[1] - 1.9) + '" r="1.4" fill="#fff" opacity=".85"/></g>';
    });
    return s + "</svg>";
  }
  var hollies = $$("[data-holly]");
  hollies.forEach(function (el, i) {
    el.innerHTML = sprig();
    el.style.setProperty("--hd", (i % 4) * 0.2 + "s");
    if (!el.parentNode.classList.contains("panel")) {
      requestAnimationFrame(function () { el.classList.add("go"); });
    }
  });

  /* ---------- scroll reveals ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- opening state ---------- */
  var open = new Date(NB.openingDate || 0), close = new Date(NB.closingDate || 0);
  function state() {
    var n = Date.now();
    if (n < open.getTime()) return "before";
    if (n < close.getTime()) return "open";
    return "after";
  }
  function dateText() {
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit"
      }).format(open);
    } catch (e) { return ""; }
  }
  var grid = $("[data-countdown]");
  var dateEl = $("[data-open-date]");
  var stateEl = $("[data-open-state]");
  var label = $("[data-cd-label]");
  var statusEl = $("[data-status]");
  var cd = grid ? {
    d: $("[data-cd=d]"), h: $("[data-cd=h]"), m: $("[data-cd=m]"), s: $("[data-cd=s]")
  } : null;
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var st = state();
    if (grid) {
      grid.hidden = st !== "before";
      if (label) label.hidden = st !== "before";
      if (dateEl) { dateEl.hidden = st !== "before"; if (st === "before") dateEl.textContent = "Opening night: " + dateText(); }
      if (stateEl) {
        stateEl.hidden = st === "before";
        stateEl.textContent = st === "open" ? "Now Open" : "See you next Navidad";
      }
      if (st === "before") {
        var t = Math.max(0, Math.floor((open.getTime() - Date.now()) / 1000));
        cd.d.textContent = pad(Math.floor(t / 86400));
        cd.h.textContent = pad(Math.floor(t % 86400 / 3600));
        cd.m.textContent = pad(Math.floor(t % 3600 / 60));
        cd.s.textContent = pad(t % 60);
      }
    }
    if (statusEl) {
      statusEl.textContent = st === "before" ? "Opening night: " + dateText() : st === "open" ? "Now Open" : "See you next Navidad";
    }
  }
  if (grid || statusEl) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- nav menu ---------- */
  var burger = $(".burger"), menu = $("#menu");
  function setMenu(openIt) {
    if (!burger || !menu) return;
    menu.hidden = !openIt;
    burger.setAttribute("aria-expanded", openIt ? "true" : "false");
    burger.setAttribute("aria-label", openIt ? "Close menu" : "Open menu");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () { setMenu(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- reserve and inquire buttons ---------- */
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; }
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) a.href = "mailto:" + NB.email;
  });
  $$("[data-soon]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var live = a.hasAttribute("data-inquire") ? NB.email : NB.reserveUrl;
      if (live) return;
      e.preventDefault();
      var msg = document.getElementById(a.getAttribute("data-soon"));
      if (msg) { msg.hidden = false; }
    });
  });

  /* ---------- facts from config ---------- */
  var hl = $("#hours-list");
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = "";
    NB.hours.forEach(function (h) {
      var row = document.createElement("div");
      var dt = document.createElement("dt"); dt.textContent = h.day;
      var dd = document.createElement("dd"); dd.textContent = h.time;
      row.appendChild(dt); row.appendChild(dd); hl.appendChild(row);
    });
  }
  var cl = $("[data-closed]"); if (cl && NB.closedLine) cl.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var maps = $("[data-maps]");
  if (maps) {
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $("[data-map=apple]", maps).href = "https://maps.apple.com/?q=" + q;
      $("[data-map=google]", maps).href = "https://www.google.com/maps/search/?api=1&query=" + q;
      maps.hidden = false;
    } else { maps.hidden = true; }
  }
  $$("[data-ig]").forEach(function (a) {
    if (NB.instagram) { a.href = "https://instagram.com/" + NB.instagram; a.hidden = false; } else { a.hidden = true; }
  });
})();
