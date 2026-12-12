/**
 * cockpit.js — the inside of the car, drawn over the road every frame:
 * bonnet, dashboard with a digital speedometer, steering wheel that turns
 * with the steering, A-pillars and the rear-view mirror (where the police
 * car appears at the end).
 */

const NAVY = "#102C40";
const LIME = "#DBFF00";
const WHITE = "#F7FAFC";

export function drawCockpit(ctx, view, car, police, time) {
  const { width: W, height: H } = view;
  const k = Math.min(W / 1280, H / 720);

  drawBonnet(ctx, W, H, k);
  drawPillars(ctx, W, H, k);
  drawMirror(ctx, W, H, k, police, time);
  drawDashboard(ctx, W, H, k, car);
  drawWheel(ctx, W, H, k, car.steer, time);
}

function drawBonnet(ctx, W, H, k) {
  const top = H - 210 * k;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, "#2a5878");
  g.addColorStop(0.3, "#1a3d56");
  g.addColorStop(1, "#0b2131");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, top + 70 * k);
  ctx.quadraticCurveTo(W / 2, top - 40 * k, W, top + 70 * k);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  // reflection of the sky on the bonnet
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 3 * k;
  ctx.beginPath();
  ctx.moveTo(W * 0.12, top + 58 * k);
  ctx.quadraticCurveTo(W / 2, top - 22 * k, W * 0.88, top + 58 * k);
  ctx.stroke();
}

function drawPillars(ctx, W, H, k) {
  ctx.fillStyle = "#071621";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(70 * k, 0);
  ctx.lineTo(10 * k, H * 0.62);
  ctx.lineTo(0, H * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W - 70 * k, 0);
  ctx.lineTo(W - 10 * k, H * 0.62);
  ctx.lineTo(W, H * 0.66);
  ctx.closePath();
  ctx.fill();
  // roof lining
  ctx.fillRect(0, 0, W, 14 * k);
}

function drawMirror(ctx, W, H, k, police, time) {
  const mw = 300 * k;
  const mh = 86 * k;
  const mx = W / 2 - mw / 2;
  const my = 22 * k;

  ctx.fillStyle = "#071621";
  ctx.fillRect(W / 2 - 6 * k, 0, 12 * k, my + 4 * k);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 22 * k);
  ctx.fillStyle = "#0b2131";
  ctx.fill();
  ctx.clip();

  // what's behind: sky, fields and the road running away
  const g = ctx.createLinearGradient(0, my, 0, my + mh);
  g.addColorStop(0, "#9ccfea");
  g.addColorStop(0.45, "#d7eef7");
  g.addColorStop(0.45, "#7aae40");
  g.addColorStop(1, "#6a9a36");
  ctx.fillStyle = g;
  ctx.fillRect(mx, my, mw, mh);
  ctx.fillStyle = "#5d666f";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 6 * k, my + mh * 0.45);
  ctx.lineTo(W / 2 + 6 * k, my + mh * 0.45);
  ctx.lineTo(W / 2 + 120 * k, my + mh);
  ctx.lineTo(W / 2 - 120 * k, my + mh);
  ctx.fill();

  if (police.visible) drawPoliceInMirror(ctx, W / 2 + police.x * 40 * k, my + mh * 0.45, police.size * k, time);

  // glass sheen
  const sheen = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  sheen.addColorStop(0, "rgba(255,255,255,0.25)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(mx, my, mw, mh);
  ctx.restore();

  ctx.lineWidth = 6 * k;
  ctx.strokeStyle = "#071621";
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 22 * k);
  ctx.stroke();
}

/** front view of the police car, size = width in px at k=1 */
function drawPoliceInMirror(ctx, cx, horizonY, size, time) {
  const w = size;
  const h = size * 0.55;
  const y = horizonY + size * 0.18; // bigger = closer = lower in the mirror
  const x = cx - w / 2;
  // body
  ctx.fillStyle = "#f2f4f6";
  ctx.beginPath();
  ctx.roundRect(x, y - h * 0.55, w, h * 0.55, w * 0.08);
  ctx.fill();
  ctx.fillStyle = "#1b2a38";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.16, y - h * 0.55);
  ctx.lineTo(x + w * 0.26, y - h);
  ctx.lineTo(x + w * 0.74, y - h);
  ctx.lineTo(x + w * 0.84, y - h * 0.55);
  ctx.fill();
  // stripe + headlights
  ctx.fillStyle = "#1f4fa3";
  ctx.fillRect(x, y - h * 0.3, w, h * 0.1);
  ctx.fillStyle = "#fff8d0";
  ctx.fillRect(x + w * 0.06, y - h * 0.46, w * 0.16, h * 0.1);
  ctx.fillRect(x + w * 0.78, y - h * 0.46, w * 0.16, h * 0.1);
  // light bar: red / blue flashing
  const on = Math.floor(time * 6) % 2 === 0;
  ctx.fillStyle = on ? "#ff2d3d" : "#5a1a20";
  ctx.fillRect(x + w * 0.28, y - h * 1.1, w * 0.22, h * 0.12);
  ctx.fillStyle = on ? "#1c2f5c" : "#2f7dff";
  ctx.fillRect(x + w * 0.5, y - h * 1.1, w * 0.22, h * 0.12);
  const glowColor = on ? "rgba(255,45,61,0.55)" : "rgba(47,125,255,0.55)";
  const g = ctx.createRadialGradient(cx, y - h, 0, cx, y - h, w * 1.2);
  g.addColorStop(0, glowColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - w * 1.2, y - h - w * 1.2, w * 2.4, w * 2.4);
  // wheels
  ctx.fillStyle = "#111";
  ctx.fillRect(x + w * 0.05, y, w * 0.16, h * 0.12);
  ctx.fillRect(x + w * 0.79, y, w * 0.16, h * 0.12);
}

