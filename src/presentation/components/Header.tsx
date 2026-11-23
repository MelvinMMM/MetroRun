'use client';

import React from 'react';
import { WifiOff, Flame, RotateCcw } from 'lucide-react';

interface HeaderProps {
  onReset?: () => void;
  isRunning?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onReset, isRunning }) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
          <Flame className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1.5">
            MetroRun <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">IDF</span>
          </h1>
          <p className="text-[10px] text-slate-400">Speedrun Métro & RER</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-emerald-400 border border-slate-700">
          <WifiOff className="w-3 h-3" />
          Hors-Ligne
        </span>

        {isRunning && onReset && (
          <button
            onClick={onReset}
            title="Réinitialiser le run"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
