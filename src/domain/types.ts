/**
 * Domaine Métro / RER & Speedrun Challenge
 * Entités pures et immuables sans dépendance externe
 */

export type TransportMode = 'metro' | 'rer' | 'transfer' | 'bus_surface';

export type RunMode = 'speedrun' | 'normal';

export type RunStatus = 'idle' | 'running' | 'paused' | 'completed';

export type IncidentCategory = 
  | 'traffic_regulation'   // Régulation de trafic / arrêt en tunnel
  | 'suspicious_package'   // Colis suspect
  | 'passenger_illness'    // Malaise voyageur
  | 'train_fault'          // Panne matérielle / portes bloquées
  | 'missed_connection'    // Correspondance ratée de peu
  | 'crowding'             // Affluence / rame pleine impossible de monter
  | 'other';               // Autre aléa

export interface Incident {
  id: string;
  timestamp: number;
  stationName: string;
  lineCode: string;
  category: IncidentCategory;
  categoryLabel: string;
  estimatedDelaySeconds: number;
  comment?: string;
}

export interface Station {
  id: string;
  name: string;
  line: string;
  lat: number;
  lon: number;
  transfers: string[];
}

export interface TransitLine {
  id: string;
  code: string;
  name: string;
  mode: TransportMode;
  color: string;
  textColor: string;
  avgInterstationSec: number;
  stations: Station[];
}

export interface Segment {
  id: string;
  index: number;
  mode: TransportMode;
  lineCode: string;
  lineName: string;
  lineColor: string;
  lineTextColor: string;
  fromStation: string;
  toStation: string;
  direction?: string;
  stationsCount: number;
  
  // Timestamps absolus (epoch ms)
  startTime: number;
  endTime?: number;
  
  // Durées en ms
  realDurationMs?: number;
  theoreticalDurationMs: number;
  deltaMs?: number; // >0 si en retard, <0 si en avance
  
  incident?: Incident;
  retroAdjusted?: boolean;
}

export interface Run {
  id: string;
  title: string;
  mode?: RunMode;
  createdAt: number;
  status: RunStatus;
  
  startTime?: number;
  endTime?: number;
  totalDurationMs?: number;
  
  currentSegmentIndex: number;
  segments: Segment[];
  incidents: Incident[];
  
  targetLinesCount: number;
  completedLinesCount: number;
  xpEarned?: number;
  currentStreak?: number;
  maxStreak?: number;
}

export interface RunAnalytics {
  totalDurationMs: number;
  pureTransitDurationMs: number;
  totalTransferDurationMs: number;
  totalDelayMs: number;
  totalStationsTraversed: number;
  punctualityRatePercent: number;
  linesCompletedCount: number;
  fastestSegment?: Segment;
  slowestSegment?: Segment;
  incidentBreakdown: Record<string, number>;
}
