// LahmacunBlox Nostalgic 2006–2008 Sound Synthesizer (Classic Oof, Swoosh Jump, Plastic Studs, Linked Sword & Bubble Pop)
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

    noise(duration = 0.2, vol = 0.22, cutoff = 950) {
      if (this.muted || this.volume <= 0.001) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    }

    // Nostalgic 2007 crisp UI button click
    click() {
      this.tone(1050, 520, 0.038, 'square', 0.09);
    }

    // Realistic sneaker/boot footstep with subtle surface texture
    step() {
      this.noise(0.045, 0.055, 720);
      this.tone(145 + Math.random() * 35, 68, 0.048, 'sine', 0.075);
    }

    // Crisp cushioned landing thud after jumping/falling
    land() {
      this.noise(0.09, 0.12, 520);
      this.tone(118, 46, 0.11, 'sine', 0.16);
    }

    // Classic 2007 "Swoosh!" jump sound
    jump() {
      this.noise(0.16, 0.12, 1600);
      this.tone(185, 590, 0.17, 'sine', 0.18);
      this.tone(260, 740, 0.14, 'triangle', 0.09, 0.02);
    }

    // Classic Superball / Coil Boing!
    spring() {
      this.tone(190, 920, 0.26, 'sawtooth', 0.16);
      this.tone(380, 1240, 0.22, 'sine', 0.15, 0.04);
    }

    coin() {
      this.tone(988, 988, 0.075, 'square', 0.11);
      this.tone(1318, 1318, 0.22, 'square', 0.11, 0.07);
    }

    buy() {
      this.tone(523, 523, 0.08, 'square', 0.12, 0);
      this.tone(659, 659, 0.08, 'square', 0.12, 0.07);
      this.tone(784, 1046, 0.18, 'triangle', 0.16, 0.14);
    }

    checkpoint() {
      this.tone(440, 440, 0.09, 'square', 0.12, 0);
      this.tone(554, 554, 0.09, 'square', 0.12, 0.08);
      this.tone(659, 880, 0.24, 'square', 0.14, 0.16);
    }

    // Classic 2006-2008 vocal formant "Oof / Uuhh!" sound!
    oof() {
      if (this.muted || this.volume <= 0.001) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const t0 = this.ctx.currentTime;
      const dur = 0.28;
      const src = this.ctx.createOscillator();
      src.type = 'sawtooth';
      src.frequency.setValueAtTime(212, t0);
      src.frequency.exponentialRampToValueAtTime(134, t0 + dur);

      // Vowel 'oo-uh' formant filters
      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass'; f1.frequency.value = 390; f1.Q.value = 3.5;
      const f2 = this.ctx.createBiquadFilter();
      f2.type = 'bandpass'; f2.frequency.value = 780; f2.Q.value = 4.0;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.01, t0);
      env.gain.linearRampToValueAtTime(0.45, t0 + 0.025);
      env.gain.exponentialRampToValueAtTime(0.002, t0 + dur);

      src.connect(f1); src.connect(f2);
      f1.connect(env); f2.connect(env);
      env.connect(this.masterGain);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    }

    // Classic Linked Sword metallic unsheath + lunge slash
    swordUnsheath() {
      this.noise(0.14, 0.14, 4200);
      this.tone(1200, 2600, 0.18, 'triangle', 0.12);
    }
    swordSwing() {
      this.noise(0.12, 0.18, 2400);
      this.tone(620, 195, 0.13, 'sawtooth', 0.14);
    }
    swordHit() {
      this.noise(0.14, 0.28, 1400);
      this.tone(175, 68, 0.14, 'square', 0.18);
    }

    chatPop() {
      this.tone(580, 860, 0.07, 'sine', 0.11);
    }

    explosion() {
      this.noise(0.55, 0.42, 650);
      this.tone(110, 28, 0.48, 'sawtooth', 0.28);
    }

    victory() {
      [523, 659, 784, 1046, 784, 1046].forEach((n, idx) => this.tone(n, n, 0.15, 'square', 0.14, idx * 0.11));
    }
  }

  window.SFX = new SoundEngine();
})();
