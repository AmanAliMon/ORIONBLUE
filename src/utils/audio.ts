/**
 * Tactical Web Audio Synthesizer for JARVIS HUD sound feedback
 * Pure synthesized Web Audio API (zero external assets needed)
 */

class JarvisAudioFeedback {
  private ctx: AudioContext | null = null;
  public enabled: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playBeep(freq = 880, duration = 0.05, type: OscillatorType = 'sine', volume = 0.03): void {
    if (!this.enabled) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio autoplay policy or unavailable
    }
  }

  public playClick(): void {
    this.playBeep(1200, 0.03, 'sine', 0.02);
  }

  public playNavigate(): void {
    if (!this.enabled) return;
    this.playBeep(980, 0.04, 'triangle', 0.025);
    setTimeout(() => this.playBeep(1470, 0.05, 'sine', 0.02), 40);
  }

  public playWarning(): void {
    if (!this.enabled) return;
    this.playBeep(440, 0.12, 'sawtooth', 0.04);
    setTimeout(() => this.playBeep(330, 0.18, 'sawtooth', 0.04), 130);
  }

  public playSuccess(): void {
    if (!this.enabled) return;
    this.playBeep(659, 0.06, 'sine', 0.025);
    setTimeout(() => this.playBeep(880, 0.08, 'sine', 0.03), 60);
  }
}

export const jarvisAudio = new JarvisAudioFeedback();
