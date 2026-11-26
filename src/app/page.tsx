'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { useSpeedrun } from '@/presentation/hooks/useSpeedrun';
import { usePlayerProfile } from '@/presentation/hooks/usePlayerProfile';
import { useTheme } from '@/presentation/hooks/useTheme';
import { Header } from '@/presentation/components/Header';
import { IosStatusBar } from '@/presentation/components/IosStatusBar';
import { BottomTabBar, TabId } from '@/presentation/components/BottomTabBar';
import { StartRunView } from '@/presentation/components/StartRunView';
import { ActiveRunView } from '@/presentation/components/ActiveRunView';
import { StatsSummaryView } from '@/presentation/components/StatsSummaryView';
import { LinesCatalogView } from '@/presentation/components/LinesCatalogView';
import { ThemeSelectorView } from '@/presentation/components/ThemeSelectorView';
import { PlayerRankCard } from '@/presentation/components/PlayerRankCard';
import { AnimatedMetroMap } from '@/presentation/components/AnimatedMetroMap';
import { XpToast } from '@/presentation/components/XpToast';
import { runRepository } from '@/infrastructure/storage/local-storage-run-repository';
import { Run } from '@/domain/types';

const emptySubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

export default function Home() {
  const isClient = useIsClient();
  const { profile, lastReward, refreshProfile, triggerRewardToast, toggleSound } = usePlayerProfile();

  const {
    currentRun,
    startNewRun,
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

  const { theme, changeTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('run');
  const [finishedRun, setFinishedRun] = useState<Run | null>(null);

  const handleComplete = () => {
    const final = completeRun();
    refreshProfile();
    if (final) {
      setFinishedRun(final);
      setActiveTab('stats');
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
    setActiveTab('run');
  };

  const getStatsRun = (): Run | null => {
    if (finishedRun) return finishedRun;
    if (currentRun) return currentRun;
    const history = runRepository.getHistory();
    return history.length > 0 ? history[0] : null;
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  const activeRunLineCode = currentRun?.status === 'running'
    ? currentRun.segments[currentRun.segments.length - 1]?.lineCode
    : undefined;

  const themeContainerClasses = {
    dark: 'bg-[#000000] text-slate-100',
    violet_orange: 'bg-[#0b0518] text-slate-100',
    light: 'bg-[#f4f6fb] text-slate-900',
  }[theme];

  const themeInnerClasses = {
    dark: 'bg-[#07090e] border-white/10 shadow-[0_0_60px_rgba(0,0,0,0.9)]',
    violet_orange: 'bg-[#100922] border-violet-500/20 shadow-[0_0_60px_rgba(139,92,246,0.3)]',
    light: 'bg-[#ffffff] border-black/10 shadow-[0_10px_40px_rgba(0,0,0,0.08)] text-slate-900',
  }[theme];

  return (
    <div className={`min-h-screen flex flex-col items-center selection:bg-orange-500 selection:text-white transition-colors duration-300 ${themeContainerClasses}`}>
      <div className={`w-full max-w-md min-h-screen flex flex-col border-x transition-colors duration-300 relative ${themeInnerClasses}`}>
        <IosStatusBar />

        <Header
          onReset={handleReset}
          isRunning={!!currentRun && currentRun.status === 'running'}
          soundEnabled={profile.soundEnabled}
          onToggleSound={toggleSound}
        />

        <XpToast reward={lastReward} />

        <main className="flex-1 p-4">
          {activeTab === 'run' && (
            finishedRun ? (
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
              <StartRunView onStart={startNewRun} profile={profile} />
            )
          )}

          {activeTab === 'lines' && (
            <LinesCatalogView
              conqueredLines={profile.conqueredLineCodes}
              activeRunLineCode={activeRunLineCode !== 'TRANS' ? activeRunLineCode : undefined}
            />
          )}

          {activeTab === 'stats' && (
            getStatsRun() ? (
              <StatsSummaryView run={getStatsRun()!} onNewRun={handleNewRunFromStats} />
            ) : (
              <div className="flex flex-col gap-4 pb-28 pt-2">
                <PlayerRankCard profile={profile} />
                <AnimatedMetroMap compact conqueredLines={profile.conqueredLineCodes} />
                <div className="py-6 text-center space-y-3 bg-[#10131f] border border-white/10 rounded-3xl p-4">
                  <p className="text-xs text-slate-400">Aucune course enregistrée pour l&apos;instant.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('run')}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white font-bold text-xs shadow-lg"
                  >
                    Lancer mon premier run
                  </button>
                </div>
              </div>
            )
          )}

          {activeTab === 'theme' && (
            <ThemeSelectorView currentTheme={theme} onSelectTheme={changeTheme} />
          )}
        </main>

        <BottomTabBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isRunning={!!currentRun && currentRun.status === 'running'}
        />
      </div>
    </div>
  );
}
