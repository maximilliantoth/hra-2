// Jednoduché zvukové efekty cez Web Audio API (bez externých mp3 súborov).
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration, type = 'sine', volume = 0.08, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  step(sneaking) {
    if (sneaking) {
      this.tone(110, 0.05, 'triangle', 0.015, 75);
    } else {
      this.tone(150, 0.07, 'triangle', 0.05, 60);
    }
  }

  gift() {
    this.tone(523.25, 0.09, 'sine', 0.09);
    setTimeout(() => this.tone(659.25, 0.1, 'sine', 0.09), 70);
    setTimeout(() => this.tone(783.99, 0.18, 'triangle', 0.09), 140);
  }

  allGifts() {
    this.tone(523.25, 0.12, 'triangle', 0.09);
    setTimeout(() => this.tone(659.25, 0.12, 'triangle', 0.09), 100);
    setTimeout(() => this.tone(783.99, 0.12, 'triangle', 0.09), 200);
    setTimeout(() => this.tone(1046.5, 0.25, 'triangle', 0.1), 300);
  }

  alert() {
    this.tone(440, 0.12, 'sawtooth', 0.05, 620);
  }

  caught() {
    this.tone(240, 0.18, 'sawtooth', 0.09, 140);
    setTimeout(() => this.tone(160, 0.35, 'sawtooth', 0.1, 70), 150);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.22, 'triangle', 0.1), i * 110);
    });
  }

  hide() {
    this.tone(280, 0.08, 'triangle', 0.05, 160);
  }

  unhide() {
    this.tone(180, 0.08, 'triangle', 0.05, 320);
  }

  door() {
    this.tone(140, 0.12, 'triangle', 0.04, 210);
  }

  roar() {
    this.tone(110, 0.55, 'sawtooth', 0.11, 52);
    setTimeout(() => this.tone(85, 0.65, 'square', 0.08, 42), 120);
  }

  chomp() {
    this.tone(190, 0.1, 'sawtooth', 0.12, 55);
    setTimeout(() => this.tone(120, 0.18, 'triangle', 0.11, 40), 70);
  }

  shoot() {
    this.tone(420, 0.08, 'sawtooth', 0.09, 110);
  }

  elfHit() {
    this.tone(680, 0.07, 'triangle', 0.08, 420);
  }

  toyHit() {
    this.tone(160, 0.14, 'square', 0.09, 75);
  }
}

export const sound = new SoundEngine();
