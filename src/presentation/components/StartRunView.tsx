'use client';

import React, { useState } from 'react';
import { PlayerProfile } from '@/domain/gamification';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { SoundEngine } from '@/application/sound-engine';
import { StoryLineCarousel } from './StoryLineCarousel';
import { StationPicker } from './StationPicker';
import { SubwayPlate } from './SubwayPlate';
import { PillButton } from './PillButton';
import { PlayerRankCard } from './PlayerRankCard';
import { Play, Flame, ShieldCheck, Zap } from 'lucide-react';

interface StartRunViewProps {
  onStart: (lineCode: string, stationName: string) => void;
  profile: PlayerProfile;
}

export const StartRunView: React.FC<StartRunViewProps> = ({ onStart, profile }) => {
  const lines = transitRepository.getAllLines();
  const [selectedLineCode, setSelectedLineCode] = useState<string>('1');
  const [selectedStationName, setSelectedStationName] = useState<string>('La Défense');

  const currentLine = transitRepository.getLineByCode(selectedLineCode);
  const currentStations = currentLine ? currentLine.stations : [];

  const handleSelectLine = (code: string) => {
    SoundEngine.playTap();
    setSelectedLineCode(code);
    const line = transitRepository.getLineByCode(code);
    if (line && line.stations.length > 0) {
      setSelectedStationName(line.stations[0].name);
    }
  };

  const handleSelectStation = (stationName: string) => {
    SoundEngine.playTap();
    setSelectedStationName(stationName);
  };

  const handleStart = () => {
    if (!selectedLineCode || !selectedStationName) return;
    onStart(selectedLineCode, selectedStationName);
  };

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      {/* 1. Page Title & Subtitle façon iOS Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 text-[10px] font-mono font-bold uppercase mb-1">
            <Flame className="w-3 h-3" />
            GRAND CHELEM IDF
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-sans">
            Nouveau Speedrun
          </h2>
          <p className="text-xs text-slate-400">
            Choisis ta première rame et lance le chronomètre.
          </p>
        </div>
      </div>

      {/* 2. Carte Rang & XP Joueur */}
      <PlayerRankCard profile={profile} />

      {/* 3. Carrousel Story Chips des Lignes (Référence Figma exacte) */}
      <div className="space-y-1">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block px-1">
          Ligne de départ
        </span>
        <StoryLineCarousel
          lines={lines}
          selectedLineCode={selectedLineCode}
          onSelectLine={handleSelectLine}
        />
      </div>

      {/* 4. Grande Carte Hero (Rounded-3xl) */}
      <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-2xl space-y-3.5 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-28 h-28 bg-violet-600/15 rounded-full blur-2xl pointer-events-none" />

        <SubwayPlate
          stationName={selectedStationName || 'Sélectionner la station'}
          subTitle={`Quai de départ • ${currentLine?.name || ''}`}
          activeLineCode={selectedLineCode}
          isDestination={false}
        />

        <StationPicker
          stations={currentStations}
          selectedStation={selectedStationName}
          onSelectStation={handleSelectStation}
          label="Changer de station de départ :"
          placeholder="Rechercher une gare..."
        />

        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5 bg-[#090b13] p-2.5 rounded-2xl border border-white/5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">100% Hors-Ligne</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#090b13] p-2.5 rounded-2xl border border-white/5">
            <Zap className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span className="truncate">Vibreur Anti-Oubli</span>
          </div>
        </div>

        {/* 5. Bouton Pill Signature */}
        <PillButton
          label="Enclencher le Speedrun"
          icon={<Play className="w-4 h-4 fill-current" />}
          disabled={!selectedStationName}
          onClick={handleStart}
          className="mt-2"
        />
      </div>
    </div>
  );
};
