/**
 * scenery.js — the sky and the far landscape behind the road.
 * Three layers (clouds, mountains, near hills with a village) scroll
 * sideways at different speeds when the road bends, which gives depth.
 */

function layer(width, height, draw) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  draw(c.getContext("2d"), width, height);
  return c;
}

// deterministic pseudo-random so the landscape looks the same every visit
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildLayers() {
  const W = 2400;

  const clouds = layer(W, 300, (ctx, w) => {
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const x = r() * w;
      const y = 40 + r() * 170;
      const s = 0.6 + r() * 0.9;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      [[0, 0, 46], [40, -14, 40], [80, 0, 44], [36, 10, 40], [-34, 8, 30], [116, 10, 28]].forEach(([dx, dy, rad]) => {
        ctx.beginPath();
        ctx.arc(x + dx * s, y + dy * s, rad * s, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  });

  const mountains = layer(W, 260, (ctx, w, h) => {
    const r = rng(42);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#8fb4c9");
    g.addColorStop(1, "#b4d0dd");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, h);
    let x = 0;
    while (x <= w) {
      const peak = 40 + r() * 150;
      ctx.lineTo(x, peak);
      x += 80 + r() * 140;
    }
    ctx.lineTo(w, 120);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    // snow caps, the Greater Caucasus is never far away
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    const r2 = rng(42);
    x = 0;
    while (x <= w) {
      const peak = 40 + r2() * 150;
      if (peak < 90) {
        ctx.beginPath();
        ctx.moveTo(x - 26, peak + 26);
        ctx.lineTo(x, peak);
        ctx.lineTo(x + 26, peak + 26);
        ctx.fill();
      }
      x += 80 + r2() * 140;
    }
  });

  const hills = layer(W, 220, (ctx, w, h) => {
    const r = rng(99);
    ctx.fillStyle = "#6fa33d";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) {
      ctx.lineTo(x, 110 + Math.sin(x / 190) * 34 + Math.sin(x / 67) * 10);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    // distant village houses and poplars on the hills
    for (let i = 0; i < 34; i++) {
      const x = r() * w;
      const base = 120 + Math.sin(x / 190) * 34 + Math.sin(x / 67) * 10;
      if (r() < 0.55) {
        ctx.fillStyle = r() < 0.5 ? "#efe3c9" : "#e2d3b4";
        ctx.fillRect(x, base - 12, 22, 14);
        ctx.fillStyle = "#b5523b";
        ctx.beginPath();
        ctx.moveTo(x - 3, base - 12);
        ctx.lineTo(x + 11, base - 22);
        ctx.lineTo(x + 25, base - 12);
        ctx.fill();
      } else {
        ctx.fillStyle = "#4f8a2f";
        ctx.beginPath();
        ctx.ellipse(x, base - 22, 5, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#86b94a";
    ctx.fillRect(0, h - 30, w, 30);
  });

  return { clouds, mountains, hills };
}

export class Scenery {
  constructor() {
    this.layers = buildLayers();
    this.offsets = { clouds: 0, mountains: 0, hills: 0 };
  }

  /** shift layers sideways according to the curve the car is on */
  update(curve, speedPercent, dt) {
    this.offsets.clouds += 0.0008 * curve * speedPercent + dt * 0.004;
    this.offsets.mountains += 0.0016 * curve * speedPercent;
    this.offsets.hills += 0.003 * curve * speedPercent;
  }

  draw(ctx, view, climb) {
    const { width, height, horizon } = view;

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#5aa6d8");
    sky.addColorStop(0.65, "#a9d6ef");
    sky.addColorStop(1, "#d7eef7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon + 2);

    // sun with a soft glow
    const sx = width * 0.78;
    const sy = horizon * 0.32;
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, height * 0.32);
    glow.addColorStop(0, "rgba(255,250,220,0.95)");
    glow.addColorStop(0.12, "rgba(255,246,200,0.8)");
    glow.addColorStop(1, "rgba(255,246,200,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, horizon);

    const k = height / 720; // layers are drawn for a 720px-tall view
    const bob = Math.max(-40, Math.min(40, -climb * 0.004)) * k;
    this.tile(ctx, this.layers.clouds, this.offsets.clouds, 0, horizon * 0.05, k, width);
    this.tile(ctx, this.layers.mountains, this.offsets.mountains, 0, horizon - 230 * k + bob * 0.5, k, width);
    this.tile(ctx, this.layers.hills, this.offsets.hills, 0, horizon - 190 * k + bob, k, width);

    // ground below the horizon (behind the road)
    ctx.fillStyle = "#86b94a";
    ctx.fillRect(0, horizon + 30 * k + bob - 2, width, height);
  }

  tile(ctx, img, offset, _unused, y, k, width) {
    const w = img.width * k;
    const h = img.height * k;
    let x = -((((offset * w) % w) + w) % w);
    while (x < width) {
      ctx.drawImage(img, x, y, w, h);
      x += w;
    }
  }
}
