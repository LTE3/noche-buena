/* Noche Buena v04: Luces de Navidad. Bulb strings, countdown, nav, reserve states, reveals. */
(function () {
  const NB = window.NB || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- strings of bulbs: swags of wire, bulbs hung along each swag ---------- */
  const PERIOD = 2.4, STEP = 0.3;
  function build(el) {
    const W = el.clientWidth;
    if (!W) return;
    el.textContent = "";
    const sag = +el.dataset.sag || 26, dir = +el.dataset.dir || 1, off = +el.dataset.off || 0;
    const y0 = 6, small = W < 520;
    const nSw = Math.max(1, Math.round(W / (small ? W / 2 : 240)));
    const sw = W / nSw, per = small ? 4 : 5;
    el.style.height = (y0 + sag + 44) + "px";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path");
    let d = "M0," + y0;
    for (let s = 0; s < nSw; s++) d += " Q" + (s * sw + sw / 2) + "," + (y0 + sag * 2) + " " + ((s + 1) * sw) + "," + y0;
    path.setAttribute("d", d);
    svg.appendChild(path);
    el.appendChild(svg);
    let i = 0;
    for (let s = 0; s < nSw; s++) {
      for (let k = 0; k < per; k++) {
        const t = (k + 0.5) / per;
        const x = s * sw + t * sw, y = y0 + 4 * sag * t * (1 - t) - 3;
        const b = document.createElement("span");
        b.className = "bulb c" + (i % 4);
        b.style.left = x.toFixed(1) + "px";
        b.style.top = y.toFixed(1) + "px";
        const dl = -((((i + off) * STEP * dir) % PERIOD) + PERIOD) % PERIOD;
        b.style.setProperty("--dl", dl.toFixed(2) + "s");
        b.innerHTML = '<i class="halo"></i><i class="sock"></i><i class="glass"></i><i class="lit"></i>';
        el.appendChild(b);
        i++;
      }
    }
  }
  function buildAll() { $$(".lights").forEach(build); }
  buildAll();
  let lastW = innerWidth, rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; buildAll(); } }, 200);
  });
  document.addEventListener("visibilitychange", () => {
    document.documentElement.classList.toggle("paused", document.hidden);
  });

  /* ---------- countdown ---------- */
  const opening = new Date(NB.openingDate), closing = new Date(NB.closingDate);
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const now = new Date();
    const pre = now < opening, live = !pre && now < closing, post = !pre && !live;
    $$("[data-pre]").forEach((e) => (e.hidden = !pre));
    $$("[data-now]").forEach((e) => (e.hidden = !live));
    $$("[data-post]").forEach((e) => (e.hidden = !post));
    if (pre) {
      let s = Math.max(0, Math.floor((opening - now) / 1000));
      const dd = Math.floor(s / 86400); s -= dd * 86400;
      const hh = Math.floor(s / 3600); s -= hh * 3600;
      const mm = Math.floor(s / 60); s -= mm * 60;
      const v = { d: dd, h: pad(hh), m: pad(mm), s: pad(s) };
      $$("[data-cd]").forEach((e) => (e.textContent = v[e.dataset.cd]));
      $$("[data-cd-text]").forEach((e) => (e.textContent = dd + "d " + hh + "h " + mm + "m"));
      $$("[data-open-date]").forEach((e) => (e.textContent = fmt.format(opening).replace(" at ", ", ")));
    }
  }
  if ($("[data-pre],[data-now],[data-post]")) { tick(); setInterval(tick, 1000); }

  /* ---------- config-driven bits ---------- */
  $$("[data-nb]").forEach((e) => { const v = NB[e.dataset.nb]; if (v) e.textContent = v; });
  const hl = $("[data-hours]");
  if (hl && NB.hours) {
    hl.innerHTML = NB.hours.map((h) => '<div class="row"><dt>' + h.day + "</dt><dd>" + h.time + "</dd></div>").join("");
  }
  $$("[data-maps]").forEach((e) => {
    if (!NB.mapsQuery) { e.hidden = true; return; }
    const q = encodeURIComponent(NB.mapsQuery);
    e.href = e.dataset.maps === "apple" ? "https://maps.apple.com/?q=" + q : "https://www.google.com/maps/search/?api=1&query=" + q;
    e.target = "_blank"; e.rel = "noopener";
  });
  $$("[data-ig]").forEach((e) => {
    if (!NB.instagram) { e.hidden = true; return; }
    e.href = "https://instagram.com/" + NB.instagram; e.textContent = "@" + NB.instagram; e.target = "_blank"; e.rel = "noopener";
  });

  /* ---------- reserve cards ---------- */
  $$("[data-reserve]").forEach((b) => {
    b.addEventListener("click", () => {
      if (NB.reserveUrl) { window.open(NB.reserveUrl, "_blank", "noopener"); return; }
      const msg = b.parentElement.querySelector(".msg");
      if (msg) { msg.textContent = b.dataset.reserve === "notify" ? "We will announce the package very soon." : "Reservations open soon."; msg.classList.add("on"); }
    });
  });
  $$("[data-inquire]").forEach((a) => {
    if (NB.email) { a.href = "mailto:" + NB.email + "?subject=" + encodeURIComponent("Noche Buena inquiry"); return; }
    a.addEventListener("click", () => {
      const msg = a.parentElement.querySelector(".msg");
      if (msg) { msg.textContent = "Inquiries open soon."; msg.classList.add("on"); }
    });
  });

  /* ---------- nav ---------- */
  const burger = $(".burger"), panel = $(".panel");
  if (burger && panel) {
    const set = (o) => { burger.setAttribute("aria-expanded", o); panel.classList.toggle("open", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", panel).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    addEventListener("resize", () => { if (innerWidth >= 800) set(false); });
  }

  /* ---------- smooth anchor scroll (JS, so CSS stays free of scroll-behavior) ---------- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const t = $(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }));

  /* ---------- scroll reveals ---------- */
  const rv = $$(".rv");
  if (rv.length) {
    if (!("IntersectionObserver" in window) || reduce) rv.forEach((e) => e.classList.add("on"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      rv.forEach((e) => io.observe(e));
    }
  }
})();
