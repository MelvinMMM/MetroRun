'use client';

import React, { useState, useEffect } from 'react';
import { ChronoEngine } from '@/application/chrono-engine';
import { Segment } from '@/domain/types';
import { Clock, TrendingDown, TrendingUp, AlertCircle } from 'lucide-react';

interface SplitTimerProps {
  runStartTime?: number;
  currentSegment?: Segment;
  isOverdue?: boolean;
}

export const SplitTimer: React.FC<SplitTimerProps> = ({
  runStartTime,
  currentSegment,
  isOverdue,
}) => {
  const [, setTick] = useState(0);

  // Force re-render periodically for smooth chrono display
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const totalElapsedMs = ChronoEngine.getElapsedMs(runStartTime);
  const totalFormatted = ChronoEngine.formatDuration(totalElapsedMs, true);

  const segmentElapsedMs = currentSegment ? ChronoEngine.getElapsedMs(currentSegment.startTime) : 0;
  const segmentFormatted = ChronoEngine.formatDuration(segmentElapsedMs, false);

  const theoMs = currentSegment?.theoreticalDurationMs || 0;
  const deltaMs = segmentElapsedMs - theoMs;
  const deltaInfo = ChronoEngine.formatDelta(deltaMs);

  // Pourcentage de progression du segment actuel
  const progressPercent = theoMs > 0 ? Math.min(100, Math.round((segmentElapsedMs / theoMs) * 100)) : 0;

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
      {/* Total Run Time */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <span className="text-xs uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          Chrono Total
        </span>
        <span className="text-2xl font-black font-mono tracking-tight text-white">
          {totalFormatted}
        </span>
      </div>

      {/* Segment Time & Delta */}
      <div className="flex items-end justify-between pt-1">
        <div>
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
            {currentSegment?.mode === 'transfer' ? 'Temps Correspondance' : 'Temps en Rame'}
          </span>
          <span className="text-3xl font-black font-mono text-emerald-400 tracking-tight">
            {segmentFormatted}
          </span>
        </div>

        {/* Live Delta vs Theoretical */}
        {theoMs > 0 && (
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block mb-0.5">Delta vs Théorique</span>
            <div
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-bold border ${
                deltaInfo.isPositive
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : deltaInfo.isNeutral
                  ? 'bg-slate-800 text-slate-300 border-slate-700'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {deltaInfo.isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : deltaInfo.isNeutral ? (
                <Clock className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {deltaInfo.text}
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar & Overdue alert */}
      <div className="space-y-1 mt-1">
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isOverdue ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {isOverdue && (
          <p className="text-[11px] text-amber-400 font-medium flex items-center gap-1 pt-0.5">
            <AlertCircle className="w-3.5 h-3.5" />
            Temps théorique dépassé. Es-tu déjà descendu ?
          </p>
        )}
      </div>
    </div>
  );
};
