/* Noche Buena y03. Shared by the entrance and the home page. Facts come from window.NB. */
(function () {
  "use strict";
  window.__nbReady = 1;

  var NB = window.NB || {};
  var TZ = "America/New_York";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isHome = document.body.getAttribute("data-page") === "home";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---------- string lights: clone the one swag to span the width ---------- */
  var LIGHT_W = 130;
  function buildLights() {
    $$("[data-lights]").forEach(function (box) {
      if (!box._tpl) {
        var first = $("svg", box);
        if (!first) return;
        box._tpl = first.cloneNode(true);
      }
      var n = Math.max(3, Math.ceil(box.clientWidth / LIGHT_W));
      if (n % 2 === 0) n += 1;
      if (box._n === n) return;
      box._n = n;
      box.textContent = "";
      for (var k = 0; k < n; k++) {
        var svg = box._tpl.cloneNode(true);
        $$(".bulb", svg).forEach(function (b, j) {
          /* switch-on wave runs left to right in about one second whatever the width */
          b.style.setProperty("--i", Math.round(((k * 4 + j) / (n * 4)) * 20));
        });
        box.appendChild(svg);
      }
      box.classList.add("built");
    });
  }
  var lightTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(lightTimer);
    lightTimer = setTimeout(buildLights, 150);
  });
  buildLights();

  /* ---------- opening countdown ---------- */
  var open = new Date(NB.openingDate).getTime();
  var close = new Date(NB.closingDate).getTime();

  function fmtOpen() {
    try {
      var d = new Date(open);
      var day = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric" }).format(d);
      var time = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(d);
      return day + " at " + time;
    } catch (e) { return ""; }
  }

  var labelEls = $$("[data-status-label]");
  var dateEls = $$("[data-open-date]");
  var wrapEls = $$("[data-cd-wrap]");
  var cells = {};
  ["d", "h", "m", "s"].forEach(function (k) { cells[k] = $$('[data-cd="' + k + '"]'); });

  function setText(list, t) { list.forEach(function (el) { el.textContent = t; }); }

  function tick() {
    if (document.hidden) return;
    var now = Date.now();
    if (isNaN(open)) { wrapEls.forEach(function (w) { w.hidden = true; }); return; }
    if (now < open) {
      var s = Math.floor((open - now) / 1000);
      setText(cells.d, "" + Math.floor(s / 86400));
      setText(cells.h, pad(Math.floor(s % 86400 / 3600)));
      setText(cells.m, pad(Math.floor(s % 3600 / 60)));
      setText(cells.s, pad(s % 60));
      return;
    }
    wrapEls.forEach(function (w) { w.hidden = true; });
    labelEls.forEach(function (el) { el.classList.add("is-open"); });
    if (!isNaN(close) && now >= close) {
      setText(labelEls, "See you next Navidad");
      setText(dateEls, "");
    } else {
      setText(labelEls, "Now Open");
      setText(dateEls, "Feliz Navidad, la casa is open.");
    }
    clearInterval(cdTimer);
  }
  setText(dateEls, fmtOpen());
  var cdTimer = setInterval(tick, 1000);
  tick();

  if (!isHome) return;

  /* ---------- mobile menu ---------- */
  var menuBtn = $("[data-menu-btn]");
  var menu = $("[data-menu]");
  function setMenu(on) {
    if (!menuBtn || !menu) return;
    menu.hidden = !on;
    menuBtn.setAttribute("aria-expanded", on ? "true" : "false");
    document.documentElement.classList.toggle("menu-open", on);
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* ---------- flags: tap one and it swings and names itself ---------- */
  var cap = $("[data-flagcap]");
  var capDefault = cap ? cap.textContent : "";
  var capTimer = 0;
  $$(".flag").forEach(function (f) {
    f.addEventListener("click", function () {
      var img = f.firstElementChild;
      if (img && img.animate && !reduce) {
        img.animate(
          [
            { transform: "rotate(0deg)" },
            { transform: "rotate(-7deg)", offset: 0.22 },
            { transform: "rotate(4deg)", offset: 0.5 },
            { transform: "rotate(-1.5deg)", offset: 0.78 },
            { transform: "rotate(0deg)" }
          ],
          { duration: 900, easing: "cubic-bezier(.23,1,.32,1)" }
        );
      }
      if (cap) {
        cap.textContent = f.getAttribute("data-name") || "";
        clearTimeout(capTimer);
        capTimer = setTimeout(function () { cap.textContent = capDefault; }, 3500);
      }
    });
  });

  /* ---------- reserve and inquire buttons ---------- */
  var soon = $("[data-soon]");
  var soonMail = $("[data-soon-mail]");
  function toReserve() {
    var r = $("#reserve");
    if (r && r.scrollIntoView) r.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  $$("[data-resv]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); return; }
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (soon) soon.hidden = false;
      toReserve();
    });
  });
  $$("[data-email]").forEach(function (a) {
    if (NB.email) {
      a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent(a.getAttribute("data-subject") || "Inquiry"));
      return;
    }
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (soonMail) soonMail.hidden = false;
      if (!a.closest("#reserve")) toReserve();
    });
  });
  if (NB.email) $$("[data-contact]").forEach(function (a) { a.setAttribute("href", "mailto:" + NB.email); a.hidden = false; });
  if (NB.instagram) $$("[data-ig]").forEach(function (a) { a.setAttribute("href", "https://instagram.com/" + encodeURIComponent(NB.instagram)); a.hidden = false; });

  /* ---------- hours ---------- */
  var list = $("[data-hours]");
  if (list && NB.hours && NB.hours.length) {
    var today = "";
    try { today = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long" }).format(new Date()); } catch (e) {}
    list.textContent = "";
    NB.hours.forEach(function (h) {
      var li = document.createElement("li");
      if (h.day === today) li.className = "today";
      var d = document.createElement("span"); d.className = "hd"; d.textContent = h.day;
      var l = document.createElement("span"); l.className = "hl";
      var t = document.createElement("span"); t.className = "ht"; t.textContent = h.time;
      li.appendChild(d); li.appendChild(l); li.appendChild(t);
      list.appendChild(li);
    });
  }
  var closed = $("[data-closed]");
  if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* ---------- location ---------- */
  var area = $("[data-area]"); if (area && NB.area) area.textContent = NB.area;
  var venue = $("[data-venue]");
  if (venue) { if (NB.venue) venue.textContent = "Hosted at " + NB.venue; else venue.hidden = true; }
  var addr = $("[data-address]"); if (addr && NB.address) addr.textContent = NB.address;
  var maps = $("[data-maps]");
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $('[data-map="apple"]', maps), go = $('[data-map="google"]', maps);
    if (ap) ap.setAttribute("href", "https://maps.apple.com/?q=" + q);
    if (go) go.setAttribute("href", "https://www.google.com/maps/search/?api=1&query=" + q);
    maps.hidden = false;
  }

  /* ---------- scroll reveals ---------- */
  var rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rv.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }
})();
