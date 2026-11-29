'use client';

import { useState, useEffect, useCallback } from 'react';
import { Run, RunMode, Segment, Incident, IncidentCategory } from '@/domain/types';
import { SegmentReward } from '@/domain/gamification';
import { SegmentFactory } from '@/domain/segment-factory';
import { isSameStationName } from '@/domain/text-utils';
import { runRepository } from '@/infrastructure/storage/local-storage-run-repository';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { authService } from '@/services/auth-service';
import { communityService } from '@/services/community-service';
import { userCloudService } from '@/services/user-cloud-service';
import { AlertManager } from '@/application/alert-manager';
import { GamificationEngine } from '@/application/gamification-engine';
import { SoundEngine } from '@/application/sound-engine';

export function useSpeedrun(onReward?: (reward: SegmentReward) => void) {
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

  const startNewRun = useCallback((
    firstLineCode: string,
    firstStationName: string,
    direction?: string,
    mode: RunMode = 'speedrun'
  ) => {
    const line = transitRepository.getLineByCode(firstLineCode);
    if (!line) return;

    const now = Date.now();
    const firstSegment = SegmentFactory.createTrainSegment(line, firstStationName, 1, now, direction);

    const newRun: Run = {
      id: `run_${now}`,
      title: mode === 'normal' ? 'Trajet Quotidien IDF' : 'Grand Chelem Métro & RER',
      mode,
      createdAt: now,
      status: 'running',
      startTime: now,
      currentSegmentIndex: 1,
      segments: [firstSegment],
      incidents: [],
      targetLinesCount: mode === 'normal' ? 1 : 19,
      completedLinesCount: 0,
      xpEarned: 0,
      currentStreak: 0,
      maxStreak: 0,
    };

    if (mode === 'speedrun') {
      SoundEngine.playDepart();
      AlertManager.triggerVibration([120]);
    } else {
      SoundEngine.playTap();
    }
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
      const fromIdx = line.stations.findIndex(s => isSameStationName(s.name, currentSeg.fromStation));
      const toIdx = line.stations.findIndex(s => isSameStationName(s.name, arrivalStationName));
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

    const isNormalMode = currentRun.mode === 'normal';
    const prevStreak = currentRun.currentStreak || 0;
    const { reward } = GamificationEngine.awardSegmentCompletion(updatedSegment, prevStreak);

    if (isNormalMode) {
      SoundEngine.playTap();
    } else {
      if (reward.newStreak >= 2 && reward.newStreak > prevStreak) {
        SoundEngine.playComboUp();
      } else {
        SoundEngine.playSuccess(reward.isSpeedBonus);
      }
      if (onReward) {
        onReward(reward);
      }
    }

    const updatedSegments = [...currentRun.segments.slice(0, -1), updatedSegment];
    const nextTransfer = SegmentFactory.createTransferSegment(arrivalStationName, updatedSegments.length + 1, now);

    const updatedRun: Run = {
      ...currentRun,
      completedLinesCount: currentRun.completedLinesCount + 1,
      segments: [...updatedSegments, nextTransfer],
      currentSegmentIndex: updatedSegments.length + 1,
      xpEarned: isNormalMode ? 0 : (currentRun.xpEarned || 0) + reward.xpEarned,
      currentStreak: isNormalMode ? 0 : reward.newStreak,
      maxStreak: isNormalMode ? 0 : Math.max(currentRun.maxStreak || 0, reward.newStreak),
    };

    if (!isNormalMode) {
      AlertManager.triggerVibration([150, 100, 150]);
    }
    updateRun(updatedRun);
  }, [currentRun, updateRun, onReward]);

  const boardNextLine = useCallback((nextLineCode: string, departureStationName: string, direction?: string) => {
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
    const newTrainSeg = SegmentFactory.createTrainSegment(line, departureStationName, nextIndex, now, direction);

    const updatedRun: Run = {
      ...currentRun,
      segments: [...updatedSegments, newTrainSeg],
      currentSegmentIndex: nextIndex,
    };

    if (currentRun.mode === 'normal') {
      SoundEngine.playTap();
    } else {
      SoundEngine.playDepart();
      AlertManager.triggerVibration([200]);
    }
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

    SoundEngine.playTap();
    updateRun({
      ...currentRun,
      segments: [...currentRun.segments.slice(0, -1), correctedSegment],
    });
  }, [currentRun, updateRun]);

  const logIncident = useCallback((category: IncidentCategory, categoryLabel: string, delayMin: number, comment?: string) => {
    if (!currentRun) return;
    const currentSeg = currentRun.segments[currentRun.segments.length - 1];
    if (!currentSeg) return;

    const lastTrainSeg = [...currentRun.segments].reverse().find(s => s.mode !== 'transfer');
    const resolvedLineCode =
      currentSeg.lineCode !== 'TRANS' ? currentSeg.lineCode : lastTrainSeg?.lineCode || '1';

    const incident: Incident = {
      id: `inc_${Date.now()}`,
      timestamp: Date.now(),
      stationName: currentSeg.fromStation,
      lineCode: resolvedLineCode,
      category,
      categoryLabel,
      estimatedDelaySeconds: delayMin * 60,
      comment,
    };

    const activeMode: RunMode = currentRun.mode === 'normal' ? 'normal' : 'speedrun';
    const currentUser = authService.getSnapshot().user;
    if (currentUser) {
      void communityService.reportIncident({
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        lineCode: resolvedLineCode,
        stationName: currentSeg.fromStation,
        direction: currentSeg.direction,
        category,
        categoryLabel,
        estimatedDelayMinutes: delayMin,
        comment,
        sourceMode: activeMode,
      });
    }

    SoundEngine.playAlert();
    AlertManager.triggerVibration([300, 100, 300]);
    updateRun({
      ...currentRun,
      currentStreak: 0,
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

    if (finishedRun.mode !== 'normal') {
      GamificationEngine.markRunFinished();
      SoundEngine.playComboUp();
    } else {
      SoundEngine.playTap();
    }
    runRepository.saveCompletedRun(finishedRun);
    const currentUser = authService.getSnapshot().user;
    if (currentUser) {
      void communityService.publishCompletedTrip(finishedRun, currentUser.uid);
      void userCloudService.savePersonalRun(currentUser.uid, finishedRun);
      if (finishedRun.mode !== 'normal') {
        void communityService.publishSpeedrunScore(finishedRun, currentUser.uid, currentUser.displayName);
      }
    }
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
