export interface RankDefinition {
  level: number;
  title: string;
  minXp: number;
  badgeIcon: string;
}

export interface PlayerProfile {
  totalXp: number;
  runsCompleted: number;
  bestStreak: number;
  conqueredLineCodes: string[];
  soundEnabled: boolean;
}

export interface SegmentReward {
  xpEarned: number;
  newStreak: number;
  comboMultiplier: number;
  isSpeedBonus: boolean;
  leveledUp: boolean;
  newRankTitle: string;
}

export const PLAYER_RANKS: RankDefinition[] = [
  { level: 1, title: 'Voyageur Curieux', minXp: 0, badgeIcon: '🎫' },
  { level: 2, title: 'Sprinteur de Quai', minXp: 250, badgeIcon: '👟' },
  { level: 3, title: 'Chasseur de Correspondances', minXp: 650, badgeIcon: '⚡' },
  { level: 4, title: 'Aiguilleur Fantôme', minXp: 1300, badgeIcon: '👻' },
  { level: 5, title: 'Maître du Souterrain', minXp: 2300, badgeIcon: '🚇' },
  { level: 6, title: 'Légende du Grand Chelem', minXp: 3800, badgeIcon: '👑' },
];
