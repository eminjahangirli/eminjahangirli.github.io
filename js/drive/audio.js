/**
 * audio.js: engine and police siren.
 * The engine uses two looped recordings of a real car (audio/engine-idle.wav
 * and audio/engine-rev.wav, cut from one recording). Idle plays when no pedal
 * is pressed, the rev loop fades in while the player accelerates forward or
 * in reverse. The siren and the end "thud" are synthesised with Web Audio.
 * Sound starts only after the player presses "Start the engine", as browsers require.
 */
const SOUNDS = { idle: "audio/engine-idle.wav", rev: "audio/engine-rev.wav" };
const VOLUME = 0.5;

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
    this.revGain.gain.value = 0;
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
        this.revSrc = this.loop(rev, this.revGain);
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
    // crossfade: quick when pressing the pedal, a bit slower when letting go
    const tc = throttle ? 0.12 : 0.3;
    this.revGain.gain.setTargetAtTime(throttle ? 0.75 : 0, t, tc);
    this.idleGain.gain.setTargetAtTime(throttle ? 0.15 : 0.9, t, tc);
    // the faster the car goes, the higher the engine sounds
    this.revSrc.playbackRate.setTargetAtTime(0.8 + speedPercent * 0.45, t, 0.2);
    this.idleSrc.playbackRate.setTargetAtTime(1 + speedPercent * 0.2, t, 0.3);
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
