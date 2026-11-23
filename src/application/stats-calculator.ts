import { Run, RunAnalytics, Segment } from '@/domain/types';

export class StatsCalculator {
  public static calculate(run: Run): RunAnalytics {
    let totalDurationMs = run.totalDurationMs || 0;
    if (totalDurationMs === 0 && run.startTime) {
      const end = run.endTime || Date.now();
      totalDurationMs = Math.max(0, end - run.startTime);
    }

    let pureTransitDurationMs = 0;
    let totalTransferDurationMs = 0;
    let totalDelayMs = 0;
    let totalStationsTraversed = 0;
    let punctualSegmentsCount = 0;
    const completedSegments = run.segments.filter(s => !!s.endTime);

    let fastestSegment: Segment | undefined;
    let slowestSegment: Segment | undefined;
    let minDelta = Infinity;
    let maxDelta = -Infinity;

    const incidentBreakdown: Record<string, number> = {};

    for (const seg of completedSegments) {
      const realDur = seg.realDurationMs || 0;
      const delta = seg.deltaMs || 0;

      if (seg.mode === 'transfer' || seg.mode === 'bus_surface') {
        totalTransferDurationMs += realDur;
      } else {
        pureTransitDurationMs += realDur;
        totalStationsTraversed += seg.stationsCount;
      }

      if (delta > 0) {
        totalDelayMs += delta;
      }

      // Est considéré ponctuel si retard <= 60 secondes
      if (delta <= 60000) {
        punctualSegmentsCount++;
      }

      if (delta < minDelta) {
        minDelta = delta;
        fastestSegment = seg;
      }
      if (delta > maxDelta) {
        maxDelta = delta;
        slowestSegment = seg;
      }

      if (seg.incident) {
        const cat = seg.incident.categoryLabel;
        incidentBreakdown[cat] = (incidentBreakdown[cat] || 0) + 1;
      }
    }

    const punctualityRatePercent = completedSegments.length > 0
      ? Math.round((punctualSegmentsCount / completedSegments.length) * 100)
      : 100;

    return {
      totalDurationMs,
      pureTransitDurationMs,
      totalTransferDurationMs,
      totalDelayMs,
      totalStationsTraversed,
      punctualityRatePercent,
      linesCompletedCount: run.completedLinesCount,
      fastestSegment,
      slowestSegment,
      incidentBreakdown
    };
  }

  public static generateCsvExport(run: Run): string {
    const headers = [
      'Segment',
      'Mode',
      'Ligne',
      'Depart',
      'Arrivee',
      'Stations_Traversees',
      'Duree_Reelle_Sec',
      'Duree_Theorique_Sec',
      'Delta_Sec',
      'Incident',
      'Motif_Incident'
    ];

    const rows = run.segments.map(s => {
      const realSec = Math.round((s.realDurationMs || 0) / 1000);
      const theoSec = Math.round(s.theoreticalDurationMs / 1000);
      const deltaSec = Math.round((s.deltaMs || 0) / 1000);

      return [
        s.index,
        s.mode,
        `"${s.lineName}"`,
        `"${s.fromStation}"`,
        `"${s.toStation}"`,
        s.stationsCount,
        realSec,
        theoSec,
        deltaSec,
        s.incident ? 'OUI' : 'NON',
        s.incident ? `"${s.incident.categoryLabel}"` : '""'
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }

  public static generateJsonExport(run: Run): string {
    return JSON.stringify(run, null, 2);
  }
}
