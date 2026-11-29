'use client';

import { useState, useEffect } from 'react';
import { SpeedrunLeaderboardEntry } from '@/domain/community-types';
import { communityService } from '@/services/community-service';

/** Subscribes to live Speedrun-only leaderboard entries. */
export function useLeaderboard() {
  const [entries, setEntries] = useState<SpeedrunLeaderboardEntry[]>([]);
  const [isCloudConnected] = useState<boolean>(() => communityService.isCloudActive());

  useEffect(() => {
    return communityService.subscribeLeaderboard(setEntries);
  }, []);

  return { entries, isCloudConnected };
}
