/* Noche Buena x011: a speaker wall that thumps. Bass is opt-in and only starts on a tap. */
(function () {
  "use strict";
  window.__nb = 1;
  var NB = window.NB || {};
  var doc = document;
  var root = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- countdown ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
    } catch (e) { return ""; }
  }
  var wrap = $("[data-cd-wrap]");
  if (wrap) {
    var open = new Date(NB.openingDate || "2026-12-10T17:00:00-05:00");
    var close = new Date(NB.closingDate || "2027-01-10T02:00:00-05:00");
    var lab = $("[data-cd-label]"), st = $("[data-cd-state]"), when = $("[data-when]");
    var cells = {};
    ["d", "h", "m", "s"].forEach(function (k) { cells[k] = $('[data-cd="' + k + '"]'); });
    var tick = function () {
      var now = new Date();
      if (now < open) {
        var t = Math.floor((open - now) / 1000);
        var vals = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
        for (var k in vals) { if (cells[k]) cells[k].textContent = pad(vals[k]); }
        if (when) when.textContent = fmtDate(open) + " ET";
      } else {
        wrap.hidden = true;
        if (st) { st.hidden = false; st.textContent = now < close ? "Now Open" : "See you next Navidad"; }
        if (lab) lab.textContent = now < close ? "La casa is" : "Gracias";
        if (when) when.textContent = "";
      }
    };
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ---------- menu ---------- */
  var burger = $("[data-burger]"), panel = $("#panel");
  function setMenu(o) {
    if (!burger || !panel) return;
    panel.hidden = !o;
    burger.setAttribute("aria-expanded", o ? "true" : "false");
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  if (burger && panel) {
    burger.addEventListener("click", function () { setMenu(panel.hidden); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- facts from config ---------- */
  var board = $("[data-hours]");
  if (board && NB.hours && NB.hours.length) {
    board.innerHTML = "";
    var today = "";
    try { today = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long" }).format(new Date()); } catch (e) {}
    NB.hours.forEach(function (h) {
      var li = doc.createElement("li");
      li.innerHTML = '<span class="day"></span><span class="time"></span><span class="air" hidden>Tonight, on air</span>';
      $(".day", li).textContent = h.day;
      $(".time", li).textContent = h.time;
      if (h.day === today) { li.className = "now"; $(".air", li).hidden = false; }
      board.appendChild(li);
    });
  }
  var closed = $("[data-closed]"); if (closed && NB.closedLine) closed.textContent = NB.closedLine;
  var v = $("[data-venue]"); if (v && NB.venue) v.textContent = NB.venue;
  var ar = $("[data-area]"); if (ar && NB.area) ar.textContent = NB.area;
  var ad = $("[data-address]"); if (ad && NB.address) ad.textContent = NB.address;
  var q = NB.mapsQuery ? encodeURIComponent(NB.mapsQuery) : "";
  $$("[data-map]").forEach(function (a) {
    if (!q) return;
    a.href = a.getAttribute("data-map") === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
    a.hidden = false;
  });
  var ig = $("[data-ig]"); if (ig && NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.hidden = false; }

  $$("[data-reserve]").forEach(function (a) {
    if (NB.reserveUrl) { a.setAttribute("href", NB.reserveUrl); }
    else if (a.hasAttribute("data-card")) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var s = a.parentNode.querySelector(".soon");
        if (s) s.hidden = false;
      });
    }
  });
  $$("[data-inquire]").forEach(function (a) { if (NB.email) a.setAttribute("href", "mailto:" + NB.email); });

  /* ---------- reveals ---------- */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    rv.forEach(function (n) { io.observe(n); });
  } else { rv.forEach(function (n) { n.classList.add("in"); }); }

  /* ---------- woofer pulse ---------- */
  var woofs = $$(".wf");
  function pulse(els, amt) {
    if (reduce) return;
    els.forEach(function (w) {
      if (!w.animate) return;
      w.animate([{ transform: "scale(" + (1 + amt) + ")" }, { transform: "scale(1)" }], { duration: 300, easing: "cubic-bezier(.23,1,.32,1)" });
    });
  }
  function inView() {
    var h = window.innerHeight;
    return woofs.filter(function (w) { var r = w.getBoundingClientRect(); return r.bottom > 0 && r.top < h; });
  }

  /* ---------- the bass: tiny synth, started only by a tap ---------- */
  var ctx = null, noiseBuf = null, bassOn = false, timer = 0, step = 0;
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function kick() {
    var c = audio(); if (!c) return;
    var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.7, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.45);
  }
  function hat(vol, freq) {
    var c = audio(); if (!c) return;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 0.1, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t); s.stop(t + 0.08);
  }
  function beat() {
    var s = step % 8;
    if (s % 2 === 0) { kick(); pulse(inView(), 0.1); }
    else if (s === 3 || s === 7) { hat(0.35, 2500); pulse(inView(), 0.04); }
    else { hat(0.14, 7000); }
    step++;
  }
  function startBeat() { if (!timer) { step = 0; beat(); timer = setInterval(beat, 312); } }
  function stopBeat() { if (timer) { clearInterval(timer); timer = 0; } }
  function setBass(on) {
    bassOn = on;
    root.classList.toggle("bass", on);
    $$("[data-bass]").forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Bass sound on" : "Bass sound off");
      var t = $("[data-bass-t]", b); if (t) t.textContent = on ? "Bass on" : "Bass off";
    });
    if (on) { audio(); startBeat(); } else { stopBeat(); }
  }
  $$("[data-bass]").forEach(function (b) { b.addEventListener("click", function () { setBass(!bassOn); }); });
  doc.addEventListener("visibilitychange", function () {
    if (doc.hidden) stopBeat(); else if (bassOn) startBeat();
  });

  /* ---------- tap a speaker: it thumps (and sounds if bass is on) ---------- */
  $$("[data-tap]").forEach(function (cab) {
    cab.addEventListener("click", function () {
      pulse($$(".wf", cab), 0.16);
      if (bassOn) { /* the beat is already running */ } else if (ctx && ctx.state === "running") { kick(); }
    });
  });

  /* ---------- the wall flinches as you scroll ---------- */
  if (!reduce) {
    var lastY = window.pageYOffset, lastP = 0;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset, dy = Math.abs(y - lastY), now = Date.now();
      lastY = y;
      if (dy > 12 && now - lastP > 160) {
        lastP = now;
        pulse(inView(), Math.min(0.07, dy / 600));
      }
    }, { passive: true });
  }
})();
