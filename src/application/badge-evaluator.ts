import { Run } from '@/domain/types';
import { Badge, ALL_BADGES } from '@/domain/badges';
import { StatsCalculator } from './stats-calculator';

export class BadgeEvaluatorService {
  public static evaluate(run: Run): Badge[] {
    const unlocked: Badge[] = [];
    const stats = StatsCalculator.calculate(run);
    const completedSegments = run.segments.filter(s => !!s.endTime);

    // 1. Premier coup de rame
    if (completedSegments.length >= 1) {
      unlocked.push(this.getBadge('first_split', run.startTime));
    }

    // 2. Sprinter de Châtelet (transfer < 3 min)
    const hasFastTransfer = completedSegments.some(
      s => s.mode === 'transfer' && (s.realDurationMs || 0) <= 180000
    );
    if (hasFastTransfer) {
      unlocked.push(this.getBadge('chatelet_sprinter', run.startTime));
    }

    // 3. Horloge Suisse (Ponctualité >= 90%)
    if (completedSegments.length >= 3 && stats.punctualityRatePercent >= 90) {
      unlocked.push(this.getBadge('punctual_master', run.startTime));
    }

    // 4. Survivant du RER
    const rerSegments = completedSegments.filter(s => s.mode === 'rer');
    if (rerSegments.length >= 1 && rerSegments.every(s => !s.incident)) {
      unlocked.push(this.getBadge('rer_survivor', run.startTime));
    }

    // 5. Pilote automatique (L1 + L14)
    const linesTaken = new Set(completedSegments.map(s => s.lineCode.toUpperCase()));
    if (linesTaken.has('1') && linesTaken.has('14')) {
      unlocked.push(this.getBadge('automatic_duo', run.startTime));
    }

    // 6. Plan B
    if (completedSegments.some(s => s.mode === 'bus_surface' || (s.incident && s.incident.categoryLabel.includes('Plan B')))) {
      unlocked.push(this.getBadge('plan_b_tactician', run.startTime));
    }

    // 7. Grand Chelem 5
    if (linesTaken.size >= 5) {
      unlocked.push(this.getBadge('grand_chelem_5', run.startTime));
    }

    // 8. Grand Chelem 14
    const metroCodes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];
    const hasAll14 = metroCodes.every(c => linesTaken.has(c));
    if (hasAll14) {
      unlocked.push(this.getBadge('grand_chelem_14', run.startTime));
    }

    return unlocked;
  }

  private static getBadge(id: string, timestamp: number = Date.now()): Badge {
    const found = ALL_BADGES.find(b => b.id === id);
    return {
      ...(found || { id, title: id, description: '', icon: '🏅', category: 'special' }),
      unlockedAt: timestamp,
    };
  }
}
