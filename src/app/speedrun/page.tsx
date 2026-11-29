'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Run } from '@/domain/types';
import { useIsClient } from '@/presentation/hooks/useIsClient';
import { useTheme } from '@/presentation/hooks/useTheme';
import { usePlayerProfile } from '@/presentation/hooks/usePlayerProfile';
import { useSpeedrun } from '@/presentation/hooks/useSpeedrun';
import { MobileAppShell } from '@/presentation/components/MobileAppShell';
import { ActiveRunView } from '@/presentation/components/ActiveRunView';
import { StatsSummaryView } from '@/presentation/components/StatsSummaryView';
import { AnimatedMetroMap } from '@/presentation/components/AnimatedMetroMap';
import { XpToast } from '@/presentation/components/XpToast';
import { ArrowLeft, Map as MapIcon, RotateCcw, Zap } from 'lucide-react';

/** Dedicated full-page cockpit for an active Speedrun session. */
export default function SpeedrunPage() {
  const isClient = useIsClient();
  const router = useRouter();
  const { theme } = useTheme();
  const { lastReward, refreshProfile, triggerRewardToast } = usePlayerProfile();
  const {
    currentRun,
    validateStationArrival,
    boardNextLine,
    retroAdjustCurrentSegment,
    logIncident,
    completeRun,
    cancelRun,
  } = useSpeedrun(reward => {
    triggerRewardToast(reward);
    refreshProfile();
  });

  const [finishedRun, setFinishedRun] = useState<Run | null>(null);
  const [showMap, setShowMap] = useState(false);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  const isSpeedrunActive = currentRun?.status === 'running' && currentRun.mode !== 'normal';

  const handleComplete = () => {
    const final = completeRun();
    refreshProfile();
    if (final) setFinishedRun(final);
  };

  const handleAbandon = () => {
    if (confirm('Abandonner le speedrun en cours ?')) {
      cancelRun();
      router.push('/');
    }
  };

  const trainLines = currentRun
    ? Array.from(new Set(currentRun.segments.filter(s => s.mode !== 'transfer').map(s => s.lineCode)))
    : [];
  const visitedStations = currentRun
    ? Array.from(new Set(currentRun.segments.flatMap(s => [s.fromStation, s.toStation]).filter(Boolean)))
    : [];
  const currentSeg = currentRun?.segments[currentRun.segments.length - 1];

  return (
    <MobileAppShell theme={theme}>
      <header className="sticky top-0 z-40 w-full bg-[#07090e]/95 backdrop-blur-md border-b border-orange-500/30 px-4 py-3 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-mono font-bold text-slate-200 flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Accueil
        </Link>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-gradient-to-r from-violet-600/30 to-orange-500/30 text-orange-300 border border-orange-500/40">
          <Zap className="w-3 h-3" /> SPEEDRUN
        </span>

        <div className="flex items-center gap-1.5">
          {isSpeedrunActive && (
            <>
              <button
                type="button"
                onClick={() => setShowMap(v => !v)}
                className={`p-2 rounded-xl border transition-colors ${
                  showMap
                    ? 'bg-violet-600 text-white border-violet-400'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                }`}
                title="Afficher le Plan 2.5D & Incidents"
              >
                <MapIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleAbandon}
                className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800"
                title="Abandonner le speedrun"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </header>

      <XpToast reward={lastReward} />

      <main className="flex-1 p-4 space-y-4">
        {finishedRun ? (
          <StatsSummaryView run={finishedRun} onNewRun={() => router.push('/')} />
        ) : isSpeedrunActive && currentRun ? (
          <>
            {showMap && (
              <AnimatedMetroMap
                compact
                conqueredLines={trainLines}
                activeLineCode={currentSeg?.mode !== 'transfer' ? currentSeg?.lineCode : undefined}
                visitedStationNames={visitedStations}
                currentStationName={currentSeg?.fromStation}
              />
            )}
            <ActiveRunView
              run={currentRun}
              onValidateArrival={validateStationArrival}
              onBoardNextLine={boardNextLine}
              onRetroAdjust={retroAdjustCurrentSegment}
              onLogIncident={logIncident}
              onCompleteRun={handleComplete}
            />
          </>
        ) : (
          <div className="bg-[#10131f] border border-white/10 rounded-3xl p-6 text-center space-y-3 mt-6">
            <Zap className="w-8 h-8 text-orange-400 mx-auto" />
            <h2 className="text-lg font-black text-white">Aucun speedrun actif</h2>
            <p className="text-xs text-slate-400">
              Choisis ta ligne de départ et ton sens depuis l&apos;accueil pour lancer un speedrun.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white text-xs font-bold shadow-lg"
            >
              Configurer mon départ
            </Link>
          </div>
        )}
      </main>
    </MobileAppShell>
  );
}
