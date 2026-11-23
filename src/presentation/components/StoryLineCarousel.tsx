'use client';

import React from 'react';
import { TransitLine } from '@/domain/types';

interface StoryLineCarouselProps {
  lines: TransitLine[];
  selectedLineCode?: string;
  onSelectLine: (code: string) => void;
}

export const StoryLineCarousel: React.FC<StoryLineCarouselProps> = ({
  lines,
  selectedLineCode,
  onSelectLine,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3.5 overflow-x-auto py-2 px-1 no-scrollbar scroll-smooth">
        {lines.map(line => {
          const isSelected = selectedLineCode === line.code;
          const isRer = line.mode === 'rer';

          return (
            <button
              key={line.code}
              type="button"
              onClick={() => onSelectLine(line.code)}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
            >
              {/* Cercle Story avec Ring iOS */}
              <div
                className={`p-0.5 rounded-full transition-all duration-200 ${
                  isSelected
                    ? 'ring-2 ring-orange-400 ring-offset-2 ring-offset-black scale-105 shadow-[0_0_12px_rgba(255,153,0,0.4)]'
                    : 'group-hover:scale-105'
                }`}
              >
                <div
                  style={{ backgroundColor: line.color, color: line.textColor }}
                  className={`w-13 h-13 rounded-full flex items-center justify-center font-mono font-black text-base shadow-md select-none transition-transform ${
                    isRer ? 'rounded-2xl' : 'rounded-full'
                  }`}
                >
                  {line.code}
                </div>
              </div>

              {/* Libellé sous le cercle */}
              <span
                className={`text-[10px] font-sans font-semibold tracking-tight transition-colors ${
                  isSelected ? 'text-orange-400 font-bold' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {line.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
