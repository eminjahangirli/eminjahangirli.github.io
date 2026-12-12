/**
 * audio.js — engine hum and police siren, both synthesised with the
 * Web Audio API (no sound files). Starts only after the player presses
 * "Start engine", as browsers require.
 */
export class CarAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(ctx.destination);

    // engine: two detuned saws through a low-pass filter
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0.05;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 400;
    this.osc1 = ctx.createOscillator();
    this.osc2 = ctx.createOscillator();
    this.osc1.type = "sawtooth";
    this.osc2.type = "sawtooth";
    this.osc1.frequency.value = 40;
    this.osc2.frequency.value = 40.7;
    this.osc1.connect(this.filter);
    this.osc2.connect(this.filter);
    this.filter.connect(this.engineGain);
    this.engineGain.connect(this.master);
    this.osc1.start();
    this.osc2.start();
  }

  /** speedPercent: 0..1 */
  setEngine(speedPercent) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = 38 + speedPercent * 85;
    this.osc1.frequency.setTargetAtTime(f, t, 0.1);
    this.osc2.frequency.setTargetAtTime(f * 1.012, t, 0.1);
    this.filter.frequency.setTargetAtTime(300 + speedPercent * 900, t, 0.1);
    this.engineGain.gain.setTargetAtTime(0.035 + speedPercent * 0.05, t, 0.15);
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
    if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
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
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    return this.muted;
  }
}
