import { PlayerProfile } from '@/domain/gamification';

const PROFILE_STORAGE_KEY = 'metrorun_player_profile_v1';

const DEFAULT_PROFILE: PlayerProfile = {
  totalXp: 0,
  runsCompleted: 0,
  bestStreak: 0,
  conqueredLineCodes: [],
  soundEnabled: true,
};

export interface IProfileRepository {
  getProfile(): PlayerProfile;
  saveProfile(profile: PlayerProfile): void;
}

export class LocalStorageProfileRepository implements IProfileRepository {
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  public getProfile(): PlayerProfile {
    if (!this.isBrowser()) return { ...DEFAULT_PROFILE };
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PROFILE };
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
        runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
        bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        conqueredLineCodes: Array.isArray(parsed.conqueredLineCodes) ? parsed.conqueredLineCodes : [],
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      };
    } catch {
      return { ...DEFAULT_PROFILE };
    }
  }

  public saveProfile(profile: PlayerProfile): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn('Erreur sauvegarde profil joueur:', e);
    }
  }
}

export const profileRepository = new LocalStorageProfileRepository();
