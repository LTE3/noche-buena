/* Noche Buena, El Tren. Shared by the entrance and home pages. Every query is guarded. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- date helpers (New York) ---------- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  function validDate(d) { return d && !isNaN(d.getTime()); }
  function phase(now) {
    if (validDate(openAt) && now < openAt) return "before";
    if (validDate(closeAt) && now >= closeAt) return "after";
    return validDate(openAt) ? "open" : "before";
  }
  function nyDateLine(d) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).formatToParts(d);
      var g = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ""; };
      return g("weekday") + ", " + g("month") + " " + g("day") + " • " + g("hour") + ":" + g("minute") + " " + g("dayPeriod");
    } catch (e) { return ""; }
  }
  function nyWeekday(d) {
    try { return new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(d).toLowerCase(); } catch (e) { return ""; }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- countdown / departure board ---------- */
  var boards = $$("[data-countdown]").map(function (el) {
    return {
      el: el,
      tiles: $("[data-cd-tiles]", el),
      status: $("[data-cd-status]", el),
      date: $("[data-cd-date]", el),
      cells: $$("[data-cd]", el)
    };
  });
  function setCell(cell, text) {
    if (cell.textContent === text) return;
    cell.textContent = text;
    if (reduce) return;
    cell.classList.remove("tick");
    void cell.offsetWidth;
    cell.classList.add("tick");
  }
  function renderBoards() {
    if (!boards.length) return;
    var now = new Date();
    var ph = phase(now);
    var diff = validDate(openAt) ? Math.max(0, openAt - now) : 0;
    var vals = {
      d: Math.floor(diff / 86400000),
      h: Math.floor(diff / 3600000) % 24,
      m: Math.floor(diff / 60000) % 60,
      s: Math.floor(diff / 1000) % 60
    };
    boards.forEach(function (b) {
      if (b.tiles) b.tiles.hidden = ph !== "before";
      if (b.status) {
        b.status.hidden = ph === "before";
        b.status.textContent = ph === "open" ? "Now Open" : ph === "after" ? "See you next Navidad" : "";
      }
      if (b.date) b.date.textContent = ph === "before" && validDate(openAt) ? nyDateLine(openAt) : "";
      if (ph === "before") b.cells.forEach(function (c) { setCell(c, pad(vals[c.getAttribute("data-cd")] || 0)); });
    });
  }
  renderBoards();
  var cdTimer = setInterval(function () { if (!document.hidden) renderBoards(); }, 1000);

  /* ---------- hours board rows ---------- */
  var rowsEl = $("#hours-rows");
  if (rowsEl && Array.isArray(NB.hours)) {
    var today = nyWeekday(new Date());
    var isOpen = phase(new Date()) === "open";
    NB.hours.forEach(function (h) {
      var row = document.createElement("div");
      row.className = "board-row";
      var d = document.createElement("span"); d.textContent = h.day || "";
      var t = document.createElement("span"); t.className = "t"; t.textContent = h.time || "";
      var s = document.createElement("span"); s.className = "s";
      if (isOpen && h.day && h.day.toLowerCase() === today) { s.textContent = "Tonight"; row.classList.add("today"); }
      row.appendChild(d); row.appendChild(t); row.appendChild(s);
      rowsEl.appendChild(row);
    });
    if (NB.closedLine) {
      var c = document.createElement("div");
      c.className = "board-row closed";
      c.textContent = NB.closedLine;
      rowsEl.appendChild(c);
    }
  }

  /* ---------- location ---------- */
  var locArea = $("#loc-area"), locVenue = $("#loc-venue"), locAddr = $("#loc-address");
  if (locArea && NB.area) locArea.textContent = NB.area;
  if (locVenue) {
    if (NB.venue) {
      locVenue.appendChild(document.createTextNode("Hosted at "));
      var st = document.createElement("strong"); st.textContent = NB.venue;
      locVenue.appendChild(st); locVenue.appendChild(document.createTextNode("."));
    } else locVenue.hidden = true;
  }
  if (locAddr) {
    if (NB.address) locAddr.textContent = NB.address; else locAddr.hidden = true;
  }
  var mapBtns = $("#map-btns");
  if (mapBtns && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var a1 = $("#map-apple"), a2 = $("#map-google");
    if (a1) a1.href = "https://maps.apple.com/?q=" + q;
    if (a2) a2.href = "https://www.google.com/maps/search/?api=1&query=" + q;
    mapBtns.hidden = false;
  }
  var ig = $("#ig-line");
  if (ig && NB.instagram) {
    var ia = document.createElement("a");
    ia.href = "https://instagram.com/" + encodeURIComponent(NB.instagram);
    ia.textContent = "Instagram @" + NB.instagram;
    ia.target = "_blank"; ia.rel = "noopener";
    ig.appendChild(ia); ig.hidden = false;
  }

  /* ---------- reserve links ---------- */
  var reserveUrl = NB.reserveUrl || "";
  $$("[data-reserve-link]").forEach(function (a) { if (reserveUrl) a.setAttribute("href", reserveUrl); });
  var mailHref = NB.email ? "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena: large party inquiry") : "";
  $$("[data-email-link]").forEach(function (a) { if (mailHref) a.setAttribute("href", mailHref); });

  /* ---------- tickets: tap to punch ---------- */
  function showMsg(ticket, text) {
    var m = $(".ticket-msg", ticket);
    if (!m) return;
    m.textContent = text; m.hidden = false;
  }
  $$(".ticket").forEach(function (ticket) {
    var btn = $("[data-punch]", ticket);
    if (!btn) return;
    var kind = btn.getAttribute("data-punch");
    if (kind === "url" && reserveUrl) btn.setAttribute("href", reserveUrl);
    btn.addEventListener("click", function (ev) {
      var go = null;
      if (kind === "url") {
        if (reserveUrl) go = reserveUrl;
        else { ev.preventDefault(); showMsg(ticket, "Reservations open soon. Check back shortly."); }
      } else if (mailHref) {
        go = mailHref;
      } else {
        ev.preventDefault();
        showMsg(ticket, "Email is coming soon. For now, pick a table above or check back shortly.");
      }
      if (ticket.classList.contains("punched") && go) { ev.preventDefault(); return; }
      ticket.classList.add("punched");
      if (go && go.indexOf("mailto:") !== 0) {
        ev.preventDefault();
        setTimeout(function () { window.location.href = go; }, reduce ? 0 : 420);
      }
    });
  });
  var privateBtn = $("[data-scroll-large]");
  if (privateBtn && !mailHref) {
    privateBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      var big = $('.ticket[data-ticket="large"]');
      if (big) {
        big.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        showMsg(big, "Email is coming soon. For now, pick a table above or check back shortly.");
      }
    });
  }
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) $$(".ticket.punched").forEach(function (t) { t.classList.remove("punched"); });
  });

  /* ---------- wagons ---------- */
  var readout = $("#flag-readout");
  $$(".w[data-flag]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (readout) readout.textContent = "Now boarding: " + b.getAttribute("data-flag");
      b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    });
    b.addEventListener("animationend", function (e) { if (e.animationName === "hop") b.classList.remove("hop"); });
  });

  /* ---------- locomotive toot ---------- */
  $$("[data-loco]").forEach(function (btn) {
    var steam = $(".steam", btn);
    btn.addEventListener("click", function () {
      if (!steam || reduce) return;
      for (var i = 0; i < 4; i++) {
        var p = document.createElement("b");
        p.style.setProperty("--n", i);
        steam.appendChild(p);
        (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600); })(p);
      }
    });
  });

  /* ---------- menu ---------- */
  var menuBtn = $("#menu-btn"), menu = $("#menu");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 820) setMenu(false); });
  }

  /* ---------- reveals: carriages couple as they arrive ---------- */
  var revealEls = $$(".rv, .rv-s");
  function showAll() { revealEls.forEach(function (el) { el.classList.add("in"); }); }
  if (reduce || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- pause loops when the tab is hidden ---------- */
  document.addEventListener("visibilitychange", function () {
    root.classList.toggle("paused", document.hidden);
    if (!document.hidden) renderBoards();
  });

  window.__nbReady = true;
})();
