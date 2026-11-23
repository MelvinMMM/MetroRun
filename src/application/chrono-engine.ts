/**
 * Service de calcul du chronomètre basé sur les timestamps absolus
 * Immunisé contre la mise en veille du téléphone ou le blocage de setInterval
 */
export class ChronoEngine {
  public static getElapsedMs(startTime?: number, endTime?: number): number {
    if (!startTime) return 0;
    const end = endTime || Date.now();
    return Math.max(0, end - startTime);
  }

  public static formatDuration(ms: number, includeHours: boolean = false): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (includeHours || hours > 0) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  }

  public static formatDelta(deltaMs: number): { text: string; isPositive: boolean; isNeutral: boolean } {
    if (Math.abs(deltaMs) < 5000) {
      return { text: '±0s (Ponctuel)', isPositive: false, isNeutral: true };
    }

    const sign = deltaMs > 0 ? '+' : '-';
    const absMs = Math.abs(deltaMs);
    const formatted = this.formatDuration(absMs, false);

    return {
      text: `${sign}${formatted}`,
      isPositive: deltaMs > 0, // En retard
      isNeutral: false
    };
  }
}
