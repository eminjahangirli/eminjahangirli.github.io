/**
 * road.js — builds the track and draws it in pseudo-3D.
 *
 * The road is a long list of short segments. Each frame the segments in
 * front of the car are projected from world space onto the screen
 * (x / z perspective). Curves are faked by shifting each segment sideways a
 * little more than the one before it; hills come from each segment's height.
 */

export const SEGMENT_LENGTH = 200; // world units per segment
export const ROAD_WIDTH = 1100; // half the road width, in world units
export const RUMBLE_LENGTH = 3; // segments per colour stripe
export const DRAW_DISTANCE = 260; // how many segments ahead are drawn
export const CAMERA_HEIGHT = 820;
export const FIELD_OF_VIEW = 100; // degrees
export const CAMERA_DEPTH = 1 / Math.tan(((FIELD_OF_VIEW / 2) * Math.PI) / 180);

const COLORS = {
  light: { road: "#5d666f", grass: "#86b94a", rumble: "#d8cfae", lane: "#f3f1e7" },
  dark: { road: "#58616a", grass: "#7aae40", rumble: "#c3b993", lane: null },
  fog: "#cfe7f2",
};

const ease = {
  in: (a, b, p) => a + (b - a) * p * p,
  out: (a, b, p) => a + (b - a) * (1 - (1 - p) * (1 - p)),
  inOut: (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5),
};

export class Track {
  constructor() {
    this.segments = [];
  }

  get length() {
    return this.segments.length * SEGMENT_LENGTH;
  }

  lastY() {
    return this.segments.length ? this.segments[this.segments.length - 1].p2.world.y : 0;
  }

