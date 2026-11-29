'use client';

import React from 'react';
import { RunAnalytics } from '@/domain/types';
import { ChronoEngine } from '@/application/chrono-engine';
import { Clock, CheckCircle, Zap, Shuffle } from 'lucide-react';

interface RunMetricsGridProps {
  stats: RunAnalytics;
}

/** 2x2 summary telemetry grid for completed Speedruns and Normal trips. */
export const RunMetricsGrid: React.FC<RunMetricsGridProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-orange-400" /> Durée Totale
        </span>
        <span className="text-xl font-black font-mono text-white block mt-1 tracking-tight">
          {ChronoEngine.formatDuration(stats.totalDurationMs, true)}
        </span>
      </div>

      <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Ponctualité
        </span>
        <span className="text-xl font-black font-mono text-emerald-400 block mt-1 tracking-tight">
          {stats.punctualityRatePercent}%
        </span>
      </div>

      <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-violet-400" /> Lignes Prises
        </span>
        <span className="text-xl font-black font-mono text-violet-300 block mt-1 tracking-tight">
          {stats.linesCompletedCount} lignes
        </span>
      </div>

      <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
        <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
          <Shuffle className="w-3.5 h-3.5 text-amber-400" /> Correspondances
        </span>
        <span className="text-xl font-black font-mono text-amber-300 block mt-1 tracking-tight">
          {ChronoEngine.formatDuration(stats.totalTransferDurationMs, false)}
        </span>
      </div>
    </div>
  );
};
