'use client';

import React, { useState } from 'react';
import { Run, IncidentCategory } from '@/domain/types';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { SplitTimer } from './SplitTimer';
import { GhostDuelBar } from './GhostDuelBar';
import { StationStrip } from './StationStrip';
import { SubwayPlate } from './SubwayPlate';
import { StationPicker } from './StationPicker';
import { SequentialGuideCard } from './SequentialGuideCard';
import { TransferOptions } from './TransferOptions';
import { IncidentModal } from './IncidentModal';
import { RetroFixModal } from './RetroFixModal';
import { PlanBModal } from './PlanBModal';
import { PillButton } from './PillButton';
import { useAntiOubli } from '../hooks/useAntiOubli';
import { useLiveStationTracking } from '../hooks/useLiveStationTracking';
import { LiveGpsBar } from './LiveGpsBar';
import { AlertOctagon, Bus, Flag, CheckCircle2, ArrowRight } from 'lucide-react';

interface ActiveRunViewProps {
  run: Run;
  onValidateArrival: (stationName: string) => void;
  onBoardNextLine: (lineCode: string, stationName: string) => void;
  onRetroAdjust: (type: 'theoretical' | 'custom_minutes', customMinutes?: number) => void;
  onLogIncident: (category: IncidentCategory, label: string, delayMin: number, comment?: string) => void;
  onCompleteRun: () => void;
}

