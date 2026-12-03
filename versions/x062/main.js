/* Noche Buena x062: market stall. Flags go on the brass scale. */
(function () {
  "use strict";
  window.__nb = true;
  var NB = window.NB || {};
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- countdown ---------- */
  var openAt = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00").getTime();
  var closeAt = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00").getTime();
  var cd = $("[data-cd]");
  var cdLabel = $(".cd-label");
  var msgs = $$("[data-cd-msg]");
  var dEl = $("[data-d]"), hEl = $("[data-h]"), mEl = $("[data-m]"), sEl = $("[data-s]");
  function openingText() {
    try {
      var d = new Date(openAt);
      var day = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric" }).format(d);
      var tm = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d);
      return "Opening night: " + day + ", " + tm;
    } catch (e) { return "Opening night coming soon"; }
  }
  function tickCd() {
    var now = Date.now();
    var text = "";
    if (now < openAt) {
      var diff = Math.floor((openAt - now) / 1000);
      if (cd) cd.hidden = false;
      if (cdLabel) cdLabel.hidden = false;
      if (dEl) dEl.textContent = pad(Math.floor(diff / 86400));
      if (hEl) hEl.textContent = pad(Math.floor(diff % 86400 / 3600));
      if (mEl) mEl.textContent = pad(Math.floor(diff % 3600 / 60));
      if (sEl) sEl.textContent = pad(diff % 60);
      text = openingText();
    } else {
      if (cd) cd.hidden = true;
      if (cdLabel) cdLabel.hidden = true;
      text = now < closeAt ? "Now Open" : "See you next Navidad";
    }
    msgs.forEach(function (m) { m.textContent = text; });
  }
  tickCd();
  setInterval(function () { if (!document.hidden) tickCd(); }, 1000);

  /* ---------- nav ---------- */
  var burger = $(".burger"), panel = $("#panel");
  function setMenu(open) {
    if (!burger || !panel) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.classList.toggle("open", open);
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (innerWidth >= 860) setMenu(false); });
  }

  /* ---------- config-driven content ---------- */
  function setText(sel, v) { if (v) $$(sel).forEach(function (el) { el.textContent = v; }); }
  setText("[data-venue]", NB.venue);
  setText("[data-area]", NB.area);
  setText("[data-address]", NB.address);
  setText("[data-closed]", NB.closedLine);
  var maps = $("[data-maps]");
  if (maps && NB.mapsQuery) {
    var q = encodeURIComponent(NB.mapsQuery);
    var ap = $("[data-apple]"), gg = $("[data-google]");
    if (ap) ap.href = "https://maps.apple.com/?q=" + q;
    if (gg) gg.href = "https://www.google.com/maps/search/?api=1&query=" + q;
    maps.hidden = false;
  }
  var ig = $("[data-ig]");
  if (ig && NB.instagram) {
    var iga = $("a", ig);
    if (iga) { iga.href = "https://instagram.com/" + NB.instagram; iga.textContent = "@" + NB.instagram; }
    ig.hidden = false;
  }

  var hl = $("[data-hours]");
  if (hl && NB.hours && NB.hours.length) {
    hl.innerHTML = "";
    NB.hours.forEach(function (row) {
      var li = document.createElement("li");
      li.className = "hrow";
      var d = document.createElement("span"); d.className = "day"; d.textContent = row.day;
      var dots = document.createElement("i"); dots.className = "dots";
      var t = document.createElement("span"); t.className = "time"; t.textContent = row.time;
      li.appendChild(d); li.appendChild(dots); li.appendChild(t);
      hl.appendChild(li);
    });
  }

  /* ---------- reserve buttons ---------- */
  function showSoon(btn) {
    var host = btn.closest(".sc-body") || btn.parentNode;
    var note = $("[data-soon]", host);
    if (note) note.hidden = false;
  }
  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); a.removeAttribute("target"); return; }
    if (a.closest(".stallcard")) a.addEventListener("click", function (e) { e.preventDefault(); showSoon(a); });
  });
  $$("[data-inquire]").forEach(function (a) {
    if (NB.email) { a.setAttribute("href", "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry")); return; }
    a.addEventListener("click", function (e) {
      e.preventDefault(); showSoon(a);
      var r = $("#reserve");
      if (r && !a.closest("#reserve")) r.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- reveals ---------- */
  var rvs = $$(".rv");
  function showAll() { rvs.forEach(function (el) { el.classList.add("in"); }); }
  if ("IntersectionObserver" in window && rvs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function (el) { io.observe(el); });
    setTimeout(showAll, 6000);
  } else showAll();

  /* ---------- the brass scale ---------- */
  var weigh = $("[data-weigh]");
  if (weigh) {
    var btns = $$("[data-flag]");
    var total = btns.length || 9;
    var msg = $("[data-weigh-msg]", weigh);
    var resetBtn = $("[data-weigh-reset]", weigh);
    var beam = $("[data-beam]", weigh), needle = $("[data-needle]", weigh);
    var panL = $("[data-panl]", weigh), panR = $("[data-panr]", weigh), load = $("[data-load]", weigh);
    var NS = "http://www.w3.org/2000/svg";
    var MAXT = 14, ARM = 110;
    var cur = -MAXT, vel = 0, target = -MAXT, raf = 0;
    var shown = [];

    function place(a) {
      var r = a * Math.PI / 180;
      var dx = ARM * Math.cos(r), dy = ARM * Math.sin(r);
      if (beam) beam.setAttribute("transform", "rotate(" + a.toFixed(2) + " 180 50)");
      if (needle) needle.setAttribute("transform", "rotate(" + (a * 2.4).toFixed(2) + " 180 50)");
      if (panL) panL.setAttribute("transform", "translate(" + (180 - dx).toFixed(2) + " " + (50 - dy).toFixed(2) + ")");
      if (panR) panR.setAttribute("transform", "translate(" + (180 + dx).toFixed(2) + " " + (50 + dy).toFixed(2) + ")");
    }
    function loop() {
      raf = 0;
      if (document.hidden) return;
      vel += (target - cur) * .09;
      vel *= .82;
      cur += vel;
      place(cur);
      if (Math.abs(vel) > .02 || Math.abs(target - cur) > .03) raf = requestAnimationFrame(loop);
      else { cur = target; place(cur); }
    }
    function kick() {
      if (reduce) { cur = target; vel = 0; place(cur); return; }
      if (!raf) raf = requestAnimationFrame(loop);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden && Math.abs(target - cur) > .03) kick(); });

    function render() {
      var on = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; });
      var n = on.length;
      if (load) {
        var keep = on.map(function (b) { return b.getAttribute("aria-label"); });
        var fresh = keep.filter(function (k) { return shown.indexOf(k) < 0; });
        while (load.firstChild) load.removeChild(load.firstChild);
        on.forEach(function (b, i) {
          var img = $("img", b);
          if (!img) return;
          var el = document.createElementNS(NS, "image");
          var src = img.getAttribute("src");
          el.setAttribute("href", src);
          el.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", src);
          el.setAttribute("width", "32"); el.setAttribute("height", "21");
          el.setAttribute("preserveAspectRatio", "xMidYMid slice");
          el.setAttribute("x", String(-49 + (i % 3) * 33));
          el.setAttribute("y", String(69 - Math.floor(i / 3) * 22));
          if (!reduce && fresh.indexOf(keep[i]) >= 0) el.setAttribute("class", "drop");
          load.appendChild(el);
        });
        shown = keep;
      }
      target = -MAXT * (total - n) / total;
      var done = n >= total;
      weigh.classList.toggle("balanced", done);
      if (msg) {
        if (n === 0) msg.textContent = "Tap a flag to weigh it in.";
        else if (done) msg.textContent = "Nueve banderas, una familia. Balanced.";
        else msg.textContent = n + " of " + total + " on the scale. Keep going.";
      }
      if (resetBtn) resetBtn.hidden = n === 0;
      kick();
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        render();
      });
    });
    if (resetBtn) resetBtn.addEventListener("click", function () {
      btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      render();
    });
    place(cur);
    render();
  }
})();
