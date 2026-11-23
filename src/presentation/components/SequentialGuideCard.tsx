'use client';

import React from 'react';
import { RouteOptimizerService } from '@/application/route-optimizer';
import { LineBadge } from './LineBadge';
import { Compass, ArrowRight } from 'lucide-react';

interface SequentialGuideCardProps {
  currentLineCode: string;
  currentStationName: string;
  onSelectStation: (stationName: string) => void;
}

export const SequentialGuideCard: React.FC<SequentialGuideCardProps> = ({
  currentLineCode,
  currentStationName,
  onSelectStation,
}) => {
  const nextTargetLine = RouteOptimizerService.getNextSequentialLine(currentLineCode);
  if (!nextTargetLine) return null;

  const hubs = RouteOptimizerService.findTransferHubs(
    currentLineCode,
    nextTargetLine,
    currentStationName
  );

  if (hubs.length === 0) return null;

  return (
    <div className="w-full bg-gradient-to-r from-violet-950/40 via-[#101322] to-orange-950/40 border border-orange-500/30 rounded-2xl p-3.5 shadow-lg space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400">
            <Compass className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
              Guide Séquentiel Grand Chelem
            </span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <span>Prochaine étape :</span>
              <LineBadge code={nextTargetLine} size="sm" />
            </div>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-300">
        Arrêts de correspondance recommandés pour rattraper la Ligne {nextTargetLine} :
      </div>

      {/* Boutons rapides pour sélectionner l'arrêt recommandé */}
      <div className="flex flex-wrap gap-1.5">
        {hubs.slice(0, 3).map(h => (
          <button
            key={h.stationName}
            type="button"
            onClick={() => onSelectStation(h.stationName)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-orange-500/20 border border-white/10 hover:border-orange-500/50 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-all active:scale-95 group"
          >
            <span className="font-bold group-hover:text-orange-400 transition-colors">{h.stationName}</span>
            <span className="text-[10px] text-slate-500 font-mono">({h.stopsFromCurrent} arrêts)</span>
            <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-orange-400" />
          </button>
        ))}
      </div>
    </div>
  );
};
