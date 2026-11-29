'use client';

import React from 'react';
import { AlertTriangle, Layers, Radio } from 'lucide-react';

interface MapControlsBarProps {
  scope: 'metro' | 'all';
  onScopeChange: (scope: 'metro' | 'all') => void;
  is25D: boolean;
  onToggle25D: () => void;
  incidentsCount: number;
  conqueredCount: number;
  isCloudConnected: boolean;
  onFocusAlert: () => void;
}

/** Top control bar for the 2.5D schematic map (scope, live alerts badge, 2.5D toggle). */
export const MapControlsBar: React.FC<MapControlsBarProps> = ({
  scope,
  onScopeChange,
  is25D,
  onToggle25D,
  incidentsCount,
  conqueredCount,
  isCloudConnected,
  onFocusAlert,
}) => {
  return (
    <div className="p-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/5 bg-[#0a0d18]/90 z-20">
      <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
        <button
          type="button"
          onClick={() => onScopeChange('metro')}
          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
            scope === 'metro' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          Paris Métro
        </button>
        <button
          type="button"
          onClick={() => onScopeChange('all')}
          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
            scope === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          Grand Paris RER
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {incidentsCount > 0 ? (
          <button
            type="button"
            onClick={onFocusAlert}
            className="px-2 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 transition-all"
            title="Voir les incidents signalés sur le plan"
          >
            <AlertTriangle className="w-3 h-3 text-rose-400" />
            <span>{incidentsCount} alerte{incidentsCount > 1 ? 's' : ''}</span>
          </button>
        ) : (
          <span
            className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1"
            title={isCloudConnected ? 'Synchronisé Firebase temps réel' : 'Mode hors-ligne local'}
          >
            <Radio className="w-2.5 h-2.5" />
            {conqueredCount}/21
          </span>
        )}

        <button
          type="button"
          onClick={onToggle25D}
          title="Basculer Vue 2.5D / 2D"
          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 border transition-all ${
            is25D
              ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
              : 'bg-slate-800 text-slate-300 border-white/10'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>{is25D ? '2.5D' : '2D'}</span>
        </button>
      </div>
    </div>
  );
};
