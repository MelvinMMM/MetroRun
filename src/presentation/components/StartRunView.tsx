'use client';

import React, { useState, useMemo } from 'react';
import { Run, RunMode } from '@/domain/types';
import { PlayerProfile } from '@/domain/gamification';
import { FavoriteRoute } from '@/domain/community-types';
import { getLineDirections, LineDirectionOption } from '@/domain/line-directions';
import { isSameStationName } from '@/domain/text-utils';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { SoundEngine } from '@/application/sound-engine';
import { AuthUser } from '@/services/auth-service';
import { useFavorites } from '@/presentation/hooks/useFavorites';
import { useLiveStationTracking } from '@/presentation/hooks/useLiveStationTracking';
import { ModeSwitcherHeader } from './ModeSwitcherHeader';
import { StoryLineCarousel } from './StoryLineCarousel';
import { StationPicker } from './StationPicker';
import { DirectionSelector } from './DirectionSelector';
import { FavoriteRoutesBar } from './FavoriteRoutesBar';
import { SubwayPlate } from './SubwayPlate';
import { PillButton } from './PillButton';
import { PlayerRankCard } from './PlayerRankCard';
import { Play, Star, LocateFixed } from 'lucide-react';

interface StartRunViewProps {
  onStart: (lineCode: string, stationName: string, direction?: string, mode?: RunMode) => void;
  profile: PlayerProfile;
  activeRun?: Run | null;
  user: AuthUser | null;
  onRequireAuth: (reason: string) => void;
}

function getDefaultDirectionId(lineCode: string, stationName: string): 'a' | 'b' | null {
  if (!lineCode || !stationName) return null;
  const available = getLineDirections(lineCode, stationName).filter(d => !d.unavailableReason);
  return available.length === 1 ? available[0].id : null;
}

