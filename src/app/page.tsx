'use client';

import React, { useState } from 'react';
import { useSpeedrun } from '@/presentation/hooks/useSpeedrun';
import { Header } from '@/presentation/components/Header';
import { StartRunView } from '@/presentation/components/StartRunView';
import { ActiveRunView } from '@/presentation/components/ActiveRunView';
import { StatsSummaryView } from '@/presentation/components/StatsSummaryView';
import { Run } from '@/domain/types';

export default function Home() {
  const {
    isInitialized,
    currentRun,
    startNewRun,
    validateStationArrival,
    boardNextLine,
    retroAdjustCurrentSegment,
    logIncident,
    completeRun,
    cancelRun,
  } = useSpeedrun();

  const [finishedRun, setFinishedRun] = useState<Run | null>(null);

  const handleComplete = () => {
    const final = completeRun();
    if (final) {
      setFinishedRun(final);
    }
  };

  const handleReset = () => {
    if (confirm('Es-tu sûr de vouloir abandonner le run en cours ?')) {
      cancelRun();
      setFinishedRun(null);
    }
  };

  const handleNewRunFromStats = () => {
    setFinishedRun(null);
    cancelRun();
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen flex flex-col bg-slate-950 border-x border-slate-900 shadow-2xl relative">
        <Header onReset={handleReset} isRunning={!!currentRun && currentRun.status === 'running'} />

        <main className="flex-1 p-4">
          {finishedRun ? (
            <StatsSummaryView run={finishedRun} onNewRun={handleNewRunFromStats} />
          ) : currentRun && currentRun.status === 'running' ? (
            <ActiveRunView
              run={currentRun}
              onValidateArrival={validateStationArrival}
              onBoardNextLine={boardNextLine}
              onRetroAdjust={retroAdjustCurrentSegment}
              onLogIncident={logIncident}
              onCompleteRun={handleComplete}
            />
          ) : (
            <StartRunView onStart={startNewRun} />
          )}
        </main>
      </div>
    </div>
  );
}