export const ActiveRunView: React.FC<ActiveRunViewProps> = ({
  run,
  onValidateArrival,
  onBoardNextLine,
  onRetroAdjust,
  onLogIncident,
  onCompleteRun,
}) => {
  const currentSegment = run.segments[run.segments.length - 1];
  const isInTransfer = currentSegment?.mode === 'transfer';
  const currentLine = currentSegment ? transitRepository.getLineByCode(currentSegment.lineCode) : undefined;
  const currentStations = currentLine ? currentLine.stations : [];

  const { isOverdue, overdueMinutes } = useAntiOubli(currentSegment);
  const gps = useLiveStationTracking({
    activeLine: currentLine,
    departureStationName: currentSegment?.fromStation,
    segmentStartTime: currentSegment?.startTime,
    isInTransfer,
    targetRouteUrl: '/speedrun',
  });

  const [isIncidentOpen, setIsIncidentOpen] = useState(false);
  const [isRetroOpen, setIsRetroOpen] = useState(false);
  const [isPlanBOpen, setIsPlanBOpen] = useState(false);
  const [selectedArrivalStation, setSelectedArrivalStation] = useState('');

  const availableTransfers = isInTransfer && currentSegment
    ? transitRepository.getStationTransfers(currentSegment.fromStation)
    : [];

  const handleArrival = () => {
    if (!selectedArrivalStation) return;
    onValidateArrival(selectedArrivalStation);
    setSelectedArrivalStation('');
  };

  const handleBoardNext = (lineCode: string) => {
    if (!currentSegment) return;
    onBoardNextLine(lineCode, currentSegment.fromStation);
  };

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      {/* 1. HUD Chrono & Télémétrie Speedrun */}
      <SplitTimer
        runStartTime={run.startTime}
        currentSegment={currentSegment}
        isOverdue={isOverdue}
      />

      {/* 1b. Duel contre le Fantôme RATP & Combo */}
      <GhostDuelBar
        currentSegment={currentSegment}
        currentStreak={run.currentStreak || 0}
        runXp={run.xpEarned || 0}
      />

      {/* 1c. Suivi GPS & Notifications de passage en gare */}
      <LiveGpsBar
        gpsEnabled={gps.gpsEnabled}
        notifEnabled={gps.notifEnabled}
        status={gps.status}
        accuracyMeters={gps.accuracyMeters}
        detectedStation={gps.detectedStation}
        estimatedStops={gps.estimatedStops}
        currentStationName={currentSegment?.fromStation}
        onToggleGps={() => void gps.toggleGps()}
        onToggleNotif={() => void gps.toggleNotifications()}
        onSelectDetectedStation={setSelectedArrivalStation}
      />

      {/* 2. Bandeau Lumineux de Rame Dynamique (Stations LED) */}
      {!isInTransfer && currentStations.length > 0 && currentSegment && (
        <StationStrip
          stations={currentStations}
          currentStationName={currentSegment.fromStation}
          targetStationName={selectedArrivalStation || undefined}
          lineColor={currentSegment.lineColor}
        />
      )}

      {/* 3. Plaques Émaillées du Poste de Conduite */}
      <div className="space-y-2">
        <SubwayPlate
          stationName={currentSegment?.fromStation || 'Station inconnue'}
          subTitle={
            isInTransfer
              ? 'Pôle de Correspondance Actuel'
              : `En direct sur la ${currentSegment?.lineName || 'Ligne'}${
                  currentSegment?.direction ? ` • Dir. ${currentSegment.direction}` : ''
                }`
          }
          activeLineCode={isInTransfer ? undefined : currentSegment?.lineCode}
          transfers={isInTransfer ? availableTransfers : []}
        />
      </div>

      {/* 4. Action En Rame : Sélection et Descente Tactile (Figma Pill) */}
      {!isInTransfer && currentSegment && (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3">
          <SequentialGuideCard
            currentLineCode={currentSegment.lineCode}
            currentStationName={currentSegment.fromStation}
            onSelectStation={setSelectedArrivalStation}
          />

          <StationPicker
            stations={currentStations}
            selectedStation={selectedArrivalStation}
            onSelectStation={setSelectedArrivalStation}
            label="Prochaine station de descente :"
          />

          <PillButton
            label="Valider la Descente"
            badge={selectedArrivalStation ? `à ${selectedArrivalStation}` : undefined}
            disabled={!selectedArrivalStation}
            icon={<CheckCircle2 className="w-5 h-5 fill-current" />}
            onClick={handleArrival}
            className="mt-1"
          />
        </div>
      )}

      {/* 5. Action En Correspondance : Choix des Lignes Disponibles */}
      {isInTransfer && (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl">
          <TransferOptions
            currentStation={currentSegment?.fromStation || ''}
            availableTransfers={availableTransfers}
            onBoardNext={handleBoardNext}
          />
        </div>
      )}

      {/* 6. Boutons Physiques Tactiles : Alerte & Plan B */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setIsIncidentOpen(true)}
          className="p-3.5 rounded-2xl bg-gradient-to-b from-[#2a1017] to-[#1a080c] hover:from-[#3a1520] active:scale-[0.98] border border-rose-500/40 text-rose-300 flex items-center justify-center gap-2 text-xs font-bold font-mono shadow-[0_4px_15px_rgba(255,31,72,0.2)] transition-all"
        >
          <AlertOctagon className="w-4 h-4 text-[#ff1f48] shrink-0" />
          <span>Arrêt / Aléa</span>
        </button>

        <button
          type="button"
          onClick={() => setIsPlanBOpen(true)}
          className="p-3.5 rounded-2xl bg-gradient-to-b from-[#0c1a2e] to-[#07111e] hover:from-[#11233d] active:scale-[0.98] border border-cyan-500/40 text-cyan-300 flex items-center justify-center gap-2 text-xs font-bold font-mono shadow-[0_4px_15px_rgba(6,182,212,0.2)] transition-all"
        >
          <Bus className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>Plan B Surface</span>
        </button>
      </div>

      {/* Bannière Anti-Oubli si dépassement anormal */}
      {isOverdue && (
        <button
          type="button"
          onClick={() => setIsRetroOpen(true)}
          className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-orange-950/80 to-amber-950/60 hover:from-orange-900/80 border border-orange-500/50 text-orange-300 text-xs font-bold flex items-center justify-between shadow-[0_0_20px_rgba(255,153,0,0.25)] transition-all"
        >
          <div className="flex items-center gap-2.5 font-mono">
            <span className="animate-ping w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" />
            <span>Retard de +{overdueMinutes} min : Tu avais oublié de valider ?</span>
          </div>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      {/* 7. Bouton Clôture & Bilan */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onCompleteRun}
          className="w-full py-3.5 rounded-2xl bg-[#121622] hover:bg-[#191f30] active:scale-[0.99] border border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all font-mono"
        >
          <Flag className="w-4 h-4 text-orange-400" />
          <span>Terminer le Run & Télémétrie Finale</span>
        </button>
      </div>

      {/* Modales Tactiles */}
      <IncidentModal
        isOpen={isIncidentOpen}
        onClose={() => setIsIncidentOpen(false)}
        onSubmit={onLogIncident}
      />

      <RetroFixModal
        isOpen={isRetroOpen}
        overdueMinutes={overdueMinutes}
        theoreticalMinutes={Math.round((currentSegment?.theoreticalDurationMs || 0) / 60000)}
        onClose={() => setIsRetroOpen(false)}
        onApplyTheoretical={() => onRetroAdjust('theoretical')}
        onApplyCustom={min => onRetroAdjust('custom_minutes', min)}
        onKeepRealTime={() => setIsIncidentOpen(true)}
      />

      <PlanBModal
        isOpen={isPlanBOpen}
        currentStation={currentSegment?.fromStation || ''}
        onClose={() => setIsPlanBOpen(false)}
        onSubmit={(mode, details, dest) => {
          onLogIncident('other', `Plan B Surface: ${details} vers ${dest}`, 5);
          onValidateArrival(dest);
        }}
      />
    </div>
  );
};
