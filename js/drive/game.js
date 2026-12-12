/**
 * game.js — entry point of the Test Drive page.
 * Ties the pieces together and runs the game loop:
 *   intro → driving → chase (police behind) → pulled over → busted
 */
import { buildTrack, renderRoad, SEGMENT_LENGTH } from "./road.js";
import { buildSprites } from "./sprites.js";
import { Scenery } from "./scenery.js";
import { drawCockpit, drawSirenWash } from "./cockpit.js";
import { createInput } from "./input.js";
import { CarAudio } from "./audio.js";
import { Hud } from "./hud.js";
import { STOPS, CHASE_CARD } from "./story.js";
import { renderResumeList } from "./resume-list.js";

const FIRST_STOP = 110; // segment index of the first landmark
const SPACING = 150; // segments between landmarks
const CARD_LEAD = 55; // a stop's card appears this many segments before the landmark
const CHASE_AT = FIRST_STOP + (STOPS.length - 1) * SPACING + 95;

const MAX_SPEED = SEGMENT_LENGTH * 26; // world units per second (shown as 90 km/h)
const ACCEL = MAX_SPEED / 3.5;
const BRAKE = MAX_SPEED / 1.2;
const COAST = MAX_SPEED / 7;
const OFFROAD_LIMIT = MAX_SPEED / 3;
const OFFROAD_DECEL = MAX_SPEED / 1.5;
const REVERSE_MAX = MAX_SPEED * 0.5; // top speed backwards (45 km/h)
const CENTRIFUGAL = 0.22;
const PULL_OVER_X = 1.5; // where the car stops: on the right shoulder

const stage = document.querySelector("[data-stage]");
const canvas = stage.querySelector("[data-canvas]");
const ctx = canvas.getContext("2d");
const intro = stage.querySelector("[data-intro]");
const muteBtn = stage.querySelector("[data-mute]");
const touch = window.matchMedia("(pointer: coarse)").matches;

const hud = new Hud(stage, STOPS.length);
const input = createInput(stage);
const audio = new CarAudio();
const view = { width: 0, height: 0, horizon: 0 };

let sprites;
let track;
let scenery;
let state;

function freshState() {
  return {
    mode: "intro",
    position: 0,
    playerX: 0,
    speed: 0,
    steer: 0,
    topSpeed: 0,
    time: 0, // total time, used for animations
    driveTime: 0,
    modeTime: 0,
    stopsSeen: 0,
    police: { visible: false, size: 8, x: 0 },
    stars: 0,
    wash: 0,
    shake: 0,
    moved: false,
  };
}

/* ---------------------------------------------------------------------- */
/* Setup                                                                  */
/* ---------------------------------------------------------------------- */

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** landmarks at each stop, and village scenery everywhere else */
function populate() {
  const r = rng(2026);
  const stopIdx = STOPS.map((_, i) => FIRST_STOP + i * SPACING);
  // keep the view of each landmark clear: nothing on its side of the road just before or after it
  const nearStop = (n, side) => stopIdx.some((s, i) => n > s - 45 && n < s + 8 && STOPS[i].side === side);

  STOPS.forEach((stop, i) => track.addSprite(stopIdx[i], stop.landmark, stop.side * 1.3));

  const total = track.segments.length;
  for (let n = 12; n < total; n++) {
    // power line poles on the right, every 24 segments
    if (n % 24 === 0 && !nearStop(n, 1) && n < CHASE_AT - 30) track.addSprite(n, "pole", 1.18);
    // wooden fences run along some stretches on the left
    if (Math.floor(n / 90) % 3 === 1 && n % 5 === 0 && !nearStop(n, -1)) track.addSprite(n, "fence", -1.15);

    if (n % 3 !== 0) continue;
    for (const side of [-1, 1]) {
      if (nearStop(n, side)) continue;
      // leave the right shoulder empty where the police pull the car over
      if (side === 1 && n > CHASE_AT - 30) {
        if (r() < 0.2) track.addSprite(n, "tree", 2.8 + r() * 1.5);
        continue;
      }
      const roll = r();
      const far = 1.6 + r() * 2.6;
      if (roll < 0.16) track.addSprite(n, r() < 0.5 ? "tree" : "tree2", side * far);
      else if (roll < 0.27) track.addSprite(n, "poplar", side * (1.35 + r() * 0.6));
      else if (roll < 0.33) track.addSprite(n, "bush", side * (1.3 + r() * 1.2));
      else if (roll < 0.355) track.addSprite(n, r() < 0.5 ? "house" : "house2", side * (2.2 + r() * 1.6));
      else if (roll < 0.375) track.addSprite(n, "haystack", side * (2 + r() * 2));
      else if (roll < 0.39) track.addSprite(n, "sheep", side * (1.8 + r() * 2.4));
    }
  }
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  view.width = canvas.width;
  view.height = canvas.height;
  view.horizon = Math.round(canvas.height * 0.47);
  if (state && state.mode !== "driving") render();
}

