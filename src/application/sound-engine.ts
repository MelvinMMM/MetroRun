import { profileRepository } from '@/infrastructure/storage/local-storage-profile-repository';

/**
 * Moteur audio synthétique 100% hors-ligne (Web Audio API)
 * Zéro dépendance externe ni téléchargement MP3 sous terre
 */
export class SoundEngine {
  private static ctx: AudioContext | null = null;

  private static getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!profileRepository.getProfile().soundEnabled) return null;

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

  private static playTone(freq: number, durationSec: number, type: OscillatorType = 'sine', delaySec: number = 0, gainVal: number = 0.08): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + durationSec + 0.02);
    } catch {
      // Ignorer si audio bloqué par le navigateur
    }
  }

  public static playTap(): void {
    this.playTone(680, 0.045, 'triangle', 0, 0.05);
  }

  public static playDepart(): void {
    // Bip montant dynamique style validation Navigo + arcade
    this.playTone(523.25, 0.09, 'sine', 0, 0.07);
    this.playTone(783.99, 0.14, 'triangle', 0.07, 0.08);
  }

  public static playSuccess(isSpeedBonus: boolean = false): void {
    this.playTone(587.33, 0.09, 'triangle', 0, 0.08);
    this.playTone(880.0, 0.12, 'triangle', 0.08, 0.08);
    if (isSpeedBonus) {
      this.playTone(1174.66, 0.18, 'sine', 0.16, 0.09);
    }
  }

  public static playComboUp(): void {
    this.playTone(659.25, 0.08, 'sine', 0, 0.07);
    this.playTone(987.77, 0.08, 'sine', 0.06, 0.07);
    this.playTone(1318.51, 0.16, 'triangle', 0.12, 0.09);
  }

  public static playAlert(): void {
    this.playTone(260, 0.12, 'sawtooth', 0, 0.05);
    this.playTone(210, 0.18, 'sawtooth', 0.13, 0.05);
  }
}
