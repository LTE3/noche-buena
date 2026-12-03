/* Noche Buena v42: El Telon behaviour. Shared by the entrance and home pages. */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.documentElement;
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
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
        var map = { d: pad(d), h: pad(h), m: pad(m), s: pad(sec) };
        Object.keys(map).forEach(function (k) { var n = $("[data-cd-" + k + "]", el); if (n) n.textContent = map[k]; });
        if (nums) nums.hidden = false;
        if (date) date.textContent = dateText();
      } else if (live && !isNaN(closing.getTime()) && now >= closing.getTime()) {
        if (nums) nums.hidden = true;
        if (label) label.textContent = "See you next Navidad";
        if (date) date.textContent = "";
      } else {
        if (nums) nums.hidden = true;
        if (label) label.textContent = "Now Open";
        if (date) date.textContent = "Thursday to Sunday, the curtain is up";
      }
    });
  }
  if (cds.length) {
    tick();
    var timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { clearInterval(timer); } else { tick(); clearInterval(timer); timer = setInterval(tick, 1000); }
    });
  }

  /* ---------- footlights: build bulbs, light them in sequence ---------- */
  var lights = $$("[data-footlights]");
  lights.forEach(function (row) {
    var count = parseInt(row.getAttribute("data-footlights"), 10) || 13;
    for (var i = 0; i < count; i++) {
      var b = document.createElement("span");
      b.className = "bulb";
      b.style.setProperty("--i", i);
      row.appendChild(b);
    }
  });
  function lightUp(el) { el.classList.add("lit"); }
  if ("IntersectionObserver" in window) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { lightUp(e.target); lo.unobserve(e.target); } });
    }, { threshold: 0.4 });
    lights.forEach(function (l) { lo.observe(l); });
  } else { lights.forEach(lightUp); }

  /* ---------- reserve links ---------- */
  var url = NB.reserveUrl || "";
  $$("[data-reserve-link]").forEach(function (a) { if (url) a.setAttribute("href", url); });
  $$("[data-reserve-btn]").forEach(function (a) {
    if (url) { a.setAttribute("href", url); return; }
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      var m = $("[data-msg]", a.closest(".ticket") || document);
      if (m) m.hidden = false;
    });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.addEventListener("click", function (ev) {
      var host = a.closest(".ticket, .card");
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
      li.innerHTML = '<span class="day"></span><span class="dots" aria-hidden="true"></span><span class="time"></span>';
      li.firstChild.textContent = h.day; li.lastChild.textContent = h.time;
      hoursList.appendChild(li);
    });
  }
  var closed = $("[data-closed]"); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
  var pk = $("[data-package-list]");
  if (pk && NB.packageIncludes && NB.packageIncludes.length) {
    pk.innerHTML = "";
    NB.packageIncludes.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; pk.appendChild(li); });
  }
  var maps = $$("[data-maps]");
  maps.forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.setAttribute("href", a.getAttribute("data-maps") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q);
  });
  var mapsRow = $("[data-maps-row]"); if (mapsRow && !NB.mapsQuery) mapsRow.hidden = true;
  $$("[data-ig]").forEach(function (a) {
    if (!NB.instagram) { a.hidden = true; return; }
    a.setAttribute("href", "https://instagram.com/" + NB.instagram);
  });

  /* ---------- entrance: the curtain parts ---------- */
  var theatre = $("[data-theatre]"), enter = $("[data-enter]");
  if (theatre && enter) {
    var going = false;
    enter.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || going) return;
      ev.preventDefault();
      going = true;
      try { sessionStorage.setItem("nb-curtain", "1"); } catch (e) {}
      var href = enter.getAttribute("href");
      if (reduce) { location.href = href; return; }
      theatre.classList.add("is-open");
      setTimeout(function () { location.href = href; }, 1150);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { going = false; theatre.classList.remove("is-open"); } });
  }

  /* ---------- home: arrival curtain flag ---------- */
  try {
    if (sessionStorage.getItem("nb-curtain") === "1") sessionStorage.removeItem("nb-curtain");
  } catch (e) {}

  /* ---------- menu ---------- */
  var mb = $("[data-menu-btn]"), mp = $("[data-menu]");
  if (mb && mp) {
    function setMenu(open) {
      mp.hidden = !open;
      mb.setAttribute("aria-expanded", open ? "true" : "false");
      mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    mb.addEventListener("click", function () { setMenu(mp.hidden); });
    $$("a", mp).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mp.hidden) { setMenu(false); mb.focus(); } });
    document.addEventListener("click", function (e) { if (!mp.hidden && !mp.contains(e.target) && !mb.contains(e.target)) setMenu(false); });
  }

  /* ---------- scroll reveals ---------- */
  var rev = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (n) { ro.observe(n); });
  } else { rev.forEach(function (n) { n.classList.add("in"); }); }

  /* ---------- the spotlight follows scroll ---------- */
  var spot = $("[data-spot]");
  if (spot && !reduce) {
    var beam = spot.firstElementChild, queued = false, active = true;
    function place() {
      queued = false;
      var vh = window.innerHeight || 800;
      var max = Math.max(1, root.scrollHeight - vh);
      var p = Math.min(1, Math.max(0, (window.pageYOffset || 0) / max));
      var y = -0.25 * vh + p * 0.8 * vh;
      var x = Math.sin(p * Math.PI * 4) * 0.22 * (window.innerWidth || 400);
      beam.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    }
    function req() { if (!queued && active) { queued = true; requestAnimationFrame(place); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    document.addEventListener("visibilitychange", function () { active = !document.hidden; if (active) req(); });
    place();
  }

  root.classList.add("ready");
})();
