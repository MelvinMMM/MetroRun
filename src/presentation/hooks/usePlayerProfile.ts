'use client';

import { useState, useCallback } from 'react';
import { PlayerProfile, SegmentReward } from '@/domain/gamification';
import { profileRepository } from '@/infrastructure/storage/local-storage-profile-repository';

export function usePlayerProfile() {
  const [profile, setProfile] = useState<PlayerProfile>(() => profileRepository.getProfile());
  const [lastReward, setLastReward] = useState<SegmentReward | null>(null);

  const refreshProfile = useCallback(() => {
    setProfile(profileRepository.getProfile());
  }, []);

  const triggerRewardToast = useCallback((reward: SegmentReward) => {
    setLastReward(reward);
    setTimeout(() => {
      setLastReward(prev => (prev === reward ? null : prev));
    }, 3200);
  }, []);

  const toggleSound = useCallback(() => {
    const current = profileRepository.getProfile();
    const updated: PlayerProfile = {
      ...current,
      soundEnabled: !current.soundEnabled,
    };
    profileRepository.saveProfile(updated);
    setProfile(updated);
  }, []);

  return {
    profile,
    lastReward,
    refreshProfile,
    triggerRewardToast,
    toggleSound,
  };
}
