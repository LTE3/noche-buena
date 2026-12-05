/* Noche Buena y05: Parranda. Shared by the entrance and home pages. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- countdown ---------- */
  var opening = new Date(NB.openingDate || "");
  var closing = new Date(NB.closingDate || "");
  function dateText() {
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric",
        hour: "numeric", minute: "2-digit"
      }).format(opening) + " ET";
    } catch (e) { return ""; }
  }
  var cds = $$("[data-countdown]");
  function tick() {
    var now = Date.now();
    cds.forEach(function (el) {
      var label = $("[data-cd-label]", el), nums = $("[data-cd-nums]", el), date = $("[data-cd-date]", el);
      var live = !isNaN(opening.getTime());
      if (live && now < opening.getTime()) {
        var s = Math.floor((opening.getTime() - now) / 1000);
        var map = {
          d: pad(Math.floor(s / 86400)), h: pad(Math.floor(s % 86400 / 3600)),
          m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60)
        };
        Object.keys(map).forEach(function (k) { var n = $("[data-cd-" + k + "]", el); if (n) n.textContent = map[k]; });
        if (label) label.textContent = "Opening Night";
        if (nums) nums.hidden = false;
        if (date) date.textContent = dateText();
      } else if (live && !isNaN(closing.getTime()) && now >= closing.getTime()) {
        if (nums) nums.hidden = true;
        if (label) label.textContent = "See you next Navidad";
        if (date) date.textContent = "";
      } else {
        if (nums) nums.hidden = true;
        if (label) label.textContent = "Now Open";
        if (date) date.textContent = "Thursday to Sunday, the doors are open";
      }
    });
  }
  if (cds.length) {
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", function () {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- entrance: knock, the doors swing open, we walk in ---------- */
  var gate = $("[data-gate]"), enter = $("[data-enter]");
  if (gate && enter) {
    var going = false;
    enter.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button > 0 || going) return;
      ev.preventDefault();
      going = true;
      var href = enter.getAttribute("href");
      if (reduce) { location.href = href; return; }
      gate.classList.add("is-open");
      setTimeout(function () { document.body.classList.add("is-leaving"); }, 520);
      setTimeout(function () { location.href = href; }, 880);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) { going = false; gate.classList.remove("is-open"); document.body.classList.remove("is-leaving"); }
    });
  }

  /* ---------- hero street: tap a door to open it; the parranda knocks once ---------- */
  var cells = $$(".cell");
  cells.forEach(function (c) {
    c.addEventListener("click", function () {
      c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
  });
  if (!reduce && cells.length) {
    cells.forEach(function (c, i) {
      setTimeout(function () {
        if (c.getAttribute("aria-pressed") === "true") return;
        c.classList.add("is-peek");
        setTimeout(function () { c.classList.remove("is-peek"); }, 560);
      }, 1100 + i * 150);
    });
  }

  /* ---------- section doors open as they arrive ---------- */
  var ports = $$("[data-portal]");
  function openPortal(t) { t.classList.add("open"); }
  if ("IntersectionObserver" in window) {
    var po = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        po.unobserve(t);
        setTimeout(function () { openPortal(t); }, reduce ? 0 : 160);
      });
    }, { threshold: 0.6 });
    ports.forEach(function (p) { po.observe(p); });
  } else { ports.forEach(openPortal); }

  /* ---------- scroll reveals ---------- */
  var rev = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (n) { ro.observe(n); });
  } else { rev.forEach(function (n) { n.classList.add("in"); }); }

  /* ---------- reserve links ---------- */
  var url = NB.reserveUrl || "";
  $$("[data-reserve-link]").forEach(function (a) { if (url) a.setAttribute("href", url); });
  $$("[data-reserve-btn]").forEach(function (a) {
    if (url) { a.setAttribute("href", url); return; }
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      var m = $("[data-msg]", a.closest(".rsv") || document);
      if (m) m.hidden = false;
    });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.addEventListener("click", function (ev) {
      var host = a.closest(".rsv, .extra");
      var m = host && $("[data-msg]", host);
      if (m) { ev.preventDefault(); m.hidden = false; return; }
      var r = $("#reserve");
      if (r) { ev.preventDefault(); r.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
    });
  });

  /* ---------- facts from config ---------- */
  var hoursList = $("[data-hours]");
  if (hoursList && NB.hours && NB.hours.length) {
    hoursList.innerHTML = "";
    NB.hours.forEach(function (h) {
      var li = document.createElement("li");
      var d = document.createElement("span"), dots = document.createElement("span"), t = document.createElement("span");
      d.className = "t-day"; dots.className = "t-dots"; t.className = "t-time";
      dots.setAttribute("aria-hidden", "true");
      d.textContent = h.day; t.textContent = h.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hoursList.appendChild(li);
    });
  }
  var closed = $("[data-closed]"); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
  $$("[data-maps]").forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.hidden = false;
    a.setAttribute("href", a.getAttribute("data-maps") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q);
  });
  var mapsRow = $("[data-maps-row]"); if (mapsRow && !NB.mapsQuery) mapsRow.hidden = true;
  $$("[data-ig]").forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.hidden = false;
    a.setAttribute("href", "https://instagram.com/" + NB.instagram);
  });

  /* ---------- menu ---------- */
  var mb = $("[data-menu-btn]"), mp = $("[data-menu]");
  if (mb && mp) {
    var setMenu = function (open) {
      mp.hidden = !open;
      mb.setAttribute("aria-expanded", open ? "true" : "false");
      mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    mb.addEventListener("click", function () { setMenu(mp.hidden); });
    $$("a", mp).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mp.hidden) { setMenu(false); mb.focus(); } });
    document.addEventListener("click", function (e) { if (!mp.hidden && !mp.contains(e.target) && !mb.contains(e.target)) setMenu(false); });
  }
})();
