(function () {
  const NB = window.NB || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function S(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const P = (a, r) => [(Math.cos(a) * r).toFixed(2), (Math.sin(a) * r).toFixed(2)];
  const delay = (e, s) => (e.style.transitionDelay = s.toFixed(2) + "s");

  /* ---------- sunburst: rays, rings and a scalloped fan, all drawn with stroke-dashoffset ---------- */
  function burst(host) {
    const spin = document.createElement("div");
    spin.className = "spin";
    const svg = S("svg", { viewBox: "-100 -100 200 200", class: "dl", "aria-hidden": "true" }, spin);
    const N = +host.dataset.rays || 48;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r2 = i % 4 === 0 ? 98 : i % 2 === 0 ? 74 : 56;
      const [x1, y1] = P(a, 30), [x2, y2] = P(a, r2);
      const l = S("line", { x1, y1, x2, y2, pathLength: 1 }, svg);
      delay(l, 0.2 + (i / N) * 0.9);
    }
    [14, 20, 26, 32].forEach((r, i) => { const c = S("circle", { r, cx: 0, cy: 0, pathLength: 1 }, svg); delay(c, i * 0.15); });
    const M = 24;
    for (let i = 0; i < M; i++) {
      const a1 = (i / M) * Math.PI * 2, a2 = ((i + 1) / M) * Math.PI * 2;
      const [x1, y1] = P(a1, 38), [x2, y2] = P(a2, 38);
      const p = S("path", { d: `M${x1} ${y1} A 6.2 6.2 0 0 1 ${x2} ${y2}`, pathLength: 1 }, svg);
      delay(p, 0.5 + (i / M) * 0.9);
    }
    host.appendChild(spin);
  }

  /* divider: line, stepped diamond, line */
  function divider(host) {
    const svg = S("svg", { viewBox: "0 0 240 18", class: "dl thick", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" }, host);
    S("path", { d: "M0 9H104", pathLength: 1 }, svg);
    S("path", { d: "M136 9H240", pathLength: 1 }, svg).style.transitionDelay = ".1s";
    S("path", { d: "M120 1L128 9L120 17L112 9Z", pathLength: 1 }, svg).style.transitionDelay = ".3s";
    S("path", { d: "M120 5L124 9L120 13L116 9Z", class: "f" }, svg);
    S("path", { d: "M104 9L108 5M104 9L108 13M136 9L132 5M136 9L132 13", pathLength: 1 }, svg).style.transitionDelay = ".5s";
  }

  /* stepped corner brackets */
  function corners(host) {
    ["tl", "tr", "bl", "br"].forEach((c, i) => {
      const w = document.createElement("span");
      w.className = "corner " + c;
      const svg = S("svg", { viewBox: "0 0 30 30", class: "dl", "aria-hidden": "true" }, w);
      const p1 = S("path", { d: "M1 29V9L9 1H29", pathLength: 1 }, svg); delay(p1, 0.15 + i * 0.1);
      const p2 = S("path", { d: "M7 22V14L14 7H22", pathLength: 1 }, svg); delay(p2, 0.4 + i * 0.1);
      host.appendChild(w);
    });
  }

  /* small fan (half sunburst) used on cards */
  function fan(host) {
    const svg = S("svg", { viewBox: "-32 -34 64 34", class: "dl", "aria-hidden": "true" }, host);
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      const [x1, y1] = P(a, 8), [x2, y2] = P(a, 31);
      const l = S("line", { x1, y1, x2, y2, pathLength: 1 }, svg); delay(l, 0.2 + i * 0.07);
    }
    [10, 20, 31].forEach((r, i) => { const p = S("path", { d: `M${-r} 0A${r} ${r} 0 0 1 ${r} 0`, pathLength: 1 }, svg); delay(p, i * 0.15); });
    $$("line,path", svg).forEach(e => e.style.strokeWidth = "1");
  }

  function rail(host) {
    const svg = S("svg", { viewBox: "0 0 560 10", class: "dl thick", preserveAspectRatio: "none", "aria-hidden": "true" }, host);
    S("path", { d: "M0 5H250M310 5H560", pathLength: 1 }, svg);
    S("path", { d: "M280 0L285 5L280 10L275 5Z", pathLength: 1 }, svg).style.transitionDelay = ".4s";
    $$("path", svg).forEach(e => e.style.strokeWidth = "1.4");
  }

  function bullet() {
    const svg = S("svg", { viewBox: "0 0 26 26", class: "dl", "aria-hidden": "true" });
    S("path", { d: "M13 24V13M13 13L3 6M13 13L23 6M13 13L13 2M13 13L6 22M13 13L20 22", pathLength: 1 }, svg);
    $$("path", svg).forEach(e => { e.style.strokeWidth = "1.4"; });
    return svg;
  }

  $$("[data-burst]").forEach(burst);
  $$("[data-divider]").forEach(divider);
  $$("[data-corners]").forEach(corners);
  $$("[data-fan]").forEach(fan);
  $$("[data-rail]").forEach(rail);
  $$("[data-bullets] li").forEach(li => li.prepend(bullet()));

  /* ---------- flags ---------- */
  const fl = $("[data-flags]");
  if (fl && NB.flags) {
    const base = fl.dataset.base || "";
    NB.flags.forEach((f, k) => {
      const li = document.createElement("li");
      li.style.setProperty("--k", k);
      const img = new Image();
      img.src = `${base}${f.code}.${f.ext}`; img.alt = f.name; img.width = 90; img.height = 60; img.decoding = "async";
      li.appendChild(img); fl.appendChild(li);
    });
  }

  /* ---------- hours ---------- */
  const hl = $("[data-hours]");
  if (hl && NB.hours) {
    NB.hours.forEach(h => {
      const row = document.createElement("div"); row.className = "hrow";
      row.innerHTML = '<dt></dt><span class="lead"></span><dd></dd>';
      row.firstChild.textContent = h.day; row.lastChild.textContent = h.time;
      hl.appendChild(row);
    });
    const c = $("[data-closed]"); if (c) c.textContent = NB.closedLine || "";
  }

  /* ---------- location ---------- */
  $$("[data-venue]").forEach(e => e.textContent = NB.venue || "");
  $$("[data-address]").forEach(e => e.textContent = NB.address || "");
  $$("[data-area]").forEach(e => e.textContent = NB.area || "");
  const mb = $("[data-maps]");
  if (mb) {
    if (NB.mapsQuery) {
      const q = encodeURIComponent(NB.mapsQuery);
      $("[data-apple]").href = "https://maps.apple.com/?q=" + q;
      $("[data-google]").href = "https://www.google.com/maps/search/?api=1&query=" + q;
      mb.hidden = false;
    }
  }
  const soonNote = $("[data-addr-soon]");
  if (soonNote && NB.mapsQuery) soonNote.hidden = true;

  /* ---------- reserve / inquire wiring ---------- */
  $$("[data-reserve]").forEach(a => { if (NB.reserveUrl) { a.href = NB.reserveUrl; a.target = "_blank"; a.rel = "noopener"; } });
  $$("[data-inquire]").forEach(a => { if (NB.email) a.href = "mailto:" + NB.email; });
  $$("[data-book]").forEach(b => b.addEventListener("click", () => {
    if (NB.reserveUrl) { window.open(NB.reserveUrl, "_blank", "noopener"); return; }
    const msg = b.closest(".card").querySelector(".soon");
    msg.hidden = false;
  }));
  const ig = $("[data-ig]");
  if (ig && NB.instagram) { ig.href = "https://instagram.com/" + NB.instagram; ig.textContent = "@" + NB.instagram; ig.hidden = false; }

  /* ---------- countdown ---------- */
  const open = new Date(NB.openingDate).getTime(), close = new Date(NB.closingDate).getTime();
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const pad = n => String(n).padStart(2, "0");
  const cdWrap = $("[data-cd]"), msg = $("[data-cdmsg]"), od = $$("[data-odate]"), oc = $("[data-ocard]");
  function tick() {
    const now = Date.now();
    let state = now < open ? "pre" : now < close ? "open" : "post";
    if (cdWrap) cdWrap.hidden = state !== "pre";
    od.forEach(e => e.textContent = state === "pre" ? fmt.format(open) : "");
    if (msg) { msg.hidden = state === "pre"; msg.textContent = state === "open" ? "Now Open" : "See you next Navidad"; }
    if (oc) { oc.hidden = false; $("p", oc).textContent = state === "pre" ? fmt.format(open) : state === "open" ? "Now Open" : "See you next Navidad"; const h = $("h2", oc); if (h) h.textContent = state === "pre" ? "Opening Night" : "Noche Buena"; }
    if (state === "pre" && cdWrap) {
      let s = Math.max(0, Math.floor((open - now) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      [["d", d], ["h", h], ["m", m], ["s", s]].forEach(([k, v]) => { const e = $(`[data-${k}]`, cdWrap); if (e) e.textContent = pad(v); });
    }
  }
  if (cdWrap || oc) { tick(); setInterval(() => { if (!document.hidden) tick(); }, 1000); }

  /* ---------- nav ---------- */
  const burger = $(".burger"), panel = $(".panel");
  if (burger && panel) {
    const set = o => { panel.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
    burger.addEventListener("click", () => set(!panel.classList.contains("open")));
    $$("a", panel).forEach(a => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    matchMedia("(min-width:860px)").addEventListener("change", () => set(false));
  }

  /* ---------- reveal + draw (once) ---------- */
  const targets = $$(".reveal, .dl, .flags");
  const topOnes = new Set($$(".burst .dl, .splash .dl, .hero .corner .dl"));
  if (!("IntersectionObserver" in window) || reduce) targets.forEach(t => t.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    targets.forEach(t => io.observe(t));
  }
  $$("[data-shine]").forEach(e => e.classList.add("go"));
})();