  addSegment(curve, y) {
    const n = this.segments.length;
    this.segments.push({
      index: n,
      p1: { world: { x: 0, y: this.lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
      p2: { world: { x: 0, y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
      curve,
      sprites: [],
      color: Math.floor(n / RUMBLE_LENGTH) % 2 ? COLORS.dark : COLORS.light,
    });
  }

  /** a stretch of road that eases into a curve/hill, holds it and eases out */
  addRoad(enter, hold, leave, curve = 0, hill = 0) {
    const startY = this.lastY();
    const endY = startY + hill * SEGMENT_LENGTH;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) this.addSegment(ease.in(0, curve, n / enter), ease.inOut(startY, endY, n / total));
    for (let n = 0; n < hold; n++) this.addSegment(curve, ease.inOut(startY, endY, (enter + n) / total));
    for (let n = 0; n < leave; n++) this.addSegment(ease.inOut(curve, 0, n / leave), ease.inOut(startY, endY, (enter + hold + n) / total));
  }

  addSprite(index, name, offset) {
    if (index >= 0 && index < this.segments.length) this.segments[index].sprites.push({ name, offset });
  }

  find(z) {
    const i = Math.floor(z / SEGMENT_LENGTH) % this.segments.length;
    return this.segments[(i + this.segments.length) % this.segments.length];
  }
}

/** Village layout: gentle bends and small hills, never anything too hard. */
export function buildTrack(stopCount, spacing, firstStop) {
  const track = new Track();
  const L = { short: 25, medium: 50, long: 100 };
  const C = { easy: 1.6, medium: 3, hard: 4.5 };
  const H = { low: 6, medium: 14 };

  track.addRoad(L.medium, L.medium, L.medium, 0, 0);
  const pattern = [
    [L.medium, L.medium, L.medium, C.easy, H.low],
    [L.short, L.medium, L.short, 0, -H.low],
    [L.medium, L.short, L.medium, -C.medium, 0],
    [L.medium, L.medium, L.medium, 0, H.medium],
    [L.medium, L.medium, L.medium, C.medium, -H.medium],
    [L.short, L.short, L.short, 0, 0],
    [L.medium, L.long, L.medium, -C.easy, H.low],
    [L.medium, L.medium, L.medium, C.hard, -H.low],
    [L.long, L.short, L.medium, 0, 0],
  ];
  const needed = firstStop + stopCount * spacing + 900;
  let i = 0;
  while (track.segments.length < needed) {
    const [e, h, l, c, y] = pattern[i % pattern.length];
    track.addRoad(e, h, l, c, y);
    i++;
  }
  return track;
}

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function project(p, camX, camY, camZ, width, horizon, height) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = (p.world.y || 0) - camY;
  p.camera.z = (p.world.z || 0) - camZ;
  p.screen.scale = CAMERA_DEPTH / p.camera.z;
  p.screen.x = Math.round(width / 2 + (p.screen.scale * p.camera.x * width) / 2);
  p.screen.y = Math.round(horizon - (p.screen.scale * p.camera.y * height) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_WIDTH * width) / 2);
}

function drawSegment(ctx, width, seg, fog, maxy) {
  const { p1, p2, color } = seg;
  let x1 = p1.screen.x;
  let y1 = p1.screen.y;
  let w1 = p1.screen.w;
  const x2 = p2.screen.x;
  const y2 = p2.screen.y;
  const w2 = p2.screen.w;
  // part of this segment is hidden behind a hill crest: cut it at maxy
  if (y1 > maxy) {
    const t = (maxy - y2) / (y1 - y2);
    x1 = x2 + (x1 - x2) * t;
    w1 = w2 + (w1 - w2) * t;
    y1 = maxy;
  }

  // each segment overlaps the one in front by 1px so no seams show between them
  y1 += 1;
  ctx.fillStyle = color.grass;
  ctx.fillRect(0, y2, width, y1 - y2);

  // road surfaces reach 1px further than the grass so their anti-aliased
  // edges land on the same colour (the camera is slightly rotated)
  const yb = y1 + 1;
  const r1 = w1 / 9;
  const r2 = w2 / 9;
  polygon(ctx, x1 - w1 - r1, yb, x1 - w1, yb, x2 - w2, y2, x2 - w2 - r2, y2, color.rumble);
  polygon(ctx, x1 + w1 + r1, yb, x1 + w1, yb, x2 + w2, y2, x2 + w2 + r2, y2, color.rumble);
  polygon(ctx, x1 - w1, yb, x1 + w1, yb, x2 + w2, y2, x2 - w2, y2, color.road);

  if (color.lane) {
    const l1 = w1 / 40;
    const l2 = w2 / 40;
    polygon(ctx, x1 - l1, yb, x1 + l1, yb, x2 + l2, y2, x2 - l2, y2, color.lane);
  }

  if (fog < 1) {
    ctx.globalAlpha = 1 - fog;
    ctx.fillStyle = COLORS.fog;
    ctx.fillRect(0, y2, width, y1 - y2);
    ctx.globalAlpha = 1;
  }
}

/**
 * Draws the road and its sprites.
 * @returns the camera height used, so the background can follow hills
 */
export function renderRoad(ctx, view, track, sprites, state) {
  const { width, height, horizon } = view;
  const { position, playerX } = state;
  const segments = track.segments;
  const base = track.find(position);
  const basePercent = (position % SEGMENT_LENGTH) / SEGMENT_LENGTH;
  const camY = CAMERA_HEIGHT + base.p1.world.y + (base.p2.world.y - base.p1.world.y) * basePercent;

  let maxy = height;
  let x = 0;
  let dx = -(base.curve * basePercent);

  for (let n = 0; n < DRAW_DISTANCE; n++) {
    const seg = segments[(base.index + n) % segments.length];
    const looped = seg.index < base.index;
    const camZ = position - (looped ? track.length : 0);
    seg.fog = Math.exp(-((n / DRAW_DISTANCE) ** 2) * 3.2);
    seg.clip = maxy;

    project(seg.p1, playerX * ROAD_WIDTH - x, camY, camZ, width, horizon, height);
    project(seg.p2, playerX * ROAD_WIDTH - x - dx, camY, camZ, width, horizon, height);
    x += dx;
    dx += seg.curve;

    if (seg.p1.camera.z <= CAMERA_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
    drawSegment(ctx, width, seg, seg.fog, maxy);
    maxy = seg.p2.screen.y;
  }

  // sprites, back to front, clipped by hills in front of them
  for (let n = DRAW_DISTANCE - 1; n > 0; n--) {
    const seg = segments[(base.index + n) % segments.length];
    if (!seg.sprites.length || seg.p1.camera.z <= CAMERA_DEPTH) continue;
    const scale = seg.p1.screen.scale;
    for (const s of seg.sprites) {
      const sprite = sprites[s.name];
      if (!sprite) continue;
      const destW = (sprite.worldW * scale * width) / 2;
      const destH = destW * (sprite.img.height / sprite.img.width);
      let destX = seg.p1.screen.x + (scale * s.offset * ROAD_WIDTH * width) / 2;
      destX += s.offset < 0 ? -destW : 0; // left-side objects grow away from the road
      const destY = seg.p1.screen.y - destH;
      if (destX > width || destX + destW < 0 || destW < 2) continue;
      const clipH = Math.max(0, destY + destH - seg.clip);
      if (clipH >= destH) continue;
      const srcH = sprite.img.height - (sprite.img.height * clipH) / destH;
      ctx.globalAlpha = Math.min(1, seg.fog * 1.4);
      ctx.drawImage(sprite.img, 0, 0, sprite.img.width, srcH, destX, destY, destW, destH - clipH);
      ctx.globalAlpha = 1;
    }
  }
  return camY;
}
