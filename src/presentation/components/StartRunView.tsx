'use client';

import React, { useState } from 'react';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { LineBadge } from './LineBadge';
import { StationPicker } from './StationPicker';
import { Play, Flame, ShieldCheck, Zap } from 'lucide-react';

interface StartRunViewProps {
  onStart: (lineCode: string, stationName: string) => void;
}

export const StartRunView: React.FC<StartRunViewProps> = ({ onStart }) => {
  const lines = transitRepository.getAllLines();
  const [selectedLineCode, setSelectedLineCode] = useState<string>('1');
  const [selectedStationName, setSelectedStationName] = useState<string>('La Défense');

  const currentLine = transitRepository.getLineByCode(selectedLineCode);
  const currentStations = currentLine ? currentLine.stations : [];

  const handleSelectLine = (code: string) => {
    setSelectedLineCode(code);
    const line = transitRepository.getLineByCode(code);
    if (line && line.stations.length > 0) {
      setSelectedStationName(line.stations[0].name);
    }
  };

  const handleStart = () => {
    if (!selectedLineCode || !selectedStationName) return;
    onStart(selectedLineCode, selectedStationName);
  };

  return (
    <div className="flex flex-col gap-4 pb-20">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
          <Flame className="w-3.5 h-3.5" />
          Défi Grand Chelem IDF
        </div>
        <h2 className="text-xl font-black text-white tracking-tight">
          Prêt pour le Speedrun ?
        </h2>
        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          Enchaîne les lignes de métro et de RER. Valide chaque station, trace les aléas et bats le temps théorique !
        </p>
      </div>

      {/* 1. Sélection de la ligne de départ */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          1. Choisir la ligne de départ :
        </span>

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {lines.map(l => {
            const isSelected = selectedLineCode === l.code;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => handleSelectLine(l.code)}
                className={`p-2 rounded-xl flex items-center justify-center transition-all border ${
                  isSelected
                    ? 'ring-2 ring-emerald-500 bg-slate-800 border-emerald-500/50 scale-105'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                }`}
              >
                <LineBadge code={l.code} color={l.color} textColor={l.textColor} size="md" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Sélection de la station de départ */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          2. Station de départ ({currentLine?.name}) :
        </span>

        <StationPicker
          stations={currentStations}
          selectedStation={selectedStationName}
          onSelectStation={setSelectedStationName}
          label=""
          placeholder="Choisir l'arrêt de départ..."
        />
      </div>

      {/* Avantages & Garanties */}
      <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-3 flex items-center justify-around text-center text-[10px] text-slate-400">
        <div className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>100% Hors-Ligne</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Alerte Anti-Oubli</span>
        </div>
      </div>

      {/* Bouton de lancement */}
      <button
        type="button"
        disabled={!selectedStationName}
        onClick={handleStart}
        className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-40 text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/60 transition-all"
      >
        <Play className="w-5 h-5 fill-current" />
        <span>Lancer le Speedrun</span>
      </button>
    </div>
  );
};