export const StartRunView: React.FC<StartRunViewProps> = ({
  onStart,
  profile,
  activeRun,
  user,
  onRequireAuth,
}) => {
  const lines = transitRepository.getAllLines();
  const [selectedMode, setSelectedMode] = useState<RunMode>(user ? 'normal' : 'speedrun');
  const [selectedLineCode, setSelectedLineCode] = useState<string>('1');
  const [selectedStationName, setSelectedStationName] = useState<string>('La Défense');
  const [selectedDirectionId, setSelectedDirectionId] = useState<'a' | 'b' | null>(() =>
    getDefaultDirectionId('1', 'La Défense')
  );

  const { favorites, addFavorite, removeFavorite } = useFavorites(user?.uid);
  const { gpsEnabled, toggleGps } = useLiveStationTracking({ targetRouteUrl: '/trajet' });

  const currentLine = transitRepository.getLineByCode(selectedLineCode);
  const currentStations = currentLine ? currentLine.stations : [];

  const directions = useMemo(
    () => getLineDirections(selectedLineCode, selectedStationName),
    [selectedLineCode, selectedStationName]
  );

  const selectedDirection = directions.find(
    d => d.id === selectedDirectionId && !d.unavailableReason
  );

  const handleSelectLine = (code: string) => {
    SoundEngine.playTap();
    setSelectedLineCode(code);
    const line = transitRepository.getLineByCode(code);
    const firstStation = line && line.stations.length > 0 ? line.stations[0].name : '';
    setSelectedStationName(firstStation);
    setSelectedDirectionId(getDefaultDirectionId(code, firstStation));
  };

  const handleSelectStation = (stationName: string) => {
    SoundEngine.playTap();
    if (isSameStationName(stationName, selectedStationName)) return;
    setSelectedStationName(stationName);
    setSelectedDirectionId(getDefaultDirectionId(selectedLineCode, stationName));
  };

  const handleSelectDirection = (direction: LineDirectionOption) => {
    SoundEngine.playTap();
    setSelectedDirectionId(direction.id);
  };

  const handleModeSwitch = (mode: RunMode) => {
    if (mode === 'normal' && !user) {
      onRequireAuth('Le Mode Normal (trajets quotidiens, favoris & incidents partagés) nécessite un compte.');
      return;
    }
    setSelectedMode(mode);
  };

  const handleStart = () => {
    if (selectedMode === 'normal' && !user) {
      onRequireAuth('Connecte-toi pour lancer un trajet en Mode Normal.');
      return;
    }
    if (!selectedLineCode || !selectedStationName || !selectedDirection) return;
    onStart(selectedLineCode, selectedStationName, selectedDirection.label, selectedMode);
  };

  const handleLaunchFavorite = (fav: FavoriteRoute) => {
    if (fav.mode === 'normal' && !user) {
      onRequireAuth('Connecte-toi pour lancer ce trajet favori.');
      return;
    }
    onStart(fav.lineCode, fav.stationName, fav.direction, fav.mode);
  };

  const handleSaveFavorite = () => {
    if (!user || !selectedDirection) return;
    void addFavorite({
      label: `${selectedStationName} → ${selectedDirection.shortLabel}`,
      lineCode: selectedLineCode,
      stationName: selectedStationName,
      direction: selectedDirection.label,
      mode: selectedMode,
    });
  };

  const isSpeedrun = selectedMode === 'speedrun';

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      <ModeSwitcherHeader
        selectedMode={selectedMode}
        isAuthenticated={!!user}
        activeRun={activeRun}
        onSelectMode={handleModeSwitch}
      />

      {user && (
        <FavoriteRoutesBar
          favorites={favorites}
          onLaunchFavorite={handleLaunchFavorite}
          onRemoveFavorite={removeFavorite}
        />
      )}

      {isSpeedrun && <PlayerRankCard profile={profile} />}

      {/* 3. Carrousel Story Chips des Lignes */}
      <div className="space-y-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Ligne de départ</span>
          <span className="text-[10px] font-mono text-slate-400">
            Glisser • <strong className="text-orange-400">{lines.length}</strong> lignes
          </span>
        </div>
        <StoryLineCarousel lines={lines} selectedLineCode={selectedLineCode} onSelectLine={handleSelectLine} />
      </div>

      {/* 4. Grande Carte Hero */}
      <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-2xl space-y-3.5 relative overflow-hidden">
        <SubwayPlate
          stationName={selectedStationName || 'Sélectionner la station'}
          subTitle={`Quai de départ • ${currentLine?.name || ''}${
            selectedDirection ? ` • Dir. ${selectedDirection.shortLabel}` : ''
          }`}
          activeLineCode={selectedLineCode}
        />

        <StationPicker
          key={selectedLineCode}
          stations={currentStations}
          selectedStation={selectedStationName}
          onSelectStation={handleSelectStation}
          label="Changer de station de départ :"
          placeholder="Rechercher une gare..."
        />

        <DirectionSelector
          directions={directions}
          selectedDirectionId={selectedDirectionId}
          onSelectDirection={handleSelectDirection}
        />

        {/* Options GPS & Favori */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => void toggleGps()}
            className={`flex items-center justify-center gap-1.5 p-2.5 rounded-2xl border transition-all ${
              gpsEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold'
                : 'bg-[#090b13] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{gpsEnabled ? 'GPS Activé' : 'Activer GPS'}</span>
          </button>

          <button
            type="button"
            disabled={!selectedDirection}
            onClick={user ? handleSaveFavorite : () => onRequireAuth('Connecte-toi pour enregistrer tes trajets favoris.')}
            className="flex items-center justify-center gap-1.5 bg-[#090b13] hover:bg-amber-500/10 disabled:opacity-40 p-2.5 rounded-2xl border border-white/10 text-amber-300 transition-all"
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{user ? 'Mettre en favori' : 'Favoris (Compte)'}</span>
          </button>
        </div>

        <PillButton
          label={
            !selectedDirection
              ? 'Choisir le sens de départ'
              : isSpeedrun
              ? 'Enclencher le Speedrun'
              : 'Démarrer mon Trajet'
          }
          badge={selectedDirection ? `${selectedDirection.arrow} ${selectedDirection.shortLabel}` : undefined}
          icon={<Play className="w-4 h-4 fill-current" />}
          disabled={!selectedStationName || !selectedDirection}
          onClick={handleStart}
          className="mt-1"
        />
      </div>
    </div>
  );
};
