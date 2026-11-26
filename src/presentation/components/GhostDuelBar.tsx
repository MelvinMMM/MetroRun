'use client';

import React, { useState, useEffect } from 'react';
import { Segment } from '@/domain/types';
import { ChronoEngine } from '@/application/chrono-engine';
import { GamificationEngine } from '@/application/gamification-engine';
import { Flame, Ghost, TrainFront } from 'lucide-react';

interface GhostDuelBarProps {
  currentSegment?: Segment;
  currentStreak: number;
  runXp: number;
}

export const GhostDuelBar: React.FC<GhostDuelBarProps> = ({
  currentSegment,
  currentStreak,
  runXp,
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(timer);
  }, []);

  if (!currentSegment || currentSegment.mode === 'transfer') return null;

  const elapsedMs = ChronoEngine.getElapsedMs(currentSegment.startTime);
  const theoMs = Math.max(1000, currentSegment.theoreticalDurationMs);
  const ratio = elapsedMs / theoMs;

  // Position du fantôme RATP (calé sur le temps théorique, de 8% à 92%)
  const ghostPercent = Math.min(92, Math.max(8, Math.round(ratio * 84) + 8));
  // Position visuelle du joueur (si retard, reste derrière l'objectif)
  const playerPercent = ratio <= 1 ? Math.min(92, ghostPercent + 6) : Math.max(12, Math.round(92 / ratio));
  const isAhead = elapsedMs <= theoMs;
  const multiplier = GamificationEngine.getComboMultiplier(currentStreak);

  return (
    <div className="w-full bg-[#0d101c] border border-violet-800/40 rounded-2xl p-3 shadow-lg space-y-2.5">
      {/* En-tête Duel & Combo */}
      <div className="flex items-center justify-between text-[10px] font-mono">
        <div className="flex items-center gap-1.5">
          <Ghost className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-bold uppercase tracking-wider text-slate-300">
            Duel Fantôme RATP
          </span>
          <span className={`font-black px-1.5 py-0.5 rounded-md ${
            isAhead ? 'bg-emerald-500/15 text-[#00ff87]' : 'bg-rose-500/15 text-rose-400'
          }`}>
            {isAhead ? 'EN AVANCE' : 'À LA POURSUITE'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {currentStreak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 font-black animate-pulse">
              <Flame className="w-3 h-3 text-orange-400" />
              x{multiplier.toFixed(1)}
            </span>
          )}
          <span className="font-bold text-violet-300 bg-violet-500/15 px-2 py-0.5 rounded-full border border-violet-500/30">
            +{runXp} XP
          </span>
        </div>
      </div>

      {/* Piste de Course */}
      <div className="relative h-7 bg-[#06080f] rounded-full border border-white/10 flex items-center px-2 overflow-hidden">
        {/* Ligne d'arrivée à droite */}
        <div className="absolute right-3 top-1 bottom-1 w-0.5 bg-white/25 border-r border-dashed border-white/40" />

        {/* Train Fantôme RATP */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-500 opacity-65"
          style={{ left: `${ghostPercent}%` }}
          title="Fantôme RATP (Temps théorique)"
        >
          <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center">
            <Ghost className="w-3.5 h-3.5 text-cyan-300" />
          </div>
        </div>

        {/* Ta Rame */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-500 z-10"
          style={{ left: `${playerPercent}%` }}
          title="Ta rame en direct"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-orange-500 border-2 border-white shadow-[0_0_12px_rgba(255,119,0,0.6)] flex items-center justify-center">
            <TrainFront className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};
