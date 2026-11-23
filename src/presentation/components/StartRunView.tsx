'use client';

import React, { useState } from 'react';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { LineBadge } from './LineBadge';
import { StationPicker } from './StationPicker';
import { SubwayPlate } from './SubwayPlate';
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
      {/* 1. Hero Banner Poste d'Aiguillage */}
      <div className="bg-gradient-to-br from-[#120f26] via-[#0e111d] to-[#1a1208] border border-violet-700/40 rounded-3xl p-6 shadow-2xl text-center space-y-3 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-28 h-28 bg-violet-600/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-orange-600/20 rounded-full blur-2xl" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 text-xs font-mono font-bold tracking-wider">
          <Flame className="w-3.5 h-3.5" />
          DÉFI GRAND CHELEM IDF
        </div>

        <h2 className="text-2xl font-black text-white tracking-tight font-sans">
          Prêt pour le Speedrun ?
        </h2>
        <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
          Traverse le réseau francilien à pleine vitesse. Valide chaque station, esquive les aléas et bats les temps officiels !
        </p>
      </div>

      {/* 2. Écran Émaillé de la Station Choisie */}
      <SubwayPlate
        stationName={selectedStationName || 'Sélectionner la station'}
        subTitle={`Gare de Départ • ${currentLine?.name || ''}`}
        activeLineCode={selectedLineCode}
        isDestination={false}
      />

      {/* 3. Sélecteur des Lignes RATP */}
      <div className="bg-[#0b0e17] border border-violet-900/40 rounded-2xl p-4 shadow-xl space-y-3">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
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
                    ? 'ring-2 ring-orange-500 bg-slate-800 border-orange-500/60 scale-105 shadow-[0_0_12px_rgba(255,153,0,0.4)]'
                    : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800'
                }`}
              >
                <LineBadge code={l.code} color={l.color} textColor={l.textColor} size="md" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Sélecteur de la Station de Départ */}
      <div className="bg-[#0b0e17] border border-violet-900/40 rounded-2xl p-4 shadow-xl space-y-3">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
          2. Quai de départ ({currentLine?.name}) :
        </span>

        <StationPicker
          stations={currentStations}
          selectedStation={selectedStationName}
          onSelectStation={setSelectedStationName}
          label=""
          placeholder="Rechercher la station de départ..."
        />
      </div>

      {/* 5. Garanties PWA & Anti-Oubli */}
      <div className="bg-[#0b0e17]/80 border border-violet-900/30 rounded-xl p-3 flex items-center justify-around text-center text-[10px] font-mono text-slate-400">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>100% HORS-LIGNE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-orange-400" />
          <span>ANTI-OUBLI VIBREUR</span>
        </div>
      </div>

      {/* 6. Grand Levier de Lancement */}
      <button
        type="button"
        disabled={!selectedStationName}
        onClick={handleStart}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-orange-500 hover:opacity-95 active:scale-[0.99] disabled:opacity-40 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(139,92,246,0.35)] border border-violet-400/40 transition-all font-mono"
      >
        <Play className="w-5 h-5 fill-current" />
        <span>Enclencher le Speedrun</span>
      </button>
    </div>
  );
};
