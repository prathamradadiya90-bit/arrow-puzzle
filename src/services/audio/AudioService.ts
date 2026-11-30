import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Universal Audio Synthesis & Sound Effects Service.
 * Implements procedural WebAudio / tone generation for instant, zero-latency feedback
 * without requiring external mp3 network dependencies. Works seamlessly on Web, Android, iOS.
 */
export class AudioService {
  private static audioCtx: any = null;

  private static getAudioContext(): any {
    if (typeof window !== 'undefined') {
      const AudioContextClass =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass && !this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
    }
    return this.audioCtx;
  }

  /**
   * Synthesizes a clean melodic frequency tone with an envelope.
   */
  private static playTone(
    freq: number,
    type: 'sine' | 'triangle' | 'square' = 'sine',
    durationSeconds = 0.12,
    gainLevel = 0.15
  ): void {
    if (!useSettingsStore.getState().soundEnabled) return;

    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSeconds);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationSeconds);
    } catch {
      // Audio not supported or backgrounded
    }
  }

  /**
   * Tap sound
   */
  public static playTap(): void {
    this.playTone(440, 'sine', 0.06, 0.1);
  }

  /**
   * Arrow sliding & escaping: upward arpeggio
   */
  public static playEscape(combo: number = 0): void {
    const baseFreq = 523.25; // C5
    const semitones = Math.min(12, combo * 2);
    const freq = baseFreq * Math.pow(2, semitones / 12);
    this.playTone(freq, 'triangle', 0.16, 0.18);
  }

  /**
   * Blocked arrow: low thud
   */
  public static playBlocked(): void {
    this.playTone(180, 'sine', 0.14, 0.2);
  }

  /**
   * Undo sound
   */
  public static playUndo(): void {
    this.playTone(330, 'sine', 0.1, 0.12);
  }

  /**
   * Hint activation chime
   */
  public static playHint(): void {
    this.playTone(880, 'triangle', 0.25, 0.15);
  }

  /**
   * Puzzle completed fanfare: 3-note ascending chord
   */
  public static playVictory(): void {
    if (!useSettingsStore.getState().soundEnabled) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 'sine', 0.35, 0.2);
        }, idx * 120);
      });
    } catch {
      // Fallback
    }
  }

  /**
   * Coin reward sound
   */
  public static playCoin(): void {
    this.playTone(987.77, 'sine', 0.12, 0.18);
  }

  /**
   * Unlock item chime
   */
  public static playUnlock(): void {
    this.playTone(740, 'triangle', 0.3, 0.2);
  }
}
