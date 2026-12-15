// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// A find chimes up the pentatonic ladder with the combo; a mistake thuds.

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, { type = 'sine', dur = 0.22, gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  find(combo) {
    const note = LADDER[Math.min(combo, LADDER.length - 1)];
    this.tone(note, { type: 'triangle', dur: 0.34, gain: 0.2 });
    this.tone(note * 2, { dur: 0.2, gain: 0.07, delay: 0.03 });
    this.tone(note * 1.5, { dur: 0.26, gain: 0.09, delay: 0.07 });
  }
  mistake() {
    this.tone(150, { type: 'sawtooth', dur: 0.24, gain: 0.1, slide: -70 });
    this.tone(96, { type: 'square', dur: 0.2, gain: 0.06, delay: 0.02 });
  }
  hint() {
    this.tone(1318.51, { dur: 0.3, gain: 0.1 });
    this.tone(1975.53, { dur: 0.36, gain: 0.08, delay: 0.1 });
  }
  tick() { this.tone(1100, { type: 'square', dur: 0.05, gain: 0.045 }); }
  click() { this.tone(660, { type: 'triangle', dur: 0.08, gain: 0.08 }); }
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.5, gain: 0.16, delay: i * 0.11 }));
  }
  lose() {
    [392, 329.63, 261.63].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.42, gain: 0.13, delay: i * 0.16 }));
  }
}
