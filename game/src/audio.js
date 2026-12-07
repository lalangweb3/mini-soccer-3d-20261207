// Tiny Web Audio synth: kick, pass, whistle, goal cheer, UI. No audio files.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noiseBuffer = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  get ready() {
    return this.ctx && this.ctx.state === 'running';
  }

  noise(duration, gain, filterFreq, type = 'lowpass', delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    if (!this.noiseBuffer) {
      const len = this.ctx.sampleRate * 1.2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.7;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    src.start(t0);
    src.stop(t0 + duration + 0.05);
  }

  tone(freq, duration, gain = 0.15, type = 'sine', delay = 0, freqEnd = null) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + duration);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(env);
    env.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  click() {
    this.tone(660, 0.05, 0.07, 'triangle');
  }

  kick(power = 0.7) {
    this.noise(0.06, 0.35 + power * 0.2, 900);
    this.tone(150, 0.09, 0.28 + power * 0.15, 'sine', 0, 55);
  }

  pass() {
    this.noise(0.05, 0.2, 1400);
    this.tone(320, 0.06, 0.1, 'triangle', 0, 220);
  }

  tackle() {
    this.noise(0.1, 0.22, 650, 'bandpass');
  }

  catchBall() {
    this.noise(0.08, 0.18, 400);
  }

  whistle(long = false) {
    const dur = long ? 0.32 : 0.16;
    this.tone(2280, dur, 0.11, 'sine');
    this.tone(2420, dur, 0.06, 'sine', 0.01);
    if (long) this.tone(2280, 0.22, 0.1, 'sine', 0.4);
  }

  goal() {
    this.noise(2.2, 0.34, 900, 'bandpass', 0.05);
    this.noise(2.2, 0.18, 2200, 'highpass', 0.05);
    this.tone(523, 0.35, 0.12, 'triangle', 0.05);
    this.tone(659, 0.4, 0.1, 'triangle', 0.16);
    this.tone(784, 0.6, 0.12, 'triangle', 0.3);
    this.tone(1046, 0.7, 0.1, 'triangle', 0.45);
  }

  end() {
    this.whistle(true);
    this.tone(2280, 0.18, 0.1, 'sine', 0.7);
    this.tone(2280, 0.38, 0.1, 'sine', 0.95);
  }
}
