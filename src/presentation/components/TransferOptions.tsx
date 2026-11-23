'use client';

import React, { useState } from 'react';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { LineBadge } from './LineBadge';

interface TransferOptionsProps {
  currentStation: string;
  availableTransfers: string[];
  onBoardNext: (lineCode: string) => void;
}

export const TransferOptions: React.FC<TransferOptionsProps> = ({
  currentStation,
  availableTransfers,
  onBoardNext,
}) => {
  const [selectedNextLineCode, setSelectedNextLineCode] = useState('');

  return (
    <div className="space-y-3.5 pt-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-slate-400">
          Correspondances Directes
        </span>
        <span className="text-xs font-bold text-orange-400">{currentStation}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {availableTransfers.map(lineCode => {
          const trLine = transitRepository.getLineByCode(lineCode);
          if (!trLine) return null;
          return (
            <button
              key={lineCode}
              type="button"
              onClick={() => onBoardNext(lineCode)}
              className="p-3 rounded-2xl bg-gradient-to-b from-[#161a29] to-[#0c0f1a] hover:from-[#20273d] active:scale-95 border border-violet-800/40 flex flex-col items-center gap-1.5 transition-all shadow-md group"
            >
              <LineBadge code={trLine.code} color={trLine.color} textColor={trLine.textColor} size="md" />
              <span className="text-[10px] font-mono font-black text-slate-200 group-hover:text-orange-400 transition-colors">
                MONTER
              </span>
            </button>
          );
        })}
      </div>

      <div className="pt-2 border-t border-violet-900/40 flex items-center gap-2">
        <select
          value={selectedNextLineCode}
          onChange={e => setSelectedNextLineCode(e.target.value)}
          className="flex-1 bg-[#07090e] border border-violet-900/40 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-orange-500"
        >
          <option value="">Autre ligne (sélection libre)...</option>
          {transitRepository.getAllLines().map(l => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={!selectedNextLineCode}
          onClick={() => onBoardNext(selectedNextLineCode)}
          className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-30 text-white text-xs font-mono font-bold transition-all shadow-sm"
        >
          Valider
        </button>
      </div>
    </div>
  );
};