/* ---------------------------------------------------------------------- */
/* Update                                                                 */
/* ---------------------------------------------------------------------- */

function setMode(mode) {
  state.mode = mode;
  state.modeTime = 0;
}

function update(dt) {
  state.time += dt;
  state.modeTime += dt;
  if (state.mode === "intro" || state.mode === "busted") return;

  const seg = track.find(state.position);
  const speedPct = state.speed / MAX_SPEED;
  const keys = input.keys;
  let steerTarget = 0;
  state.throttle = false; // is a pedal pressed to accelerate? (drives the engine sound)

  if (state.mode === "driving") {
    state.driveTime += dt;
    steerTarget = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
    const gas = keys.up || (touch && !keys.down);
    state.throttle = gas || (keys.down && state.speed <= 0);
    if (gas) state.speed += (state.speed < 0 ? BRAKE : ACCEL) * dt;
    else if (keys.down) state.speed -= (state.speed > 0 ? BRAKE : ACCEL * 0.6) * dt; // brake, then reverse
    else state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), COAST * dt);
    if (!state.moved && (keys.up || keys.left || keys.right)) {
      state.moved = true;
      hud.hideHint();
    }
    if (seg.index >= CHASE_AT) startChase();
  } else if (state.mode === "chase") {
    state.driveTime += dt;
    const t = state.modeTime;
    state.stars = Math.min(5, 1 + Math.floor(t / 0.55));
    hud.setStars(state.stars);
    state.police.visible = true;
    state.police.size = Math.min(130, 8 + t * 34);
    state.police.x = Math.sin(t * 0.8) * 0.4 + state.playerX * 0.3;
    state.wash = Math.min(1, t / 3);
    if (t < 2.2) {
      // the player still has control for a moment
      steerTarget = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
      state.speed += (keys.up ? ACCEL : -COAST) * dt;
      state.throttle = keys.up;
    } else {
      // then the car is guided onto the shoulder and stops
      steerTarget = Math.max(-0.7, Math.min(0.7, (PULL_OVER_X - state.playerX) * 1.6));
      state.speed -= (MAX_SPEED / 3.2) * dt;
      if (state.speed <= 0 && Math.abs(PULL_OVER_X - state.playerX) < 0.15) {
        state.speed = 0;
        setMode("stopped");
        audio.stopEngine();
      } else if (state.speed <= 0) {
        state.speed = Math.max(state.speed, MAX_SPEED * 0.06); // creep until on the shoulder
      }
    }
  } else if (state.mode === "stopped") {
    steerTarget = 0;
    state.police.size = Math.min(170, state.police.size + dt * 40);
    if (state.modeTime > 1.8) bust();
  }

  // smooth steering wheel
  state.steer += (steerTarget - state.steer) * Math.min(1, dt * 6);

  // sideways movement + the road's curve pushing the car outwards
  const dx = dt * 2.4 * Math.abs(speedPct);
  state.playerX += state.steer * dx;
  state.playerX -= dx * Math.abs(speedPct) * seg.curve * CENTRIFUGAL;

  // grass slows the car down
  const offroad = Math.abs(state.playerX) > 1.1 && state.mode === "driving";
  if (offroad && Math.abs(state.speed) > OFFROAD_LIMIT) state.speed -= OFFROAD_DECEL * dt;
  state.shake = offroad && Math.abs(state.speed) > 1 ? (Math.random() - 0.5) * 0.012 : 0;

  state.playerX = Math.max(-2.4, Math.min(2.4, state.playerX));
  const minSpeed = state.mode === "driving" ? -REVERSE_MAX : 0;
  state.speed = Math.max(minSpeed, Math.min(MAX_SPEED, state.speed));
  state.position = Math.max(0, state.position + state.speed * dt);
  if (state.position === 0 && state.speed < 0) state.speed = 0;
  state.topSpeed = Math.max(state.topSpeed, state.speed);

  scenery.update(seg.curve, speedPct, dt);
  audio.setEngine(Math.abs(speedPct), state.throttle);

  // which résumé stop are we at?
  const idx = track.find(state.position).index;
  let current = -1;
  STOPS.forEach((_, i) => {
    if (idx >= FIRST_STOP + i * SPACING - CARD_LEAD) current = i;
  });
  if (current >= 0 && state.mode === "driving") hud.showCard(STOPS[current], current);
  if (current + 1 > state.stopsSeen) {
    state.stopsSeen = current + 1;
    hud.setProgress(state.stopsSeen);
  }
}

