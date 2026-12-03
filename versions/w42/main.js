/* Noche Buena w42: the sun winks, countdown, reserve wiring */
(function () {
  "use strict";
  if (window.__nbFail) clearTimeout(window.__nbFail);
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- pause loops when tab hidden ---- */
  document.addEventListener("visibilitychange", function () {
    document.body.classList.toggle("hid", document.hidden);
  });

  /* ---- twinkles that travel over the metal ---- */
  $$("[data-sun]").forEach(function (sun) {
    for (var i = 0; i < 7; i++) {
      var t = document.createElement("span");
      t.className = "twk";
      var ang = Math.random() * Math.PI * 2;
      var r = 0.18 + Math.random() * 0.3;
      t.style.left = (50 + Math.cos(ang) * r * 100).toFixed(1) + "%";
      t.style.top = (50 + Math.sin(ang) * r * 100).toFixed(1) + "%";
      t.style.animationDelay = (-Math.random() * 3.4).toFixed(2) + "s";
      t.style.animationDuration = (2.6 + Math.random() * 2.4).toFixed(1) + "s";
      t.setAttribute("aria-hidden", "true");
      sun.appendChild(t);
    }
  });

  /* ---- tap the face: it winks, the rays pulse, sparks fly ---- */
  var winkSide = 0;
  var busy = false;
  $$("[data-wink]").forEach(function (btn) {
    var sun = btn.closest("[data-sun]");
    btn.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      winkSide = 1 - winkSide;
      var cls = winkSide ? "wink-r" : "wink-l";
      btn.classList.add(cls, "winking");
      if (sun) {
        sun.classList.remove("pulse");
        void sun.offsetWidth;
        sun.classList.add("pulse");
        if (!reduce && sun.animate) {
          for (var i = 0; i < 9; i++) {
            var sp = document.createElement("span");
            sp.className = "spark";
            sp.setAttribute("aria-hidden", "true");
            sun.appendChild(sp);
            var ang = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
            var d = sun.offsetWidth * (0.4 + Math.random() * 0.12);
            var a = sp.animate([
              { transform: "translate(0,0) scale(.4)", opacity: 1 },
              { transform: "translate(" + (Math.cos(ang) * d).toFixed(0) + "px," + (Math.sin(ang) * d).toFixed(0) + "px) scale(1.1) rotate(90deg)", opacity: 0 }
            ], { duration: 800 + Math.random() * 300, easing: "cubic-bezier(.23,1,.32,1)" });
            a.onfinish = (function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(sp);
          }
        }
      }
      setTimeout(function () {
        btn.classList.remove(cls, "winking");
        if (sun) sun.classList.remove("pulse");
        busy = false;
      }, 700);
    });
  });
  /* once, shortly after load, the sun winks on its own so people learn it */
  if (!reduce) {
    var first = $("[data-wink]");
    if (first) setTimeout(function () { if (!document.hidden) first.click(); }, 2600);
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

  /* ---- hours: a little sun per night, a dark one for closed days ---- */
  function miniSun(lit) {
    var rays = "";
    for (var i = 0; i < 8; i++) rays += '<rect x="11" y="0.5" width="2" height="4" rx="1" transform="rotate(' + (i * 45) + ' 12 12)"/>';
    return '<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><g fill="' + (lit ? "#e0a22f" : "#fdf0d3") + '">' + rays + '<circle cx="12" cy="12" r="5.2"/></g></svg>';
  }
  var hoursEl = $("[data-hours]");
  if (hoursEl && NB.hours && NB.hours.length) {
    hoursEl.innerHTML = "";
    var addRow = function (day, time, off) {
      var li = document.createElement("li");
      li.className = "hr-row" + (off ? " off" : "");
      li.innerHTML = miniSun(!off) + '<span class="day"></span><span class="dots"></span><span class="time"></span>';
      $(".day", li).textContent = day;
      $(".time", li).textContent = time;
      hoursEl.appendChild(li);
    };
    NB.hours.forEach(function (h) { addRow(h.day, h.time, false); });
    if (NB.closedLine) addRow(NB.closedLine, "Sun sleeps", true);
  }

  /* ---- package, location, social ---- */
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
})();
