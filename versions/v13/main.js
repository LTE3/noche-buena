/* Noche Buena v13 "Esferas" */
(function () {
  "use strict";
  var NB = window.NB || {};
  var root = document.body.getAttribute("data-root") || "";
  var rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- ornaments ---------- */
  var COLORS = ["c-red", "c-green", "c-gold"];
  function orn(o) {
    var el = document.createElement("div");
    el.className = "orn";
    var len = o.len, dur = (2.3 + len / 55).toFixed(2);
    el.style.cssText = "--len:" + len + "px;--d:" + dur + "s;--p:-" + (o.i * 0.83 % 3.7).toFixed(2) +
      "s;--a:" + (o.a || 3.6) + "deg;--i:" + o.i + (o.s ? ";--s:" + o.s + "px" : "");
    el.innerHTML = '<span class="drop"><span class="kick"><span class="swing"><span class="string"></span><span class="cap"></span>' +
      '<span class="ball ' + o.c + '">' + (o.inner || "") + '<span class="gloss"></span></span></span></span></span>';
    attachKick(el);
    return el;
  }
  function kick(el) {
    if (rm) return;
    var k = $(".kick", el);
    if (!k || k.classList.contains("go")) return;
    k.style.setProperty("--k", (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 5) + "deg");
    k.classList.add("go");
    k.addEventListener("animationend", function (e) { if (e.target === k) k.classList.remove("go"); });
  }
  function attachKick(el) {
    el.addEventListener("pointerenter", function () { kick(el); });
    el.addEventListener("pointerdown", function () { kick(el); });
  }
  $$(".enter").forEach(attachKick);

  // decorative fringe hanging from the top edge
  var SIZES = [40, 30, 46, 34, 44, 28, 38];
  var LENS = [26, 78, 44, 112, 62, 20, 94];
  $$("[data-fringe]").forEach(function (f) {
    var w = window.innerWidth, n = w < 600 ? 7 : w < 1000 ? 11 : 17;
    for (var i = 0; i < n; i++) {
      var s = SIZES[i % 7] * (w >= 900 ? 1.35 : 1);
      var el = orn({ i: i, c: COLORS[(i * 2 + 1) % 3], s: Math.round(s), len: LENS[(i * 3) % 7] * (w >= 900 ? 1.2 : 1), a: 3 + (i % 3) });
      el.style.left = ((i + 0.5) / n * 100) + "%";
      f.appendChild(el);
    }
  });

  // flags inside ornaments
  $$("[data-flags]").forEach(function (ul) {
    (NB.flags || []).forEach(function (fl, i) {
      var li = document.createElement("li");
      var len = 26 + ((i * 37) % 5) * 15;
      var el = orn({
        i: i, c: COLORS[i % 3], len: len, a: 3.2 + (i % 4) * 0.8,
        inner: '<img class="flagimg" src="' + root + 'assets/flags/' + fl.code + '.' + fl.ext + '" alt="' + fl.name + '" width="150" height="100">'
      });
      li.appendChild(el);
      ul.appendChild(li);
    });
  });

  // big star ornament in the location section
  $$("[data-bigorn]").forEach(function (b) {
    b.appendChild(orn({ i: 2, c: "c-red", len: 120, a: 4, inner: '<img class="starimg" src="' + root + 'assets/decor/star.svg" alt="" width="90" height="90">' }));
  });

  /* ---------- reveal / drop triggers ---------- */
  var targets = $$(".reveal, [data-fringe], [data-flags], [data-bigorn]");
  if ("IntersectionObserver" in window && !rm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  } else targets.forEach(function (t) { t.classList.add("in"); });

  document.addEventListener("visibilitychange", function () {
    document.documentElement.classList.toggle("paused", document.hidden);
  });

  /* ---------- dates ---------- */
  var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
  function fmtOpen() {
    try {
      return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" }).format(open);
    } catch (e) { return ""; }
  }
  function phase() { var n = Date.now(); return n < open ? "before" : n < close ? "open" : "after"; }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  var cd = $("#cd");
  if (cd) {
    var when = $("#when"), state = $("#state"), label = $("#cd-label");
    var tick = function () {
      var p = phase();
      if (p === "before") {
        var s = Math.max(0, Math.floor((open - Date.now()) / 1000));
        var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
        $$("[data-u]", cd).forEach(function (n) { n.textContent = pad(v[n.getAttribute("data-u")]); });
        when.textContent = "Doors open " + fmtOpen();
      } else {
        cd.hidden = true; when.hidden = true; label.hidden = true; state.hidden = false;
        state.textContent = p === "open" ? "Now Open" : "See you next Navidad";
        clearInterval(timer);
      }
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  var status = $("#status");
  if (status) {
    var p = phase();
    status.textContent = p === "before" ? "Opening Night: " + fmtOpen() : p === "open" ? "Now Open" : "See you next Navidad";
  }

  // smooth in-page anchors (JS so it never fights programmatic scrolling)
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var t = $(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: rm ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", a.getAttribute("href"));
    });
  });

  /* ---------- home only ---------- */
  var nav = $(".nav");
  if (nav) {
    var burger = $(".burger");
    var setMenu = function (o) {
      nav.classList.toggle("open", o);
      burger.setAttribute("aria-expanded", o);
      burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    };
    burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    $$(".links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target)) setMenu(false); });

    // hours
    var hrs = $("#hrs");
    (NB.hours || []).forEach(function (h) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="d"></span><span class="l"></span><span class="t"></span>';
      li.children[0].textContent = h.day; li.children[2].textContent = h.time;
      hrs.appendChild(li);
    });
    $("#closed").textContent = NB.closedLine || "";

    // location
    $("#venue").textContent = NB.venue || "";
    $("#addr").textContent = (NB.address || "") + (NB.address && /coming soon/i.test(NB.address) ? "" : "");
    $("#area").textContent = NB.area || "New York City";
    if (NB.mapsQuery) {
      var q = encodeURIComponent(NB.mapsQuery);
      $("#apple").href = "https://maps.apple.com/?q=" + q;
      $("#google").href = "https://www.google.com/maps/search/?api=1&query=" + q;
      $("#maps").hidden = false;
    }
    if (NB.instagram) { var ig = $("#ig"); ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }

    // reserve wiring
    $$("[data-reserve]").forEach(function (a) { if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; } });
    $$("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var kind = b.getAttribute("data-act");
        if (kind === "reserve" && NB.reserveUrl) { window.open(NB.reserveUrl, "_blank", "noopener"); return; }
        if (kind === "inquire" && NB.email) { window.location.href = "mailto:" + NB.email; return; }
        var soon = b.parentNode.querySelector(".soon");
        if (soon) soon.hidden = false;
        if (kind === "inquire" && !b.closest("#reserve")) {
          var r = $("#reserve"); if (r) r.scrollIntoView({ behavior: rm ? "auto" : "smooth" });
        }
      });
    });
  }
})();
