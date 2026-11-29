'use client';

import React, { useRef, useEffect } from 'react';
import { Station } from '@/domain/types';
import { isSameStationName } from '@/domain/text-utils';

interface StationStripProps {
  stations: Station[];
  currentStationName: string;
  targetStationName?: string;
  lineColor: string;
}

export const StationStrip: React.FC<StationStripProps> = ({
  stations,
  currentStationName,
  targetStationName,
  lineColor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const currentIdx = stations.findIndex(
    s => isSameStationName(s.name, currentStationName)
  );

  const targetIdx = targetStationName
    ? stations.findIndex(s => isSameStationName(s.name, targetStationName))
    : -1;

  // Auto-défilement vers la station active
  useEffect(() => {
    if (containerRef.current && currentIdx !== -1) {
      const activeEl = containerRef.current.children[currentIdx] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [currentIdx]);

  return (
    <div className="w-full bg-[#0d0f17] border border-violet-900/30 rounded-2xl p-3 shadow-inner relative overflow-hidden">
      {/* Titre du bandeau de rame */}
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2 px-1">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          Bandeau Dynamique de Rame
        </span>
        <span className="text-violet-400 font-bold">{stations.length} arrêts</span>
      </div>

      {/* Rail de défilement horizontal */}
      <div
        ref={containerRef}
        className="flex items-center gap-6 overflow-x-auto py-3 px-2 no-scrollbar scroll-smooth"
        style={{ scrollbarWidth: 'none' }}
      >
        {stations.map((st, idx) => {
          const isPassed = currentIdx !== -1 && idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isTarget = idx === targetIdx;

          return (
            <div
              key={st.id}
              className="flex flex-col items-center shrink-0 min-w-[70px] relative text-center group"
            >
              {/* Ligne de connexion (le rail) */}
              {idx < stations.length - 1 && (
                <div
                  className="absolute top-[9px] left-[50%] w-[calc(100%+24px)] h-1 -z-0 transition-colors duration-500"
                  style={{
                    backgroundColor: isPassed ? lineColor : 'rgba(255, 255, 255, 0.12)',
                  }}
                />
              )}

              {/* Diode LED */}
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center z-10 transition-all duration-300 ${
                  isCurrent
                    ? 'ring-4 ring-orange-500/40 bg-orange-500 scale-125 shadow-[0_0_12px_#ff7700]'
                    : isTarget
                    ? 'ring-4 ring-violet-500/40 bg-violet-500 scale-110 shadow-[0_0_10px_#8b5cf6]'
                    : isPassed
                    ? 'bg-emerald-400 shadow-[0_0_6px_#10b981]'
                    : 'bg-slate-700 border-2 border-slate-600'
                }`}
              >
                {isCurrent && <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
              </div>

              {/* Nom de la station */}
              <span
                className={`text-[10px] mt-2 font-medium tracking-tight line-clamp-2 max-w-[85px] leading-tight transition-colors ${
                  isCurrent
                    ? 'font-black text-orange-400'
                    : isTarget
                    ? 'font-bold text-violet-300'
                    : isPassed
                    ? 'text-slate-400'
                    : 'text-slate-500'
                }`}
              >
                {st.name}
              </span>

              {/* Correspondances en puces sous la station */}
              {st.transfers && st.transfers.length > 0 && (
                <div className="flex items-center gap-0.5 mt-1">
                  {st.transfers.slice(0, 2).map(tr => (
                    <span
                      key={tr}
                      className="text-[8px] font-mono font-bold px-1 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700"
                    >
                      {tr}
                    </span>
                  ))}
                  {st.transfers.length > 2 && (
                    <span className="text-[7px] text-slate-400 font-mono">+{st.transfers.length - 2}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
