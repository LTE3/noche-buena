/* Noche Buena v09 - Estrella de Belen */
(function () {
  var NB = window.NB || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- the star: eight-point gold star with slowly turning, pulsing rays ---------- */
  function starPath(rl, rs, ri) {
    var pts = [];
    for (var i = 0; i < 16; i++) {
      var a = (Math.PI / 8) * i - Math.PI / 2;
      var r = i % 4 === 0 ? rl : (i % 2 === 0 ? rs : ri);
      pts.push((Math.cos(a) * r).toFixed(2) + "," + (Math.sin(a) * r).toFixed(2));
    }
    return "M" + pts.join("L") + "Z";
  }
  function rays(n, long, short, half, fill) {
    var out = "";
    for (var i = 0; i < n; i++) {
      var a = (360 / n) * i, len = i % 2 === 0 ? long : short, h = half * (i % 2 === 0 ? 1 : .8);
      var x1 = Math.sin((a - h) * Math.PI / 180) * len, y1 = -Math.cos((a - h) * Math.PI / 180) * len;
      var x2 = Math.sin((a + h) * Math.PI / 180) * len, y2 = -Math.cos((a + h) * Math.PI / 180) * len;
      out += '<polygon points="0,0 ' + x1.toFixed(1) + "," + y1.toFixed(1) + " " + x2.toFixed(1) + "," + y2.toFixed(1) + '" fill="' + fill + '"/>';
    }
    return out;
  }
  var uid = 0;
  function buildStar(el) {
    var id = "s" + (uid++);
    el.innerHTML =
      '<svg viewBox="-200 -200 400 400" aria-hidden="true" focusable="false"><defs>' +
      '<radialGradient id="' + id + 'r" cx="0" cy="0" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".35" stop-color="#E8AD48" stop-opacity=".45"/><stop offset="1" stop-color="#E8AD48" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'g" cx="0" cy="0" r="90" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".7"/><stop offset="1" stop-color="#E8AD48" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'f" x1="-1" y1="-1" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CC"/><stop offset=".5" stop-color="#F6CE7C"/><stop offset="1" stop-color="#C98A32"/></linearGradient></defs>' +
      '<g class="star-pulse"><g class="star-rays">' + rays(24, 200, 130, 2.6, "url(#" + id + "r)") + '</g>' +
      '<g class="star-rays2">' + rays(12, 170, 110, 3.4, "url(#" + id + "r)") + '</g></g>' +
      '<circle r="90" fill="url(#' + id + 'g)"/>' +
      '<g class="star-core"><path d="' + starPath(78, 40, 11) + '" fill="url(#' + id + 'f)" stroke="#070304" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="' + starPath(78, 40, 11) + '" fill="none" stroke="#FFF3CC" stroke-opacity=".6" stroke-width="1" transform="scale(.8)"/>' +
      '<circle r="6" fill="#FFF8E0"/></g></svg>';
  }
  $$("[data-star]").forEach(buildStar);
  $$("[data-mini-star]").forEach(function (el) {
    el.innerHTML = '<svg viewBox="-90 -90 180 180" aria-hidden="true" focusable="false"><defs><linearGradient id="ms' + (uid++) + '" x1="-1" y1="-1" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CC"/><stop offset=".6" stop-color="#E8AD48"/><stop offset="1" stop-color="#C98A32"/></linearGradient></defs><path d="' + starPath(84, 44, 12) + '" fill="#E8AD48"/></svg>';
  });

  /* ---------- flags ---------- */
  $$("[data-flags]").forEach(function (ul) {
    var base = ul.getAttribute("data-flags");
    (NB.flags || []).forEach(function (f, i) {
      var li = document.createElement("li");
      li.style.setProperty("--k", i);
      li.innerHTML = '<div class="fl"><img src="' + base + f.code + "." + f.ext + '" alt="' + f.name + '" width="150" height="100" loading="eager"></div>';
      ul.appendChild(li);
    });
  });

  /* ---------- config-driven text ---------- */
  $$("[data-nb]").forEach(function (el) { var v = NB[el.getAttribute("data-nb")]; if (v) el.textContent = v; });
  var hrs = $("[data-hours]");
  if (hrs) (NB.hours || []).forEach(function (h) {
    var li = document.createElement("li");
    li.innerHTML = "<span></span><span></span>";
    li.firstChild.textContent = h.day; li.lastChild.textContent = h.time; hrs.appendChild(li);
  });
  var closed = $("[data-closed]"); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var maps = $$("[data-map]");
  maps.forEach(function (a) {
    if (!NB.mapsQuery) { a.hidden = true; return; }
    var q = encodeURIComponent(NB.mapsQuery);
    a.href = a.getAttribute("data-map") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
  });
  var ig = $("[data-ig]");
  if (ig) { if (NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; } }

  /* ---------- countdown / status ---------- */
  var open = new Date(NB.openingDate), close = new Date(NB.closingDate);
  var dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  var cd = $("[data-cd]"), cdLabel = $("[data-cd-label]"), cdDate = $("[data-cd-date]"), status = $("[data-status]");
  function tick() {
    var now = new Date(), ms = open - now;
    if (ms > 0) {
      var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      if (cd) {
        cd.hidden = false;
        var v = [d, pad(h), pad(m), pad(sec)];
        $$("b", cd).forEach(function (b, i) { b.textContent = v[i]; });
      }
      if (cdLabel) cdLabel.textContent = "OPENING NIGHT";
      if (cdDate) cdDate.textContent = dateFmt.format(open).replace(" at ", ", ");
      if (status) status.innerHTML = "<b>OPENING NIGHT</b><br>" + dateFmt.format(open).replace(" at ", ", ");
    } else {
      var text = now < close ? "Now Open" : "See you next Navidad";
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.textContent = text.toUpperCase();
      if (cdDate) cdDate.textContent = now < close ? "Feliz Navidad, la casa is open." : "";
      if (status) status.innerHTML = "<b>" + text.toUpperCase() + "</b>";
    }
  }
  if (cd || status) { tick(); setInterval(tick, 1000); }

  /* ---------- scroll reveal ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("on"); });

  /* ---------- glass highlight: each pane catches light as it crosses the screen ---------- */
  var panes = $$(".glass, .flags .fl"), visible = new Set(), ticking = false;
  function place() {
    ticking = false;
    var vh = innerHeight || 800;
    visible.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = 1 - Math.min(1, Math.max(0, (r.top + r.height / 2) / vh));
      el.style.setProperty("--p", p.toFixed(3));
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(place); } }
  if ("IntersectionObserver" in window && !reduce) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      req();
    }, { rootMargin: "10% 0px" });
    panes.forEach(function (el) { vo.observe(el); });
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
  } else panes.forEach(function (el) { el.style.setProperty("--p", ".5"); });

  /* ---------- pause ambient loops in a hidden tab ---------- */
  document.addEventListener("visibilitychange", function () { document.documentElement.classList.toggle("paused", document.hidden); });

  /* ---------- nav ---------- */
  var burger = $(".burger"), panel = $("#menu");
  function setMenu(o) {
    if (!burger) return;
    burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    panel.classList.toggle("open", o);
  }
  if (burger) {
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    matchMedia("(min-width:760px)").addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- smooth anchor scroll (JS so it never fights programmatic scrolling) ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var t = a.getAttribute("href").length > 1 && document.getElementById(a.getAttribute("href").slice(1));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); history.replaceState(null, "", a.getAttribute("href")); }
  });

  /* ---------- reserve actions (wire NB.reserveUrl / NB.email later) ---------- */
  function toReserve(e) { e.preventDefault(); var t = $("#reserve"); if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; }
    else if (a.hasAttribute("data-soon")) a.addEventListener("click", function (e) {
      e.preventDefault(); var n = $("#" + a.getAttribute("data-soon")); if (n) n.classList.add("show");
    });
    else a.addEventListener("click", toReserve);
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"); return; }
    var id = a.getAttribute("data-soon");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var n = id && $("#" + id);
      if (n) n.classList.add("show"); else { var t = $("#reserve-large") || $("#reserve"); if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }
    });
  });
})();
