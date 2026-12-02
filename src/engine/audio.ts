export class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public bgmPlaying = false;
  private bgmTimer: number | null = null;
  private noteIndex = 0;

  // Pentatonic scale (C4, D4, E4, G4, A4, C5, D5)
  private readonly pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public toggleMute(): boolean {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopBgm();
    }
    return this.enabled;
  }

  public toggleBgm(): boolean {
    if (this.bgmPlaying) {
      this.stopBgm();
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.bgmPlaying = true;
    this.bgmTimer = window.setInterval(() => {
      if (!this.enabled || !this.bgmPlaying) return;
      const freq = this.pentatonic[this.noteIndex % this.pentatonic.length];
      this.noteIndex += (Math.random() < 0.35 ? 2 : 1);
      this.tone(freq, 'sine', 0.55, 0.035);
    }, 680);
    return true;
  }

  public stopBgm(): void {
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public play(kind: 'slash' | 'hit' | 'skill' | 'loot' | 'levelup' | 'craft' | 'coin'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    switch (kind) {
      case 'slash':
        this.tone(360, 'triangle', 0.09, 0.08, 170);
        break;
      case 'hit':
        this.tone(150, 'sawtooth', 0.11, 0.09, 70);
        break;
      case 'skill':
        this.tone(420, 'sine', 0.22, 0.09, 760);
        break;
      case 'loot':
        this.tone(587, 'sine', 0.1, 0.07, 880);
        break;
      case 'coin':
        this.tone(980, 'triangle', 0.09, 0.07, 1320);
        break;
      case 'craft':
        this.tone(320, 'triangle', 0.24, 0.09, 640);
        break;
      case 'levelup':
        this.tone(392, 'sine', 0.16, 0.09);
        setTimeout(() => this.tone(523.25, 'sine', 0.18, 0.09), 110);
        setTimeout(() => this.tone(659.25, 'sine', 0.28, 0.1), 220);
        break;
    }
  }

  private tone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    endFreq?: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
}
