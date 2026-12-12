/**
 * audio.js: engine and police siren.
 * The engine uses two recordings of a real car. audio/engine-idle.wav loops
 * whenever no pedal is pressed. audio/engine-rev.wav is a rev-up: each press of
 * the pedal (forward or reverse) plays it from a point that matches the current
 * speed, and once it reaches the top it keeps looping its last part (REV_LOOP). The siren and the end "thud" are synthesised with Web Audio.
 * Sound starts only after the player presses "Start the engine", as browsers require.
 */
const SOUNDS = { idle: "audio/engine-idle.wav", rev: "audio/engine-rev.wav" };
const VOLUME = 0.5;
const REV_LOOP = [4.4, 6.0]; // seconds: the loopable top of the rev-up
const REV_LEVEL = 0.6;

export class CarAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.engineOn = true;
  }

  start() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : VOLUME;
    this.master.connect(ctx.destination);

    this.engineGain = ctx.createGain(); // overall engine level (used to switch the engine off)
    this.engineGain.connect(this.master);
    this.idleGain = ctx.createGain();
    this.revGain = ctx.createGain();
    this.idleGain.gain.value = 0;
    this.revGain.gain.value = 1;
    this.idleGain.connect(this.engineGain);
    this.revGain.connect(this.engineGain);

    // load both loops, then start them together
    Promise.all(
      Object.values(SOUNDS).map((url) =>
        fetch(url)
          .then((r) => r.arrayBuffer())
          .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
      )
    )
      .then(([idle, rev]) => {
        this.idleSrc = this.loop(idle, this.idleGain);
        this.revBuffer = rev;
        this.idleGain.gain.setTargetAtTime(0.9, ctx.currentTime, 0.3);
      })
      .catch(() => {
        /* no engine sound if the files can't load; the game still works */
      });
  }

  loop(buffer, out) {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(out);
    src.start();
    return src;
  }

  /**
   * speedPercent: 0..1 (absolute speed, forward or backward)
   * throttle: true while a pedal is pressed to accelerate (forward or in reverse)
   */
  setEngine(speedPercent, throttle) {
    if (!this.idleSrc || !this.engineOn) return;
    const t = this.ctx.currentTime;
    if (throttle && !this.revSrc) this.revStart(speedPercent);
    if (!throttle && this.revSrc) this.revStop();
    // crossfade: quick when pressing the pedal, a bit slower when letting go
    const tc = throttle ? 0.08 : 0.25;
    this.idleGain.gain.setTargetAtTime(throttle ? 0.12 : 0.9, t, tc);
    this.idleSrc.playbackRate.setTargetAtTime(1 + speedPercent * 0.2, t, 0.3);
  }

  revStart(speedPercent) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.revBuffer;
    src.loop = true;
    src.loopStart = REV_LOOP[0];
    src.loopEnd = REV_LOOP[1];
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(REV_LEVEL, ctx.currentTime, 0.06);
    src.connect(g);
    g.connect(this.revGain);
    // already moving fast? skip the low part of the rev-up
    src.start(0, Math.min(speedPercent, 1) * (REV_LOOP[0] - 0.2));
    this.revSrc = src;
    this.revSrcGain = g;
  }

  revStop() {
    const t = this.ctx.currentTime;
    this.revSrcGain.gain.cancelScheduledValues(t);
    this.revSrcGain.gain.setTargetAtTime(0, t, 0.12);
    this.revSrc.stop(t + 0.8);
    this.revSrc = null;
  }

  siren(on) {
    if (!this.ctx) return;
    if (on && !this.sirenOsc) {
      const ctx = this.ctx;
      this.sirenOsc = ctx.createOscillator();
      this.sirenOsc.type = "square";
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 1.6; // wail speed
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(this.sirenOsc.frequency);
      this.sirenOsc.frequency.value = 900;
      this.sirenGain = ctx.createGain();
      this.sirenGain.gain.value = 0;
      this.sirenGain.gain.setTargetAtTime(0.06, ctx.currentTime, 1.2);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 1800;
      this.sirenOsc.connect(f);
      f.connect(this.sirenGain);
      this.sirenGain.connect(this.master);
      this.sirenOsc.start();
      lfo.start();
      this.lfo = lfo;
    } else if (!on && this.sirenOsc) {
      this.sirenOsc.stop();
      this.lfo.stop();
      this.sirenOsc = null;
    }
  }

  stopEngine() {
    this.engineOn = false;
    if (this.revSrc) this.revStop();
    if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
  }

  restartEngine() {
    this.engineOn = true;
    if (this.engineGain) this.engineGain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.2);
  }

  /** the low "thud" when the busted screen appears */
  boom() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 1.2);
    g.gain.setValueAtTime(0.5, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
    o.connect(g);
    g.connect(this.master);
    o.start();
    o.stop(ctx.currentTime + 1.5);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
    return this.muted;
  }
}
