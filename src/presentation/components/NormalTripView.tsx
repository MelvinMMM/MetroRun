'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Run, IncidentCategory } from '@/domain/types';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { ChronoEngine } from '@/application/chrono-engine';
import { useCommunityFeed } from '@/presentation/hooks/useCommunityFeed';
import { useAuth } from '@/presentation/hooks/useAuth';
import { useLiveStationTracking } from '@/presentation/hooks/useLiveStationTracking';
import { StationStrip } from './StationStrip';
import { SubwayPlate } from './SubwayPlate';
import { StationPicker } from './StationPicker';
import { TransferOptions } from './TransferOptions';
import { IncidentModal } from './IncidentModal';
import { AnimatedMetroMap } from './AnimatedMetroMap';
import { LineAlertsBanner } from './LineAlertsBanner';
import { LiveGpsBar } from './LiveGpsBar';
import { LineBadge } from './LineBadge';
import { PillButton } from './PillButton';
import { AlertOctagon, CheckCircle2, Clock, Flag, Map as MapIcon, Route } from 'lucide-react';

interface NormalTripViewProps {
  run: Run;
  onValidateArrival: (stationName: string) => void;
  onBoardNextLine: (lineCode: string, stationName: string) => void;
  onLogIncident: (category: IncidentCategory, label: string, delayMin: number, comment?: string) => void;
  onCompleteRun: () => void;
}

