'use client';

import React, { useState } from 'react';
import { Run, IncidentCategory } from '@/domain/types';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { LineBadge } from './LineBadge';
import { SplitTimer } from './SplitTimer';
import { StationPicker } from './StationPicker';
import { TransferOptions } from './TransferOptions';
import { IncidentModal } from './IncidentModal';
import { RetroFixModal } from './RetroFixModal';
import { PlanBModal } from './PlanBModal';
import { useAntiOubli } from '../hooks/useAntiOubli';
import { AlertTriangle, Bus, Flag, CheckCircle2, ArrowRight } from 'lucide-react';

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
    <div className="flex flex-col gap-4 pb-20">
      {/* 1. Timer & Delta en direct */}
      <SplitTimer
        runStartTime={run.startTime}
        currentSegment={currentSegment}
        isOverdue={isOverdue}
      />

      {/* 2. Statut actuel & Mode */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {isInTransfer ? '🔄 Correspondance en cours' : '🚇 À bord de la rame'}
          </span>
          {currentSegment && (
            <LineBadge
              code={currentSegment.lineCode}
              name={currentSegment.lineName}
              color={currentSegment.lineColor}
              textColor={currentSegment.lineTextColor}
              size="md"
              showName
            />
          )}
        </div>

        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Départ de :</span>
            <span className="text-sm font-bold text-white">{currentSegment?.fromStation}</span>
          </div>
          {currentSegment?.toStation && (
            <div className="text-right">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Arrivée à :</span>
              <span className="text-sm font-bold text-emerald-400">{currentSegment.toStation}</span>
            </div>
          )}
        </div>

        {/* Action 1 : En rame */}
        {!isInTransfer && (
          <div className="space-y-3 pt-1">
            <StationPicker
              stations={currentStations}
              selectedStation={selectedArrivalStation}
              onSelectStation={setSelectedArrivalStation}
              label="Sélectionner la station de descente :"
            />
            <button
              type="button"
              disabled={!selectedArrivalStation}
              onClick={handleArrival}
              className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-30 disabled:pointer-events-none text-white font-black text-base shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition-all"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Valider la Descente</span>
              {selectedArrivalStation && (
                <span className="text-xs bg-emerald-800/80 px-2 py-0.5 rounded-full font-mono">
                  à {selectedArrivalStation}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Action 2 : En correspondance */}
        {isInTransfer && (
          <TransferOptions
            currentStation={currentSegment?.fromStation || ''}
            availableTransfers={availableTransfers}
            onBoardNext={handleBoardNext}
          />
        )}
      </div>

      {/* 3. Boutons d'action rapide : Aléa, Plan B */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setIsIncidentOpen(true)}
          className="p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 active:scale-[0.98] border border-rose-500/30 text-rose-300 flex items-center justify-center gap-2 text-xs font-bold transition-all"
        >
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>Bouton Aléa / Incident</span>
        </button>

        <button
          type="button"
          onClick={() => setIsPlanBOpen(true)}
          className="p-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-[0.98] border border-blue-500/30 text-blue-300 flex items-center justify-center gap-2 text-xs font-bold transition-all"
        >
          <Bus className="w-4 h-4 text-blue-400" />
          <span>Plan B Bus / Surface</span>
        </button>
      </div>

      {/* Bannière Anti-Oubli si temps dépassé */}
      {isOverdue && (
        <button
          type="button"
          onClick={() => setIsRetroOpen(true)}
          className="w-full p-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center justify-between transition-all"
        >
          <div className="flex items-center gap-2">
            <span className="animate-ping w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span>Retard de +{overdueMinutes} min : Tu avais oublié de valider ?</span>
          </div>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      {/* 4. Bouton Terminer le Run */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onCompleteRun}
          className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.99] border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
        >
          <Flag className="w-4 h-4 text-emerald-400" />
          <span>Terminer le Run & Voir les Big Stats</span>
        </button>
      </div>

      {/* Modales */}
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
