'use client';

import React, { useState } from 'react';
import { Clock, Check, X, ShieldAlert } from 'lucide-react';

interface RetroFixModalProps {
  isOpen: boolean;
  overdueMinutes: number;
  theoreticalMinutes: number;
  onClose: () => void;
  onApplyTheoretical: () => void;
  onApplyCustom: (minutes: number) => void;
  onKeepRealTime: () => void;
}

export const RetroFixModal: React.FC<RetroFixModalProps> = ({
  isOpen,
  overdueMinutes,
  theoreticalMinutes,
  onClose,
  onApplyTheoretical,
  onApplyCustom,
  onKeepRealTime,
}) => {
  const [customMin, setCustomMin] = useState(theoreticalMinutes);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Clock className="w-5 h-5 shrink-0" />
            <h3 className="font-black text-white text-base">Rattrapage Anti-Oubli</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Le trajet est dépassé de <span className="font-bold text-amber-400">+{overdueMinutes} min</span> par rapport au temps théorique ({theoreticalMinutes} min). Que s&apos;est-il passé ?
        </p>

        {/* Options de rattrapage */}
        <div className="space-y-2">
          {/* Option 1 : J'avais oublié, j'étais à l'heure */}
          <button
            type="button"
            onClick={() => {
              onApplyTheoretical();
              onClose();
            }}
            className="w-full p-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-left transition-all flex items-start gap-2.5"
          >
            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-emerald-300">J&apos;avais oublié ! J&apos;étais à l&apos;heure</div>
              <div className="text-[10px] text-slate-400">Applique le temps théorique ({theoreticalMinutes} min)</div>
            </div>
          </button>

          {/* Option 2 : Ajuster manuellement */}
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80 space-y-2">
            <div className="text-xs font-semibold text-slate-200">Ajuster la durée réelle :</div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="180"
                value={customMin}
                onChange={e => setCustomMin(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-center font-mono font-bold text-sm text-white"
              />
              <span className="text-xs text-slate-400">minutes</span>
              <button
                type="button"
                onClick={() => {
                  onApplyCustom(customMin);
                  onClose();
                }}
                className="ml-auto px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
              >
                Appliquer
              </button>
            </div>
          </div>

          {/* Option 3 : Non, c'était un vrai bouchon / incident */}
          <button
            type="button"
            onClick={() => {
              onKeepRealTime();
              onClose();
            }}
            className="w-full p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-left transition-all flex items-start gap-2.5"
          >
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-rose-300">Non, c&apos;était un vrai incident !</div>
              <div className="text-[10px] text-slate-400">Conserver le temps réel et déclarer un motif</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
