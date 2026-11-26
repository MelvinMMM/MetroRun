import { PLAYER_RANKS, PlayerProfile, RankDefinition, SegmentReward } from '@/domain/gamification';
import { Segment } from '@/domain/types';
import { profileRepository } from '@/infrastructure/storage/local-storage-profile-repository';

export class GamificationEngine {
  public static getRankForXp(xp: number): { current: RankDefinition; next: RankDefinition | null; progressPercent: number } {
    let current = PLAYER_RANKS[0];
    let next: RankDefinition | null = null;

    for (let i = 0; i < PLAYER_RANKS.length; i++) {
      if (xp >= PLAYER_RANKS[i].minXp) {
        current = PLAYER_RANKS[i];
        next = PLAYER_RANKS[i + 1] || null;
      }
    }

    let progressPercent = 100;
    if (next) {
      const span = next.minXp - current.minXp;
      const gained = xp - current.minXp;
      progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
    }

    return { current, next, progressPercent };
  }

  public static getComboMultiplier(streak: number): number {
    if (streak <= 1) return 1.0;
    if (streak === 2) return 1.2;
    if (streak === 3) return 1.5;
    if (streak === 4) return 2.0;
    if (streak === 5) return 2.5;
    return 3.0;
  }

  public static awardSegmentCompletion(segment: Segment, currentStreak: number): { reward: SegmentReward; updatedProfile: PlayerProfile } {
    const profile = profileRepository.getProfile();
    const prevRank = this.getRankForXp(profile.totalXp).current;

    const deltaMs = segment.deltaMs ?? 0;
    const hasIncident = !!segment.incident;
    // Le combo continue tant qu'il n'y a pas d'incident ni de retard > 90s
    const keepsCombo = !hasIncident && deltaMs <= 90000;
    const isSpeedBonus = !hasIncident && deltaMs <= 0;

    const newStreak = keepsCombo ? currentStreak + 1 : 0;
    const comboMultiplier = this.getComboMultiplier(newStreak);

    // Calcul de l'XP : base 40 + 10 par station + bonus vitesse 35 + bonus première conquête 50
    const isNewConquest = !profile.conqueredLineCodes.includes(segment.lineCode.toUpperCase());
    const baseXp = 40 + (segment.stationsCount * 10);
    const speedXp = isSpeedBonus ? 35 : 0;
    const conquestXp = isNewConquest ? 50 : 0;

    const xpEarned = Math.round((baseXp + speedXp + conquestXp) * comboMultiplier);

    const updatedConquered = isNewConquest
      ? [...profile.conqueredLineCodes, segment.lineCode.toUpperCase()]
      : profile.conqueredLineCodes;

    const newTotalXp = profile.totalXp + xpEarned;
    const newRank = this.getRankForXp(newTotalXp).current;

    const updatedProfile: PlayerProfile = {
      ...profile,
      totalXp: newTotalXp,
      bestStreak: Math.max(profile.bestStreak, newStreak),
      conqueredLineCodes: updatedConquered,
    };

    profileRepository.saveProfile(updatedProfile);

    return {
      reward: {
        xpEarned,
        newStreak,
        comboMultiplier,
        isSpeedBonus,
        leveledUp: newRank.level > prevRank.level,
        newRankTitle: newRank.title,
      },
      updatedProfile,
    };
  }

  public static markRunFinished(): PlayerProfile {
    const profile = profileRepository.getProfile();
    const updated: PlayerProfile = {
      ...profile,
      runsCompleted: profile.runsCompleted + 1,
    };
    profileRepository.saveProfile(updated);
    return updated;
  }
}
