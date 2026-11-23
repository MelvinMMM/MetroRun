'use client';

import { useState, useEffect, useCallback } from 'react';
import { Run, Segment, Incident, IncidentCategory } from '@/domain/types';
import { SegmentFactory } from '@/domain/segment-factory';
import { runRepository } from '@/infrastructure/storage/local-storage-run-repository';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { AlertManager } from '@/application/alert-manager';

export function useSpeedrun() {
  const [currentRun, setCurrentRun] = useState<Run | null>(() => runRepository.getCurrentRun());
  const [isInitialized] = useState<boolean>(true);

  useEffect(() => {
    AlertManager.requestPermission();
  }, []);

  const updateRun = useCallback((newRun: Run | null) => {
    setCurrentRun(newRun);
    if (newRun) {
      runRepository.saveCurrentRun(newRun);
    } else {
      runRepository.clearCurrentRun();
    }
  }, []);

  const startNewRun = useCallback((firstLineCode: string, firstStationName: string) => {
    const line = transitRepository.getLineByCode(firstLineCode);
    if (!line) return;

    const now = Date.now();
    const firstSegment = SegmentFactory.createTrainSegment(line, firstStationName, 1, now);

    const newRun: Run = {
      id: `run_${now}`,
      title: 'Grand Chelem Métro & RER',
      createdAt: now,
      status: 'running',
      startTime: now,
      currentSegmentIndex: 1,
      segments: [firstSegment],
      incidents: [],
      targetLinesCount: 19,
      completedLinesCount: 0,
    };

    updateRun(newRun);
  }, [updateRun]);

  const validateStationArrival = useCallback((arrivalStationName: string) => {
    if (!currentRun || currentRun.status !== 'running') return;

    const now = Date.now();
    const currentSeg = currentRun.segments[currentRun.segments.length - 1];
    if (!currentSeg || currentSeg.endTime) return;

    const realDurationMs = Math.max(1000, now - currentSeg.startTime);
    const theoreticalMs = transitRepository.calculateTheoreticalTimeMs(
      currentSeg.lineCode,
      currentSeg.fromStation,
      arrivalStationName
    );

    const line = transitRepository.getLineByCode(currentSeg.lineCode);
    let stationsCount = 1;
    if (line) {
      const fromIdx = line.stations.findIndex(s => s.name.toLowerCase() === currentSeg.fromStation.toLowerCase());
      const toIdx = line.stations.findIndex(s => s.name.toLowerCase() === arrivalStationName.toLowerCase());
      if (fromIdx !== -1 && toIdx !== -1) {
        stationsCount = Math.max(1, Math.abs(toIdx - fromIdx));
      }
    }

    const updatedSegment: Segment = {
      ...currentSeg,
      toStation: arrivalStationName,
      endTime: now,
      realDurationMs,
      theoreticalDurationMs: theoreticalMs,
      deltaMs: realDurationMs - theoreticalMs,
      stationsCount,
    };

    const updatedSegments = [...currentRun.segments.slice(0, -1), updatedSegment];
    const nextTransfer = SegmentFactory.createTransferSegment(arrivalStationName, updatedSegments.length + 1, now);

    const updatedRun: Run = {
      ...currentRun,
      completedLinesCount: currentRun.completedLinesCount + 1,
      segments: [...updatedSegments, nextTransfer],
      currentSegmentIndex: updatedSegments.length + 1,
    };

    AlertManager.triggerVibration([150, 100, 150]);
    updateRun(updatedRun);
  }, [currentRun, updateRun]);

  const boardNextLine = useCallback((nextLineCode: string, departureStationName: string) => {
    if (!currentRun || currentRun.status !== 'running') return;

    const now = Date.now();
    const currentTransfer = currentRun.segments[currentRun.segments.length - 1];
    const line = transitRepository.getLineByCode(nextLineCode);
    if (!line) return;

    const updatedSegments = [...currentRun.segments];
    if (currentTransfer && !currentTransfer.endTime && currentTransfer.mode === 'transfer') {
      const realTransferDur = Math.max(1000, now - currentTransfer.startTime);
      updatedSegments[updatedSegments.length - 1] = {
        ...currentTransfer,
        endTime: now,
        realDurationMs: realTransferDur,
        deltaMs: realTransferDur - currentTransfer.theoreticalDurationMs,
      };
    }

    const nextIndex = updatedSegments.length + 1;
    const newTrainSeg = SegmentFactory.createTrainSegment(line, departureStationName, nextIndex, now);

    const updatedRun: Run = {
      ...currentRun,
      segments: [...updatedSegments, newTrainSeg],
      currentSegmentIndex: nextIndex,
    };

    AlertManager.triggerVibration([200]);
    updateRun(updatedRun);
  }, [currentRun, updateRun]);

  const retroAdjustCurrentSegment = useCallback((correctionType: 'theoretical' | 'custom_minutes', customMinutes?: number) => {
    if (!currentRun) return;
    const currentSeg = currentRun.segments[currentRun.segments.length - 1];
    if (!currentSeg) return;

    const targetDurationMs = (correctionType === 'custom_minutes' && customMinutes)
      ? customMinutes * 60 * 1000
      : currentSeg.theoreticalDurationMs;

    const correctedSegment: Segment = {
      ...currentSeg,
      realDurationMs: targetDurationMs,
      deltaMs: targetDurationMs - currentSeg.theoreticalDurationMs,
      retroAdjusted: true,
    };

    updateRun({
      ...currentRun,
      segments: [...currentRun.segments.slice(0, -1), correctedSegment],
    });
  }, [currentRun, updateRun]);

  const logIncident = useCallback((category: IncidentCategory, categoryLabel: string, delayMin: number, comment?: string) => {
    if (!currentRun) return;
    const currentSeg = currentRun.segments[currentRun.segments.length - 1];
    if (!currentSeg) return;

    const incident: Incident = {
      id: `inc_${Date.now()}`,
      timestamp: Date.now(),
      stationName: currentSeg.fromStation,
      lineCode: currentSeg.lineCode,
      category,
      categoryLabel,
      estimatedDelaySeconds: delayMin * 60,
      comment,
    };

    updateRun({
      ...currentRun,
      incidents: [...currentRun.incidents, incident],
      segments: [...currentRun.segments.slice(0, -1), { ...currentSeg, incident }],
    });
  }, [currentRun, updateRun]);

  const completeRun = useCallback(() => {
    if (!currentRun) return;
    const now = Date.now();
    const finalSegments = [...currentRun.segments];
    const lastSeg = finalSegments[finalSegments.length - 1];
    
    if (lastSeg && !lastSeg.endTime) {
      lastSeg.endTime = now;
      lastSeg.realDurationMs = Math.max(1000, now - lastSeg.startTime);
      lastSeg.deltaMs = lastSeg.realDurationMs - lastSeg.theoreticalDurationMs;
    }

    const totalDuration = currentRun.startTime ? now - currentRun.startTime : 0;
    const finishedRun: Run = {
      ...currentRun,
      status: 'completed',
      endTime: now,
      totalDurationMs: totalDuration,
      segments: finalSegments,
    };

    runRepository.saveCompletedRun(finishedRun);
    updateRun(null);
    return finishedRun;
  }, [currentRun, updateRun]);

  const cancelRun = useCallback(() => {
    updateRun(null);
  }, [updateRun]);

  return {
    isInitialized,
    currentRun,
    startNewRun,
    validateStationArrival,
    boardNextLine,
    retroAdjustCurrentSegment,
    logIncident,
    completeRun,
    cancelRun,
  };
}
