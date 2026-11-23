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
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#040508] text-slate-100 flex flex-col items-center selection:bg-orange-500 selection:text-white">
      <div className="w-full max-w-md min-h-screen flex flex-col bg-[#07090e] border-x border-violet-950/40 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative">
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
