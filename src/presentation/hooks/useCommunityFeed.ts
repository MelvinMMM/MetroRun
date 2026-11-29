'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  CommunityIncident,
  CommunityStats,
  NewCommunityIncidentInput,
} from '@/domain/community-types';
import { communityService } from '@/services/community-service';

const INITIAL_STATS: CommunityStats = {
  totalTrips: 0,
  speedrunTrips: 0,
  normalTrips: 0,
  activeIncidentsCount: 0,
  topImpactedLines: [],
  avgNormalDurationMs: 0,
  avgSpeedrunDurationMs: 0,
};

/**
 * React hook subscribing to live community incidents and aggregated trip stats.
 * Read access is public; write actions require an authenticated user ID.
 */
export function useCommunityFeed() {
  const [incidents, setIncidents] = useState<CommunityIncident[]>([]);
  const [stats, setStats] = useState<CommunityStats>(INITIAL_STATS);
  const [isCloudConnected] = useState<boolean>(() => communityService.isCloudActive());

  useEffect(() => {
    const unsubIncidents = communityService.subscribeIncidents(setIncidents);
    const unsubStats = communityService.subscribeStats(setStats);
    return () => {
      unsubIncidents();
      unsubStats();
    };
  }, []);

  const reportIncident = useCallback((input: NewCommunityIncidentInput) => {
    return communityService.reportIncident(input);
  }, []);

  const confirmIncident = useCallback((incidentId: string, userId: string) => {
    return communityService.confirmIncident(incidentId, userId);
  }, []);

  const resolveIncident = useCallback((incidentId: string, userId: string) => {
    return communityService.resolveIncident(incidentId, userId);
  }, []);

  const deleteIncident = useCallback((incidentId: string, userId: string) => {
    return communityService.deleteIncident(incidentId, userId);
  }, []);

  return {
    incidents,
    stats,
    isCloudConnected,
    reportIncident,
    confirmIncident,
    resolveIncident,
    deleteIncident,
  };
}
