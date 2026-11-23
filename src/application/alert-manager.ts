/**
 * Service Anti-Oubli : Notifications locales et retour haptique (vibreur)
 * Fonctionne 100% hors-ligne dans le navigateur mobile / PWA
 */
export class AlertManager {
  private static hasRequestedPermission: boolean = false;

  public static async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      this.hasRequestedPermission = true;
      return res === 'granted';
    }
    return false;
  }

  public static triggerVibration(pattern: number[] = [200, 100, 250, 100, 300]): void {
    if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        console.warn('Vibration API non supportée ou bloquée:', e);
      }
    }
  }

  public static sendStationReminderNotification(stationName: string, minutesElapsed: number): void {
    this.triggerVibration();

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('🚇 Arrivée Station — MetroRun', {
          body: `Tu devrais être arrivé à ${stationName} (${minutesElapsed} min écoulées) ! Pense à valider ta descente.`,
          icon: '/favicon.ico',
          tag: 'metrorun-station-alert',
        });
      } catch (e) {
        console.warn('Erreur envoi notification locale:', e);
      }
    }
  }
}
