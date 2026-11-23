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
    <div className="space-y-3 pt-1">
      <span className="text-xs font-semibold text-slate-300 block">
        Correspondances possibles à <span className="text-white font-bold">{currentStation}</span> :
      </span>

      <div className="grid grid-cols-3 gap-2">
        {availableTransfers.map(lineCode => {
          const trLine = transitRepository.getLineByCode(lineCode);
          if (!trLine) return null;
          return (
            <button
              key={lineCode}
              type="button"
              onClick={() => onBoardNext(lineCode)}
              className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 border border-slate-700 flex flex-col items-center gap-1.5 transition-all"
            >
              <LineBadge code={trLine.code} color={trLine.color} textColor={trLine.textColor} size="md" />
              <span className="text-[11px] font-bold text-slate-300">Monter</span>
            </button>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
        <select
          value={selectedNextLineCode}
          onChange={e => setSelectedNextLineCode(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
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
          className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-30 text-white text-xs font-bold transition-all"
        >
          Valider
        </button>
      </div>
    </div>
  );
};
