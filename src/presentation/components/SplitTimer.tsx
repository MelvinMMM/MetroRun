'use client';

import React, { useState, useEffect } from 'react';
import { ChronoEngine } from '@/application/chrono-engine';
import { Segment } from '@/domain/types';
import { Clock, TrendingDown, TrendingUp, AlertCircle, Gauge } from 'lucide-react';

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

  const progressPercent = theoMs > 0 ? Math.min(100, Math.round((segmentElapsedMs / theoMs) * 100)) : 0;

  return (
    <div className="w-full bg-[#0a0c14] border border-violet-800/40 rounded-2xl p-4 shadow-[0_10px_30px_rgba(0,0,0,0.7)] relative overflow-hidden flex flex-col gap-3">
      {/* Halo de lumière violet & orange en arrière-plan */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-violet-600/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-orange-600/15 rounded-full blur-2xl pointer-events-none" />

      {/* Cadran Supérieur : Chrono Global HUD */}
      <div className="flex items-center justify-between border-b border-violet-900/40 pb-2.5 relative z-10">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Gauge className="w-4 h-4 text-orange-400" />
          <span className="text-[11px] font-mono uppercase tracking-widest font-bold">
            HUD • Chrono Global
          </span>
        </div>
        <div className="font-mono text-2xl font-black tracking-wider text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
          {totalFormatted}
        </div>
      </div>

      {/* Cadran Inférieur : Temps Segment & Delta Speedrun */}
      <div className="flex items-end justify-between pt-1 relative z-10">
        <div>
          <span className="text-[10px] font-mono tracking-wider uppercase font-bold text-violet-300/80 block mb-0.5">
            {currentSegment?.mode === 'transfer' ? '⏱️ Correspondance' : '⚡ Temps en Rame'}
          </span>
          <span className="text-3xl font-black font-mono tracking-tight text-white drop-shadow-[0_0_12px_rgba(255,153,0,0.3)]">
            {segmentFormatted}
          </span>
        </div>

        {/* Delta Néon Live vs Temps Théorique */}
        {theoMs > 0 && (
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-0.5">
              Écart Théorique
            </span>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-mono text-xs font-black border transition-all ${
                deltaInfo.isPositive
                  ? 'bg-rose-500/15 text-[#ff2e56] border-rose-500/40 shadow-[0_0_12px_rgba(255,46,86,0.3)]'
                  : deltaInfo.isNeutral
                  ? 'bg-slate-800 text-slate-300 border-slate-700'
                  : 'bg-emerald-500/15 text-[#00ff87] border-emerald-500/40 shadow-[0_0_12px_rgba(0,255,135,0.3)]'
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

      {/* Barre de Progression Style Rail Energétique */}
      <div className="space-y-1 mt-1 relative z-10">
        <div className="w-full bg-slate-900/90 h-2 rounded-full overflow-hidden p-0.5 border border-violet-900/30">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isOverdue
                ? 'bg-gradient-to-r from-orange-500 to-rose-500 animate-pulse'
                : 'bg-gradient-to-r from-violet-600 via-purple-500 to-orange-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {isOverdue && (
          <p className="text-[11px] text-orange-400 font-bold font-mono flex items-center gap-1 pt-0.5 animate-pulse">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Temps théorique dépassé. Es-tu déjà descendu ?
          </p>
        )}
      </div>
    </div>
  );
};
