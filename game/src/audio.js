// Tiny Web Audio synth: kick, pass, whistle, goal cheer, UI. No audio files.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmGain = null;
    this.muted = false;
    this.noiseBuffer = null;
    // Audio must never block the game (Warung Senja lesson): if the
    // AudioContext never reaches 'running', give up for the session.
    // There are zero audio files in this game (everything is synthesized),
    // so the 20s/file preload timeout is vacuously satisfied; the 30s
    // global watchdog below is the real guard.
    this.dead = false;
    this._resumeWatchdog = null;
    this.bgmTimer = null;
    this.bgmChord = 0;
    this.bgmNext = 0;
    this.crowdSrc = null;
    this.crowdGain = null;
  }

  ensure() {
    if (this.dead) return;
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          this.dead = true;
          return;
        }
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.9;
        this.bgmGain.connect(this.master);
      } catch {
        this.dead = true;
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      let resumed;
      try {
        resumed = this.ctx.resume();
      } catch {
        this.dead = true;
        return;
      }
      if (resumed && typeof resumed.catch === 'function') {
        resumed.catch(() => {
          this.dead = true;
        });
        if (!this._resumeWatchdog) {
          this._resumeWatchdog = setTimeout(() => {
            if (this.ctx && this.ctx.state !== 'running') this.dead = true;
          }, 30000);
        }
      }
    }
  }

  ensureNoiseBuffer() {
    if (!this.ctx) return null;
    if (!this.noiseBuffer) {
      const len = this.ctx.sampleRate * 1.2;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noiseBuffer;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  get ready() {
    return this.ctx && this.ctx.state === 'running';
  }

  noise(duration, gain, filterFreq, type = 'lowpass', delay = 0) {
    if (this.dead || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    if (!this.ensureNoiseBuffer()) return;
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
    if (this.dead || !this.ctx) return;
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

  // ---------- light background music (synthesized, mutable) ----------

  _pad(freq, t0, dur, gain, type = 'triangle') {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.5);
    env.gain.setValueAtTime(gain, t0 + Math.max(0.6, dur - 0.6));
    env.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  startBgm() {
    this.ensure();
    if (this.dead || !this.ctx || this.bgmTimer) return;
    this.bgmChord = 0;
    this.bgmNext = this.ctx.currentTime + 0.1;
    const CHORDS = [
      [261.6, 329.6, 392.0], // C
      [196.0, 246.9, 293.7], // G
      [220.0, 261.6, 329.6], // Am
      [174.6, 220.0, 261.6], // F
    ];
    const BASS = [130.8, 98.0, 110.0, 87.3];
    this.bgmTimer = setInterval(() => {
      if (this.dead || !this.ctx || this.ctx.state !== 'running') return;
      while (this.bgmNext < this.ctx.currentTime + 0.7) {
        const chord = CHORDS[this.bgmChord % 4];
        const bass = BASS[this.bgmChord % 4];
        const t0 = this.bgmNext;
        for (const f of chord) this._pad(f, t0, 2.4, 0.028);
        this._pad(bass, t0, 2.4, 0.05, 'sine');
        this.bgmNext += 2.4;
        this.bgmChord += 1;
      }
    }, 300);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  setBgmPaused(paused) {
    if (this.bgmGain) this.bgmGain.gain.value = paused ? 0 : 0.9;
  }

  get bgmOn() {
    return !!this.bgmTimer;
  }

  // ---------- crowd murmur during play ----------

  startCrowd() {
    this.ensure();
    if (this.dead || !this.ctx || this.crowdSrc) return;
    if (!this.ensureNoiseBuffer()) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 480;
    filter.Q.value = 0.4;
    this.crowdGain = this.ctx.createGain();
    this.crowdGain.gain.value = 0.02;
    src.connect(filter);
    filter.connect(this.crowdGain);
    this.crowdGain.connect(this.master);
    src.start();
    this.crowdSrc = src;
  }

  stopCrowd() {
    if (this.crowdSrc) {
      try {
        this.crowdSrc.stop();
      } catch {
        /* already stopped */
      }
      this.crowdSrc = null;
    }
  }
}
