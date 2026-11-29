'use client';

import React from 'react';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { LineDirectionOption } from '@/domain/line-directions';

interface DirectionSelectorProps {
  directions: LineDirectionOption[];
  selectedDirectionId: 'a' | 'b' | null;
  onSelectDirection: (direction: LineDirectionOption) => void;
}

/** Two-way 1-click direction picker for choosing which terminus side to ride towards. */
export const DirectionSelector: React.FC<DirectionSelectorProps> = ({
  directions,
  selectedDirectionId,
  onSelectDirection,
}) => {
  if (directions.length === 0) return null;

  const selectedOption = directions.find(d => d.id === selectedDirectionId);

  return (
    <div className="w-full space-y-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <Compass className="w-3 h-3 text-orange-400" />
          Sens de départ (1 clic) :
        </label>
        {selectedOption ? (
          <span className="text-[10px] font-mono font-bold text-orange-400 truncate">
            {selectedOption.arrow} {selectedOption.shortLabel}
          </span>
        ) : (
          <span className="text-[10px] font-mono text-amber-300/90 animate-pulse">
            Choisir un sens
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {directions.map(dir => {
          const isSelected = selectedDirectionId === dir.id;
          const isDisabled = !!dir.unavailableReason;
          const ArrowIcon = dir.arrow === '←' ? ArrowLeft : ArrowRight;

          return (
            <button
              key={dir.id}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectDirection(dir)}
              className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1 ${
                isDisabled
                  ? 'opacity-40 cursor-not-allowed bg-[#07090e] border-white/5 text-slate-500'
                  : isSelected
                  ? 'bg-gradient-to-r from-orange-500/20 to-violet-500/20 border-orange-500 text-white shadow-[0_0_12px_rgba(255,153,0,0.25)]'
                  : 'bg-[#090b13] hover:bg-[#121624] border-orange-500/30 hover:border-orange-400/70 text-slate-200 active:scale-[0.98]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase tracking-wider">
                <span className={isSelected ? 'text-orange-300 font-bold' : 'text-slate-400'}>
                  {dir.arrow === '←' ? 'Vers' : 'Direction'}
                </span>
                <ArrowIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-orange-400' : 'text-slate-400'}`} />
              </div>

              <span className="text-xs font-bold leading-snug line-clamp-2">
                {dir.label}
              </span>

              <span className="text-[10px] font-mono text-slate-400 truncate">
                {dir.unavailableReason || dir.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