function startChase() {
  setMode("chase");
  hud.showCard(CHASE_CARD, "chase");
  audio.siren(true);
}

function bust() {
  setMode("busted");
  input.enable(false);
  stage.classList.add("is-busted");
  audio.boom();
  window.setTimeout(() => audio.siren(false), 2500);
  const secs = Math.round(state.driveTime);
  hud.showBusted({
    stops: state.stopsSeen,
    total: STOPS.length,
    top: Math.round((state.topSpeed / MAX_SPEED) * 90),
    time: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`,
  });
}

/* ---------------------------------------------------------------------- */
/* Render                                                                 */
/* ---------------------------------------------------------------------- */

function render() {
  const { width: W, height: H } = view;
  ctx.save();
  // lean the camera slightly into the steering for a smoother feel
  ctx.translate(W / 2, H * 0.6);
  ctx.rotate(-state.steer * 0.018 + state.shake);
  ctx.translate(-W / 2, -H * 0.6);
  const overscan = W * 0.04;
  ctx.translate(-overscan / 2, -overscan / 2);
  const wide = { width: W + overscan, height: H + overscan, horizon: view.horizon + overscan / 2 };

  const seg = track.find(state.position);
  scenery.draw(ctx, wide, seg.p1.world.y);
  renderRoad(ctx, wide, track, sprites, state);
  ctx.restore();

  drawCockpit(
    ctx,
    view,
    {
      steer: state.steer,
      kmh: Math.round((Math.abs(state.speed) / MAX_SPEED) * 90),
      stopsSeen: state.stopsSeen,
      stopsTotal: STOPS.length,
    },
    state.police,
    state.time
  );
  drawSirenWash(ctx, view, state.time, state.wash);
}

/* ---------------------------------------------------------------------- */
/* Loop and controls                                                      */
/* ---------------------------------------------------------------------- */

let last = 0;
let running = false;
let visible = true;

function frame(now) {
  if (!running) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

function run() {
  if (running || !visible) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function pause() {
  running = false;
}

function startDriving() {
  intro.classList.add("is-hidden");
  audio.start();
  input.enable(true);
  setMode("driving");
  canvas.focus({ preventScroll: true });
  stage.scrollIntoView({ behavior: "smooth", block: "end" });
  run();
}

function restart() {
  hud.hideBusted();
  stage.classList.remove("is-busted");
  audio.siren(false);
  const muted = audio.muted;
  state = freshState();
  hud.setStars(0);
  hud.setProgress(0);
  hud.current = null;
  audio.muted = muted;
  audio.restartEngine();
  startDriving();
}

async function init() {
  renderResumeList(document.querySelector("[data-resume-list]"), STOPS);
  try {
    await Promise.all([document.fonts.load('800 40px "Inter"'), document.fonts.load('600 20px "Inter"')]);
  } catch {
    /* fonts are optional: fall back to system fonts */
  }
  sprites = buildSprites();
  track = buildTrack(STOPS.length, SPACING, FIRST_STOP);
  populate();
  scenery = new Scenery();
  state = freshState();
  resize();
  render();
  stage.classList.add("is-ready");

  window.addEventListener("resize", resize);
  stage.querySelector("[data-start]").addEventListener("click", startDriving);
  stage.querySelector("[data-restart]").addEventListener("click", restart);
  muteBtn.addEventListener("click", () => {
    const muted = audio.toggleMute();
    muteBtn.querySelector("use").setAttribute("href", `images/icons.svg#${muted ? "i-speaker-off" : "i-speaker"}`);
    muteBtn.setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
  });

  // pause the loop when the game is scrolled out of view or the tab is hidden
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && state.mode !== "intro" && state.mode !== "busted") run();
    else if (!visible) pause();
  }).observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else if (state.mode !== "intro") run();
  });
}

init();
