// LahmacunBlox Procedural WebAudio Synthesizer with Live Master Volume Mixer
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.volume = 0.8;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.volume;
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    setMasterVolume(pct) {
      this.volume = Math.max(0, Math.min(1, pct / 100));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      }
    }

    tone(freq, endFreq, duration, type = 'sine', vol = 0.18, delay = 0) {
      if (this.muted || this.volume <= 0.001) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    noise(duration = 0.2, vol = 0.22) {
      if (this.muted || this.volume <= 0.001) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    }

    click() { this.tone(720, 460, 0.05, 'triangle', 0.11); }
    jump() { this.tone(240, 560, 0.15, 'sine', 0.16); }
    spring() {
      this.tone(220, 880, 0.28, 'triangle', 0.22);
      this.tone(440, 1180, 0.22, 'sine', 0.14, 0.06);
    }
    coin() {
      this.tone(988, 988, 0.08, 'square', 0.1);
      this.tone(1318, 1318, 0.22, 'square', 0.1, 0.075);
    }
    buy() {
      this.tone(523, 659, 0.09, 'triangle', 0.16);
      this.tone(659, 1046, 0.18, 'triangle', 0.18, 0.09);
    }
    checkpoint() {
      this.tone(523, 523, 0.1, 'triangle', 0.16, 0);
      this.tone(659, 659, 0.1, 'triangle', 0.16, 0.09);
      this.tone(784, 1046, 0.25, 'triangle', 0.18, 0.18);
    }
    oof() {
      this.tone(310, 135, 0.24, 'sawtooth', 0.22);
      this.tone(215, 95, 0.26, 'triangle', 0.22, 0.02);
    }
    swordSwing() { this.tone(540, 170, 0.11, 'sine', 0.15); }
    swordHit() {
      this.noise(0.11, 0.24);
      this.tone(190, 80, 0.12, 'square', 0.16);
    }
    banHammer() {
      this.noise(0.38, 0.4);
      this.tone(180, 38, 0.45, 'sawtooth', 0.32);
      this.tone(880, 220, 0.3, 'triangle', 0.2, 0.04);
    }
    explosion() {
      this.noise(0.45, 0.36);
      this.tone(120, 32, 0.42, 'sawtooth', 0.26);
    }
    victory() {
      [523, 659, 784, 1046, 784, 1046].forEach((n, idx) => this.tone(n, n, 0.15, 'triangle', 0.17, idx * 0.11));
    }
  }

  window.SFX = new SoundEngine();
})();
