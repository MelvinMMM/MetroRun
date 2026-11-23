'use client';

import React from 'react';
import { LineBadge } from './LineBadge';

interface SubwayPlateProps {
  stationName: string;
  subTitle?: string;
  transfers?: string[];
  activeLineCode?: string;
  isDestination?: boolean;
}

export const SubwayPlate: React.FC<SubwayPlateProps> = ({
  stationName,
  subTitle,
  transfers = [],
  activeLineCode,
  isDestination = false,
}) => {
  return (
    <div className={`relative w-full rounded-2xl p-3.5 border shadow-xl overflow-hidden transition-all ${
      isDestination 
        ? 'bg-gradient-to-r from-[#001f5c] to-[#002b7f] border-violet-400/40 shadow-violet-950/40' 
        : 'bg-gradient-to-r from-[#0a0f1d] to-[#081126] border-blue-500/30'
    }`}>
      {/* Texture reflet émaillé en haut */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {subTitle && (
            <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-blue-300 block mb-0.5">
              {subTitle}
            </span>
          )}
          <h3 className="text-base font-black text-white tracking-tight uppercase truncate drop-shadow-sm font-sans">
            {stationName}
          </h3>
        </div>

        {/* Puces de lignes / correspondances */}
        <div className="flex items-center gap-1.5 shrink-0">
          {activeLineCode && (
            <LineBadge code={activeLineCode} size="md" />
          )}
          {transfers.length > 0 && (
            <div className="flex items-center gap-1 pl-1 border-l border-white/15">
              {transfers.slice(0, 3).map(tr => (
                <LineBadge key={tr} code={tr} size="sm" />
              ))}
              {transfers.length > 3 && (
                <span className="text-[9px] font-mono text-blue-200">+{transfers.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
