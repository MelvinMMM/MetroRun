import { IncidentCategory, RunMode } from './types';

export interface CommunityIncident {
  id: string;
  authorId: string;
  authorName?: string;
  lineCode: string;
  stationName: string;
  direction?: string;
  category: IncidentCategory;
  categoryLabel: string;
  estimatedDelayMinutes: number;
  comment?: string;
  sourceMode: RunMode;
  gpsVerified?: boolean;
  createdAtMs: number;
  confirmations: number;
  confirmedBy: string[];
  resolved?: boolean;
  resolvedAtMs?: number;
  resolvedBy?: string;
}

export interface NewCommunityIncidentInput {
  authorId: string;
  authorName?: string;
  lineCode: string;
  stationName: string;
  direction?: string;
  category: IncidentCategory;
  categoryLabel: string;
  estimatedDelayMinutes: number;
  comment?: string;
  sourceMode: RunMode;
  gpsVerified?: boolean;
}

export interface CommunityTripSummary {
  id: string;
  authorId: string;
  mode: RunMode;
  linesUsed: string[];
  segmentsCount: number;
  stationsCount: number;
  durationMs: number;
  incidentsCount: number;
  createdAtMs: number;
}

export interface CommunityStats {
  totalTrips: number;
  speedrunTrips: number;
  normalTrips: number;
  activeIncidentsCount: number;
  topImpactedLines: { lineCode: string; count: number }[];
  avgNormalDurationMs: number;
  avgSpeedrunDurationMs: number;
}

export interface FavoriteRoute {
  id: string;
  label: string;
  lineCode: string;
  stationName: string;
  direction: string;
  mode: RunMode;
  createdAtMs: number;
}

export interface SpeedrunLeaderboardEntry {
  id: string;
  authorId: string;
  playerName: string;
  durationMs: number;
  linesCompletedCount: number;
  stationsCount: number;
  incidentsCount: number;
  isGrandChelem: boolean;
  startStation?: string;
  endStation?: string;
  createdAtMs: number;
}
