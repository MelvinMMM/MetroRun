'use client';

import React from 'react';
import Link from 'next/link';
import { Run, RunMode } from '@/domain/types';
import { ArrowRight, Flame, Lock, Train, Zap } from 'lucide-react';

interface ModeSwitcherHeaderProps {
  selectedMode: RunMode;
  isAuthenticated: boolean;
  activeRun?: Run | null;
  onSelectMode: (mode: RunMode) => void;
}

/** Header with Normal vs Speedrun mode toggle and active session resume banner. */
export const ModeSwitcherHeader: React.FC<ModeSwitcherHeaderProps> = ({
  selectedMode,
  isAuthenticated,
  activeRun,
  onSelectMode,
}) => {
  const isSpeedrun = selectedMode === 'speedrun';
  const activeRoute = activeRun?.mode === 'normal' ? '/trajet' : '/speedrun';

  return (
    <div className="space-y-3">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 text-[10px] font-mono font-bold uppercase mb-1">
          <Flame className="w-3 h-3" />
          {isSpeedrun ? 'GRAND CHELEM IDF' : 'TRAJET & INFO TRAFIC'}
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight font-sans">
          {isSpeedrun ? 'Nouveau Speedrun' : 'Nouveau Trajet'}
        </h2>
        <p className="text-xs text-slate-400">
          {isSpeedrun
            ? 'Chronomètre toutes les lignes Métro & RER contre le Fantôme.'
            : 'Suis tes arrêts, tes correspondances et partage les incidents en direct.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0e111c] border border-white/10">
        <button
          type="button"
          onClick={() => onSelectMode('normal')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            !isSpeedrun
              ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {isAuthenticated ? <Train className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
          <span>Mode Normal</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectMode('speedrun')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            isSpeedrun
              ? 'bg-gradient-to-r from-violet-600 to-orange-500 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Mode Speedrun</span>
        </button>
      </div>

      {activeRun && activeRun.status === 'running' && (
        <Link
          href={activeRoute}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-500/20 to-violet-600/20 border border-orange-500/50 flex items-center justify-between gap-3 hover:border-orange-400 transition-all"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase text-orange-300 block">
              {activeRun.mode === 'normal' ? 'Trajet en cours' : 'Speedrun en cours'}
            </span>
            <span className="text-xs font-bold text-white truncate block">
              Reprendre sur la page dédiée ({activeRun.segments[activeRun.segments.length - 1]?.fromStation})
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-orange-400 shrink-0" />
        </Link>
      )}
    </div>
  );
};
