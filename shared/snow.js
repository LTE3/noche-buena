/* Noche Buena snow. Copied unchanged from the North Pole Pop-Up site (owner approved, do not tune).
   Needs two canvases in the page, in this order:
     <canvas data-snow aria-hidden="true" style="position:fixed;inset:0;pointer-events:none;z-index:0"></canvas>
     <canvas data-snow aria-hidden="true" style="position:fixed;inset:0;pointer-events:none;z-index:2"></canvas>
   First one sits behind the content, second one in front of it. */
(function () {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- falling snow: soft flakes at three depths, slow shared wind ---------- */
  function initSnow() {
    if (reduceMotion) return;
    const [back, front] = $$("canvas[data-snow]");
    if (!back || !front) return;
    back.style.opacity = 1; front.style.opacity = 1;

    // one soft-edged flake, drawn once and stamped for every flake
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sg = sprite.getContext("2d");
    const grad = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.38, "rgba(255,255,255,.95)");
    grad.addColorStop(0.7, "rgba(215,235,255,.35)");
    grad.addColorStop(1, "rgba(200,225,255,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 64, 64);

    // depth: far = many, tiny, slow. near = few, large, fast, out of focus.
    const DEPTHS = [
      { front: false, per: 9000,  max: 150, size: [4, 7.5], speed: [14, 30],  alpha: [0.65, 1], sway: 8 },
      { front: false, per: 22000, max: 60,  size: [9, 16],  speed: [32, 58],  alpha: [0.85, 1], sway: 16 },
      { front: true,  per: 70000, max: 16,  size: [22, 44], speed: [60, 105], alpha: [0.25, 0.5], sway: 26 },
    ];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const ctxs = [back, front].map((c) => c.getContext("2d"));
    let w = 0, h = 0, flakes = [], raf = 0, last = 0, t = 0;

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const widthChanged = innerWidth !== w;
      w = innerWidth; h = innerHeight;
      [back, front].forEach((c, i) => {
        c.width = w * dpr; c.height = h * dpr;
        c.style.width = w + "px"; c.style.height = h + "px";
        ctxs[i].setTransform(dpr, 0, 0, dpr, 0, 0);
      });
      if (!widthChanged) return;          // phone address bar sliding: keep the flakes
      flakes = DEPTHS.flatMap((d) =>
        Array.from({ length: Math.min(d.max, Math.round((w * h) / d.per)) }, () => ({
          ctx: ctxs[d.front ? 1 : 0],
          x: rnd(0, w), y: rnd(0, h),
          s: rnd(...d.size), v: rnd(...d.speed), a: rnd(...d.alpha),
          sway: d.sway * rnd(0.5, 1), phase: rnd(0, 6.28), rate: rnd(0.4, 1.1),
        })));
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; t += dt;
      const wind = Math.sin(t * 0.13) * 14 + Math.sin(t * 0.41) * 5;   // px/s, drifts left and right
      ctxs.forEach((c) => c.clearRect(0, 0, w, h));
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += (wind * (f.v / 60) + Math.cos(t * f.rate + f.phase) * f.sway) * dt;
        if (f.y > h + f.s) { f.y = -f.s; f.x = rnd(0, w); }
        if (f.x > w + f.s) f.x = -f.s; else if (f.x < -f.s) f.x = w + f.s;
        f.ctx.globalAlpha = f.a * (0.82 + 0.18 * Math.sin(t * f.rate * 2 + f.phase));
        f.ctx.drawImage(sprite, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      raf = requestAnimationFrame(frame);
    }
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    size();
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  }

  initSnow();
})();
