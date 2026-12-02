// Synthesised sound: every effect is built with WebAudio oscillators, so
// the game ships no audio files and never waits on a network fetch. All
// calls are safe before the first user gesture and when audio is blocked:
// the context is created lazily and every failure is swallowed.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  /** Create the context on a user gesture; safe to call any time. */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.22;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx || !this.master) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      g.gain.setValueAtTime(vol || 0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // A blocked or torn-down context must never break the game.
    }
  }

  pickup(combo) {
    const base = 520 + Math.min(combo, 8) * 45;
    this.tone(base, 0.12, 'sine', 0.55);
    this.tone(base * 1.5, 0.16, 'sine', 0.35);
  }

  nearMiss() {
    this.tone(880, 0.07, 'triangle', 0.3, 1400);
  }

  dash() {
    this.tone(300, 0.18, 'sawtooth', 0.22, 900);
  }

  shatter() {
    this.tone(180, 0.14, 'square', 0.3, 60);
    this.tone(1200, 0.09, 'triangle', 0.2, 300);
  }

  hit() {
    this.tone(220, 0.35, 'sawtooth', 0.5, 55);
    this.tone(90, 0.3, 'square', 0.35, 40);
  }

  waveClear() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'sine', 0.4), i * 90);
    });
  }

  nova() {
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.18, 'triangle', 0.35), i * 55);
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.4, 'sine', 0.4), i * 170);
    });
  }

  start() {
    this.tone(262, 0.12, 'sine', 0.4);
    setTimeout(() => this.tone(523, 0.14, 'sine', 0.4), 110);
    setTimeout(() => this.tone(784, 0.2, 'sine', 0.4), 220);
  }
}