function drawDashboard(ctx, W, H, k, car) {
  const top = H - 130 * k;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, "#0e2a3d");
  g.addColorStop(1, "#06131d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, top + 20 * k);
  ctx.quadraticCurveTo(W / 2, top - 30 * k, W, top + 20 * k);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(219,255,0,0.35)";
  ctx.lineWidth = 2 * k;
  ctx.beginPath();
  ctx.moveTo(0, top + 20 * k);
  ctx.quadraticCurveTo(W / 2, top - 30 * k, W, top + 20 * k);
  ctx.stroke();

  // digital speedometer, left of the wheel
  const sx = W / 2 - 330 * k;
  const sy = H - 70 * k;
  ctx.fillStyle = "rgba(247,250,252,0.06)";
  ctx.beginPath();
  ctx.roundRect(sx - 90 * k, sy - 52 * k, 180 * k, 96 * k, 18 * k);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = LIME;
  ctx.font = `800 ${48 * k}px Inter, "Segoe UI", sans-serif`;
  ctx.fillText(String(car.kmh).padStart(2, "0"), sx - 10 * k, sy + 12 * k);
  ctx.fillStyle = "rgba(247,250,252,0.6)";
  ctx.font = `600 ${14 * k}px Inter, "Segoe UI", sans-serif`;
  ctx.fillText("km/h", sx + 56 * k, sy + 10 * k);
  // speed bar
  ctx.fillStyle = "rgba(247,250,252,0.12)";
  ctx.fillRect(sx - 70 * k, sy + 24 * k, 140 * k, 6 * k);
  ctx.fillStyle = LIME;
  ctx.fillRect(sx - 70 * k, sy + 24 * k, 140 * k * Math.min(1, car.kmh / 90), 6 * k);

  // stops counter on the right
  const rx = W / 2 + 330 * k;
  ctx.fillStyle = "rgba(247,250,252,0.06)";
  ctx.beginPath();
  ctx.roundRect(rx - 90 * k, sy - 52 * k, 180 * k, 96 * k, 18 * k);
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.font = `800 ${40 * k}px Inter, "Segoe UI", sans-serif`;
  ctx.fillText(`${car.stopsSeen}/${car.stopsTotal}`, rx, sy + 8 * k);
  ctx.fillStyle = "rgba(247,250,252,0.6)";
  ctx.font = `600 ${14 * k}px Inter, "Segoe UI", sans-serif`;
  ctx.fillText("STOPS READ", rx, sy + 30 * k);
}

function drawWheel(ctx, W, H, k, steer, time) {
  const cx = W / 2;
  const cy = H + 40 * k;
  const r = 200 * k;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(steer * 0.9);

  // rim
  ctx.lineWidth = 34 * k;
  ctx.strokeStyle = "#0a1a26";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6 * k;
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.arc(0, 0, r + 10 * k, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  // lime marker at 12 o'clock
  ctx.lineWidth = 34 * k;
  ctx.strokeStyle = LIME;
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI / 2 - 0.06, -Math.PI / 2 + 0.06);
  ctx.stroke();

  // spokes
  ctx.fillStyle = "#13293a";
  [-Math.PI / 2 - 1.75, -Math.PI / 2 + 1.75].forEach((a) => {
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(0, -18 * k, r, 36 * k);
    ctx.restore();
  });
  // hub with the EJ badge
  ctx.fillStyle = "#13293a";
  ctx.beginPath();
  ctx.arc(0, 0, 70 * k, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = LIME;
  ctx.beginPath();
  ctx.roundRect(-26 * k, -86 * k + 30 * k, 52 * k, 34 * k, 9 * k);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `800 ${18 * k}px Inter, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EJ", 0, -39 * k);
  ctx.restore();
}

/** red/blue light washing over the whole screen while being pulled over */
export function drawSirenWash(ctx, view, time, strength) {
  if (strength <= 0) return;
  const { width: W, height: H } = view;
  const red = Math.floor(time * 5) % 2 === 0;
  const g = ctx.createRadialGradient(red ? 0 : W, 0, 0, red ? 0 : W, 0, W * 0.9);
  g.addColorStop(0, red ? `rgba(255,40,60,${0.45 * strength})` : `rgba(40,110,255,${0.45 * strength})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
