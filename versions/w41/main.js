/* Noche Buena w41: moon, stars, countdown, reserve wiring */
(function () {
  "use strict";
  if (window.__nbFail) clearTimeout(window.__nbFail);
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- stars ---- */
  var starBox = $("[data-stars]");
  if (starBox) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 80; i++) {
      var s = document.createElement("span");
      var sp = i % 11 === 0;
      s.className = "star" + (sp ? " sp" : "");
      var size = sp ? 7 + Math.random() * 6 : 1 + Math.random() * 2;
      s.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;top:" + (Math.random() * 72).toFixed(1) +
        "%;width:" + size.toFixed(1) + "px;height:" + size.toFixed(1) + "px;--d:" + (2.5 + Math.random() * 4).toFixed(1) +
        "s;--dl:-" + (Math.random() * 6).toFixed(1) + "s";
      frag.appendChild(s);
    }
    starBox.appendChild(frag);
  }

  /* ---- the moon rises and grows with scroll ---- */
  var moon = $("[data-moon]");
  if (moon && document.body.getAttribute("data-page") === "home") {
    var ticking = false;
    var upd = function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      moon.style.setProperty("--p", p.toFixed(4));
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(upd); }
    }, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  }

  /* ---- pause loops when tab hidden ---- */
  document.addEventListener("visibilitychange", function () {
    document.body.classList.toggle("hid", document.hidden);
  });

  /* ---- scenes only animate while on screen ---- */
  var scenes = $$(".scene");
  if (scenes.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting); });
    }, { rootMargin: "80px" });
    scenes.forEach(function (el) { so.observe(el); });
  } else {
    scenes.forEach(function (el) { el.classList.add("on"); });
  }

  /* ---- reveals ---- */
  var rvs = $$(".rv");
  if (rvs.length) {
    if ("IntersectionObserver" in window) {
      var ro = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      rvs.forEach(function (el) { ro.observe(el); });
      setTimeout(function () { rvs.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); }); }, 1200);
    } else {
      rvs.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---- nav menu ---- */
  var burger = $("[data-burger]");
  var menu = $("[data-menu]");
  if (burger && menu) {
    var setMenu = function (open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.hidden = !open;
    };
    burger.addEventListener("click", function () { setMenu(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 860) setMenu(false); });
  }

  /* ---- reserve + inquire wiring ---- */
  function soon(el) {
    var card = el.closest("[data-card]");
    var msg = card ? $("[data-soon]", card) : null;
    if (msg) { msg.hidden = false; return true; }
    return false;
  }
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) {
      a.setAttribute("href", NB.reserveUrl);
      a.removeAttribute("target");
    } else {
      a.addEventListener("click", function (e) {
        if (a.closest("[data-card]")) { e.preventDefault(); soon(a); }
      });
    }
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) {
      a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"));
    } else {
      a.setAttribute("href", "#reserve");
      if (a.closest("[data-card]")) {
        a.addEventListener("click", function (e) { e.preventDefault(); soon(a); });
      }
    }
  });

  /* ---- countdown (entrance + home status) ---- */
  var openAt = NB.openingDate ? new Date(NB.openingDate) : null;
  var closeAt = NB.closingDate ? new Date(NB.closingDate) : null;
  function nyFormat(d) {
    try {
      return d.toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (err) { return d.toDateString(); }
  }
  var wrap = $("[data-cd]");
  var label = $("[data-cd-label]");
  var dateEl = $("[data-cd-date]");
  var stateEl = $("[data-cd-state]");
  var nd = $("[data-cd-d]"), nh = $("[data-cd-h]"), nm = $("[data-cd-m]"), ns = $("[data-cd-s]");
  var statusEls = $$("[data-status]");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    if (!openAt || isNaN(openAt)) return;
    var now = new Date();
    var phase = now < openAt ? "before" : (closeAt && now > closeAt ? "after" : "open");
    if (phase === "before") {
      var t = Math.floor((openAt - now) / 1000);
      if (nd) nd.textContent = pad(Math.floor(t / 86400));
      if (nh) nh.textContent = pad(Math.floor(t % 86400 / 3600));
      if (nm) nm.textContent = pad(Math.floor(t % 3600 / 60));
      if (ns) ns.textContent = pad(t % 60);
      if (wrap) wrap.hidden = false;
      if (label) label.textContent = "Opening Night";
      if (dateEl) { dateEl.hidden = false; dateEl.textContent = nyFormat(openAt) + " (New York)"; }
      if (stateEl) stateEl.hidden = true;
      statusEls.forEach(function (el) { el.textContent = "Opens " + nyFormat(openAt).split(" at ")[0]; });
    } else {
      if (wrap) wrap.hidden = true;
      if (dateEl) dateEl.hidden = true;
      if (stateEl) { stateEl.hidden = false; stateEl.textContent = phase === "open" ? "Now Open" : "See you next Navidad"; }
      if (label) label.textContent = phase === "open" ? "Feliz Navidad" : "Gracias";
      statusEls.forEach(function (el) { el.textContent = phase === "open" ? "Now Open" : "See you next Navidad"; });
    }
  }
  tick();
  if (wrap || statusEls.length) setInterval(function () { if (!document.hidden) tick(); }, 1000);

  /* ---- hours as moon phases ---- */
  function phaseSvg(frac, waning) {
    var r = 18, rx = Math.abs(1 - 2 * frac) * r;
    var lit;
    if (frac >= 0.99) lit = '<circle cx="20" cy="20" r="18" fill="url(#phg)"/>';
    else if (frac <= 0.01) lit = "";
    else if (Math.abs(frac - 0.5) < 0.01) lit = '<path d="M20 2A18 18 0 0 1 20 38Z" fill="url(#phg)"/>';
    else lit = '<path d="M20 2A18 18 0 0 1 20 38A' + rx.toFixed(1) + " 18 0 0 " + (frac > 0.5 ? 1 : 0) + ' 20 2Z" fill="url(#phg)"/>';
    var inner = '<circle cx="20" cy="20" r="18" fill="#2a0610" stroke="#e8b04a" stroke-opacity=".7" stroke-width="1.2"/>' + lit;
    return '<svg class="ico" viewBox="0 0 40 40" aria-hidden="true">' + (waning ? '<g transform="translate(40 0) scale(-1 1)">' + inner + "</g>" : inner) + "</svg>";
  }
  var hoursEl = $("[data-hours]");
  if (hoursEl && NB.hours && NB.hours.length) {
    var fr = [0.5, 0.8, 1, 0.8], html = "";
    NB.hours.forEach(function (h, idx) {
      var f = fr[idx % fr.length];
      html += '<li class="phase">' + phaseSvg(f, idx === 3) + '<span class="day"></span><span class="time"></span></li>';
    });
    if (NB.closedLine) html += '<li class="phase off">' + phaseSvg(0, false) + '<span class="day closed-d"></span><span class="time">Dark</span></li>';
    hoursEl.innerHTML = html;
    var rows = $$(".phase", hoursEl);
    NB.hours.forEach(function (h, idx) {
      $(".day", rows[idx]).textContent = h.day;
      $(".time", rows[idx]).textContent = h.time;
    });
    if (NB.closedLine) $(".closed-d", rows[rows.length - 1]).textContent = NB.closedLine;
  }

  /* ---- package, location, social, year ---- */
  var inc = $("[data-package]");
  if (inc && NB.packageIncludes && NB.packageIncludes.length) {
    inc.innerHTML = "";
    NB.packageIncludes.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; inc.appendChild(li); });
  }
  var ven = $("[data-venue]");
  if (ven && NB.venue) ven.textContent = NB.venue;
  var area = $("[data-area]");
  if (area && NB.area) area.textContent = NB.area;
  var addr = $("[data-address]");
  if (addr && NB.address) addr.textContent = NB.address;
  var maps = $("[data-maps]");
  if (maps && NB.mapsQuery) {
    maps.hidden = false;
    var q = encodeURIComponent(NB.mapsQuery);
    var am = $("[data-apple]", maps), gm = $("[data-google]", maps);
    if (am) am.setAttribute("href", "https://maps.apple.com/?q=" + q);
    if (gm) gm.setAttribute("href", "https://www.google.com/maps/search/?api=1&query=" + q);
  }
  var ig = $("[data-ig]");
  if (ig && NB.instagram) { ig.hidden = false; ig.setAttribute("href", "https://www.instagram.com/" + NB.instagram); }
  if (reduce) document.documentElement.classList.add("reduce");
})();