/** Everyday commuter tracking view: GPS station detection, notifications, alerts, and 2.5D map. */
export const NormalTripView: React.FC<NormalTripViewProps> = ({
  run,
  onValidateArrival,
  onBoardNextLine,
  onLogIncident,
  onCompleteRun,
}) => {
  const currentSegment = run.segments[run.segments.length - 1];
  const isInTransfer = currentSegment?.mode === 'transfer';
  const currentLine = currentSegment ? transitRepository.getLineByCode(currentSegment.lineCode) : undefined;
  const currentStations = currentLine ? currentLine.stations : [];

  const [selectedArrivalStation, setSelectedArrivalStation] = useState('');
  const [isIncidentOpen, setIsIncidentOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const { user } = useAuth();
  const { incidents, confirmIncident } = useCommunityFeed();
  const gps = useLiveStationTracking({
    activeLine: currentLine,
    departureStationName: currentSegment?.fromStation,
    segmentStartTime: currentSegment?.startTime,
    isInTransfer,
    targetRouteUrl: '/trajet',
  });

  useEffect(() => {
    const start = run.startTime || Date.now();
    const update = () => setElapsedMs(Math.max(0, Date.now() - start));
    const rafId = requestAnimationFrame(update);
    const timer = setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(timer);
    };
  }, [run.startTime]);

  const availableTransfers = isInTransfer && currentSegment
    ? transitRepository.getStationTransfers(currentSegment.fromStation)
    : [];

  const trainSegments = useMemo(
    () => run.segments.filter(s => s.mode !== 'transfer'),
    [run.segments]
  );

  const visitedStations = useMemo(() => {
    const names = [...gps.passedStations];
    for (const seg of run.segments) {
      if (seg.fromStation) names.push(seg.fromStation);
      if (seg.toStation) names.push(seg.toStation);
    }
    return Array.from(new Set(names));
  }, [run.segments, gps.passedStations]);

  const lineAlerts = useMemo(() => {
    if (!currentSegment || isInTransfer) return [];
    const target = currentSegment.lineCode.toUpperCase();
    return incidents.filter(inc => inc.lineCode.toUpperCase() === target);
  }, [incidents, currentSegment, isInTransfer]);

  const handleArrival = () => {
    if (!selectedArrivalStation) return;
    onValidateArrival(selectedArrivalStation);
    setSelectedArrivalStation('');
  };

  return (
    <div className="flex flex-col gap-4 pb-10 pt-2">
      {/* 1. Résumé Trajet & Bouton Plan 2.5D */}
      <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1">
              <Route className="w-3.5 h-3.5" /> Trajet Quotidien en cours
            </span>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-300 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <strong className="text-white">{ChronoEngine.formatDuration(elapsedMs, false)}</strong>
              <span>• {trainSegments.length} ligne{trainSegments.length > 1 ? 's' : ''}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMap(v => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 border transition-all ${
              showMap
                ? 'bg-violet-600 text-white border-violet-400/50'
                : 'bg-[#090b13] text-slate-200 border-white/10 hover:border-violet-500/50'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>{showMap ? 'Masquer 2.5D' : `Plan 2.5D${incidents.length ? ` (${incidents.length})` : ''}`}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar-x">
          {trainSegments.map(seg => (
            <div key={seg.id} className="flex items-center gap-1.5 shrink-0 bg-[#090b13] border border-white/5 rounded-2xl px-2.5 py-1.5 text-[11px]">
              <LineBadge code={seg.lineCode} color={seg.lineColor} textColor={seg.lineTextColor} size="sm" />
              <span className="font-semibold text-slate-200 max-w-[140px] truncate">
                {seg.fromStation} → {seg.toStation || 'en cours'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Suivi GPS & Notifications de gares */}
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

      {showMap && (
        <AnimatedMetroMap
          conqueredLines={trainSegments.map(s => s.lineCode)}
          activeLineCode={!isInTransfer ? currentSegment?.lineCode : undefined}
          visitedStationNames={visitedStations}
          currentStationName={gps.detectedStation?.stationName || currentSegment?.fromStation}
        />
      )}

      <LineAlertsBanner
        lineName={currentSegment?.lineName}
        alerts={lineAlerts}
        onConfirm={id => user && confirmIncident(id, user.uid)}
      />

      {!isInTransfer && currentStations.length > 0 && currentSegment && (
        <StationStrip
          stations={currentStations}
          currentStationName={gps.detectedStation?.stationName || currentSegment.fromStation}
          targetStationName={selectedArrivalStation || undefined}
          lineColor={currentSegment.lineColor}
        />
      )}

      <SubwayPlate
        stationName={gps.detectedStation?.stationName || currentSegment?.fromStation || 'Station inconnue'}
        subTitle={
          isInTransfer
            ? 'En correspondance — Choisir la suite'
            : `${currentSegment?.lineName || 'Ligne'}${
                currentSegment?.direction ? ` • Dir. ${currentSegment.direction}` : ''
              }`
        }
        activeLineCode={isInTransfer ? undefined : currentSegment?.lineCode}
        transfers={isInTransfer ? availableTransfers : []}
      />

      {!isInTransfer && currentSegment ? (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3">
          <StationPicker
            stations={currentStations}
            selectedStation={selectedArrivalStation}
            onSelectStation={setSelectedArrivalStation}
            label="Où descends-tu / fais-tu correspondance ?"
          />
          <PillButton
            label="Valider la descente"
            badge={selectedArrivalStation ? `à ${selectedArrivalStation}` : undefined}
            disabled={!selectedArrivalStation}
            icon={<CheckCircle2 className="w-5 h-5 fill-current" />}
            onClick={handleArrival}
          />
        </div>
      ) : (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-4">
          <TransferOptions
            currentStation={currentSegment?.fromStation || ''}
            availableTransfers={availableTransfers}
            onBoardNext={code => onBoardNextLine(code, currentSegment?.fromStation || '')}
          />
          <PillButton label="Terminer mon trajet ici" icon={<Flag className="w-4 h-4" />} onClick={onCompleteRun} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsIncidentOpen(true)}
        className="w-full p-3.5 rounded-2xl bg-gradient-to-b from-[#2a1017] to-[#1a080c] hover:from-[#3a1520] active:scale-[0.99] border border-rose-500/40 text-rose-300 flex items-center justify-center gap-2 text-xs font-bold font-mono shadow-lg transition-all"
      >
        <AlertOctagon className="w-4 h-4 text-[#ff1f48] shrink-0" />
        <span>Signaler un incident (partagé avec tout le monde)</span>
      </button>

      {!isInTransfer && (
        <button
          type="button"
          onClick={onCompleteRun}
          className="w-full py-3 rounded-2xl bg-[#121622] hover:bg-[#191f30] border border-white/10 text-slate-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all font-mono"
        >
          <Flag className="w-4 h-4 text-emerald-400" />
          <span>Terminer le trajet</span>
        </button>
      )}

      <IncidentModal isOpen={isIncidentOpen} onClose={() => setIsIncidentOpen(false)} onSubmit={onLogIncident} />
    </div>
  );
};
