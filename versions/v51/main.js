/* Noche Buena v51: El Abanico. Shared by the entrance and the home page. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var assets = document.body.getAttribute("data-assets") || "";

  /* ---------- the fan ---------- */
  var TASSEL = '<span class="tassel" aria-hidden="true"><svg viewBox="0 0 24 40"><path d="M12 0V11" stroke="#e0343f" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="12" cy="14" r="4" fill="#e0a93b" stroke="#7a4f12" stroke-width=".8"/><path d="M7 17h10l3.4 21H3.6z" fill="#b3122a" stroke="#f7d98a" stroke-width=".8"/><path d="M8.5 22h7M7.6 27h8.8M6.8 32h10.4" stroke="#f7d98a" stroke-width=".7" fill="none"/><path d="M5 38h14" stroke="#e0a93b" stroke-width="1.6" stroke-linecap="round"/></svg></span>';

  function buildFan(host) {
    var n = parseInt(host.getAttribute("data-fan"), 10) || 9;
    var pitch = parseFloat(host.getAttribute("data-pitch")) || 20;
    var withFlags = host.hasAttribute("data-flags");
    var k = (2 * Math.tan(pitch * Math.PI / 360) * 1.05).toFixed(3);
    var flags = NB.flags || [];
    host.style.setProperty("--n", n);
    host.style.setProperty("--k", k);
    if (host.getAttribute("data-tassel") === "0") host.classList.add("nt");
    var h = "";
    for (var i = 0; i < n; i++) {
      var o = i - (n - 1) / 2;
      var a = (o * pitch).toFixed(2);
      h += '<span class="blade" style="--i:' + i + ";--o:" + o + ";--a:" + a + 'deg">' +
        '<span class="rim"></span><span class="pan"></span>' +
        '<svg class="flw f1" viewBox="0 0 40 40" aria-hidden="true"><use href="#flower"/></svg>' +
        '<svg class="flw f2" viewBox="0 0 40 40" aria-hidden="true"><use href="#flower"/></svg>';
      if (withFlags && flags[i]) {
        var f = flags[i];
        h += '<span class="flag"><img src="' + assets + "/flags/" + f.code + "." + f.ext + '" alt="' + f.name + '" width="60" height="40" decoding="async"></span>';
      }
      h += "</span>";
    }
    h += '<span class="pivot" aria-hidden="true"></span>';
    if (!host.classList.contains("nt")) h += TASSEL;
    host.innerHTML = h;
  }

  var toggleLabels = [];
  function setOpen(host, on) {
    host.classList.toggle("is-open", on);
    $$("[data-fan-toggle]").forEach(function (b) {
      if (b.getAttribute("data-target") === host.id) b.textContent = on ? "Fold the fan" : "Open the fan";
    });
  }

  var fans = $$("[data-fan]");
  fans.forEach(buildFan);

  fans.forEach(function (host) {
    var mode = host.getAttribute("data-open");
    if (host.hasAttribute("data-tap")) {
      host.addEventListener("click", function () { setOpen(host, !host.classList.contains("is-open")); });
    }
    if (mode === "load") {
      if (reduce) setOpen(host, true);
      else setTimeout(function () { setOpen(host, true); }, 260);
    }
  });

  $$("[data-fan-toggle]").forEach(function (b) {
    var host = document.getElementById(b.getAttribute("data-target"));
    if (!host) return;
    b.addEventListener("click", function () { setOpen(host, !host.classList.contains("is-open")); });
  });

  /* fans that open when seen, or breathe open and shut while visible */
  var viewFans = fans.filter(function (f) { var m = f.getAttribute("data-open"); return m === "view" || m === "loop"; });
  var visible = new Set();
  if (viewFans.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      viewFans.forEach(function (f) { setOpen(f, true); });
    } else {
      var fio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            visible.add(e.target);
            if (!e.target.classList.contains("is-open")) setOpen(e.target, true);
          } else visible.delete(e.target);
        });
      }, { threshold: 0.35 });
      viewFans.forEach(function (f) { fio.observe(f); });
      setInterval(function () {
        if (document.hidden) return;
        viewFans.forEach(function (f) {
          if (f.getAttribute("data-open") === "loop" && visible.has(f)) setOpen(f, !f.classList.contains("is-open"));
        });
      }, 3600);
    }
  }

  /* ---------- half-fan ornaments (ribs draw in) ---------- */
  $$("[data-orn]").forEach(function (el) {
    var cx = 60, cy = 62, r = 54, svg = '<svg class="orn" viewBox="0 0 120 66" aria-hidden="true">';
    var idx = 0;
    for (var a = -72; a <= 72; a += 18) {
      var rad = a * Math.PI / 180;
      var x = (cx + r * Math.sin(rad)).toFixed(1), y = (cy - r * Math.cos(rad)).toFixed(1);
      svg += '<line pathLength="1" style="--k:' + idx + '" x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '"/>';
      idx++;
    }
    var r1 = (cx + r * Math.sin(-72 * Math.PI / 180)).toFixed(1), y1 = (cy - r * Math.cos(-72 * Math.PI / 180)).toFixed(1);
    var r2 = (cx + r * Math.sin(72 * Math.PI / 180)).toFixed(1);
    svg += '<path pathLength="1" style="--k:5" d="M' + r1 + " " + y1 + " A" + r + " " + r + " 0 0 1 " + r2 + " " + y1 + '"/>';
    svg += '<circle cx="60" cy="62" r="3.4"/></svg>';
    el.innerHTML = svg;
  });

  /* ---------- countdown / status ---------- */
  var open = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00").getTime();
  var close = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00").getTime();
  var dateText = "";
  try {
    dateText = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(open));
  } catch (e) { dateText = ""; }
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  function tick() {
    var now = Date.now(), cd = $("[data-cd]"), state = $("[data-state]"), dateEl = $("[data-open-date]"), label = $("[data-cd-label]");
    var stat = $("[data-status]");
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      var set = function (k, v) { var e = $("[data-" + k + "]"); if (e) e.textContent = v; };
      set("d", pad(d)); set("h", pad(h)); set("m", pad(m)); set("s", pad(sec));
      if (cd) cd.hidden = false;
      if (state) state.hidden = true;
      if (label) label.hidden = false;
      if (dateEl) dateEl.textContent = dateText ? "Doors open " + dateText + " (New York time)" : "";
      var st1 = dateText ? "Opening night: " + dateText : "Opening night is coming";
      if (stat && stat.textContent !== st1) stat.textContent = st1;
    } else {
      if (cd) cd.hidden = true;
      if (label) label.hidden = true;
      if (dateEl) dateEl.textContent = "";
      var txt = now < close ? "Now Open" : "See you next Navidad";
      if (state) { state.hidden = false; state.textContent = txt; }
      var st2 = now < close ? "Now open. Feliz Navidad, la casa is open." : "See you next Navidad";
      if (stat && stat.textContent !== st2) stat.textContent = st2;
    }
  }
  if ($("[data-cd]") || $("[data-status]")) {
    tick();
    setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ---------- sub-line from config ---------- */
  var sl = $("[data-subline]");
  if (sl && NB.subline) sl.textContent = NB.subline;

  /* ---------- reveals ---------- */
  var rvs = $$(".rv");
  if (rvs.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      rvs.forEach(function (e) { e.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      rvs.forEach(function (e) { io.observe(e); });
    }
  }

  /* ---------- nav menu ---------- */
  var burger = $("[data-burger]"), menu = $("#menu");
  if (burger && menu) {
    var setMenu = function (on) {
      menu.classList.toggle("open", on);
      burger.setAttribute("aria-expanded", on ? "true" : "false");
      burger.setAttribute("aria-label", on ? "Close menu" : "Open menu");
    };
    burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 760) setMenu(false); });
  }

  /* ---------- reserve cards: closed fans that open ---------- */
  $$("[data-rcard]").forEach(function (card) {
    var head = $(".rhead", card), body = $(".rbody", card), fan = $(".fan", card), more = $(".rmore", card);
    if (!head || !body) return;
    head.addEventListener("click", function () {
      var on = head.getAttribute("aria-expanded") !== "true";
      head.setAttribute("aria-expanded", on ? "true" : "false");
      body.hidden = !on;
      if (fan) setOpen(fan, on);
      if (more) more.textContent = on ? "Close" : "Open";
    });
  });

  var url = (NB.reserveUrl || "").trim();
  $$("[data-reserve-hero]").forEach(function (a) { if (url) a.setAttribute("href", url); });
  $$("[data-reserve]").forEach(function (a) {
    var soon = $(".soon", a.closest(".ract") || document);
    if (url) { a.setAttribute("href", url); return; }
    a.setAttribute("href", "#reserve");
    a.addEventListener("click", function (e) { e.preventDefault(); if (soon) soon.hidden = false; });
  });
  var email = (NB.email || "").trim();
  $$("[data-inquire]").forEach(function (a) {
    var soon = $(".soon", a.closest(".ract") || a.parentNode);
    if (email) { a.setAttribute("href", "mailto:" + email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.setAttribute("href", "#reserve");
    a.addEventListener("click", function () { if (soon) soon.hidden = false; });
  });

  /* ---------- hours ---------- */
  var hostH = $("[data-hours]");
  if (hostH && NB.hours && NB.hours.length) {
    var today = "";
    try { today = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(new Date()); } catch (e) {}
    hostH.innerHTML = NB.hours.map(function (r) {
      return '<li class="hrow' + (r.day === today ? " today" : "") + '"><span class="hd">' + r.day + '</span><span class="dots" aria-hidden="true"></span><span class="ht">' + r.time + "</span></li>";
    }).join("");
  }
  var closed = $("[data-closed]");
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var v = $("[data-venue]"), ar = $("[data-area]"), ad = $("[data-address]");
  if (v && NB.venue) v.textContent = NB.venue;
  if (ar && NB.area) ar.textContent = NB.area;
  if (ad && NB.address) ad.textContent = NB.address;
  var maps = $("[data-maps]");
  if (maps) {
    var q = (NB.mapsQuery || "").trim();
    if (q) {
      var ap = $("[data-apple]"), gg = $("[data-google]");
      if (ap) ap.setAttribute("href", "https://maps.apple.com/?q=" + encodeURIComponent(q));
      if (gg) gg.setAttribute("href", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q));
      maps.hidden = false;
    } else maps.hidden = true;
  }
  var ig = $("[data-ig]");
  if (ig && NB.instagram) { ig.setAttribute("href", "https://instagram.com/" + NB.instagram); ig.hidden = false; }

  /* ---------- fringe sways with scroll ---------- */
  if (!reduce && $(".fringe")) {
    var last = window.scrollY, sway = 0, raf = 0;
    var step = function () {
      sway *= 0.9;
      if (Math.abs(sway) < 0.05) { sway = 0; raf = 0; root.style.setProperty("--sway", "0"); return; }
      root.style.setProperty("--sway", sway.toFixed(2));
      raf = requestAnimationFrame(step);
    };
    window.addEventListener("scroll", function () {
      var y = window.scrollY, d = y - last; last = y;
      sway = Math.max(-7, Math.min(7, sway + d * 0.12));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
  }

  window.__nb = true;
})();
