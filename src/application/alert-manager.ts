/**
 * Service Anti-Oubli & Suivi Stations :
 * Notifications locales / Service Worker PWA et retour haptique (vibreur)
 */
export class AlertManager {
  private static swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

  public static registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return Promise.resolve(null);
    }
    if (!this.swRegistrationPromise) {
      this.swRegistrationPromise = navigator.serviceWorker
        .register('/sw.js')
        .catch(err => {
          console.warn('Service Worker non enregistré:', err);
          return null;
        });
    }
    return this.swRegistrationPromise;
  }

  public static async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }
    void this.registerServiceWorker();
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
    return false;
  }

  public static getPermissionState(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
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

  private static async showSystemNotification(
    title: string,
    body: string,
    tag: string,
    url: string = '/'
  ): Promise<void> {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    try {
      const reg = await this.registerServiceWorker();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/favicon.ico',
          tag,
          data: { url },
        });
        return;
      }
      new Notification(title, { body, icon: '/favicon.ico', tag });
    } catch (e) {
      console.warn('Erreur envoi notification locale:', e);
    }
  }

  public static sendStationReminderNotification(stationName: string, minutesElapsed: number): void {
    this.triggerVibration();
    void this.showSystemNotification(
      '🚇 Arrivée Station — MetroRun',
      `Tu devrais être arrivé à ${stationName} (${minutesElapsed} min écoulées) ! Pense à valider ta descente.`,
      'metrorun-station-alert',
      '/speedrun'
    );
  }

  public static sendStationPassedNotification(
    stationName: string,
    lineName: string,
    targetUrl: string = '/trajet'
  ): void {
    this.triggerVibration([80, 60, 80]);
    void this.showSystemNotification(
      `📍 Gare atteinte : ${stationName}`,
      `${lineName} • Tu passes à hauteur de ${stationName}.`,
      'metrorun-live-station',
      targetUrl
    );
  }
}
