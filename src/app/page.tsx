'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useIsClient } from '@/presentation/hooks/useIsClient';
import { useSpeedrun } from '@/presentation/hooks/useSpeedrun';
import { usePlayerProfile } from '@/presentation/hooks/usePlayerProfile';
import { useTheme } from '@/presentation/hooks/useTheme';
import { useCommunityFeed } from '@/presentation/hooks/useCommunityFeed';
import { useAuth } from '@/presentation/hooks/useAuth';
import { userCloudService } from '@/services/user-cloud-service';
import { AlertManager } from '@/application/alert-manager';
import { MobileAppShell } from '@/presentation/components/MobileAppShell';
import { Header } from '@/presentation/components/Header';
import { BottomTabBar, TabId } from '@/presentation/components/BottomTabBar';
import { StartRunView } from '@/presentation/components/StartRunView';
import { StatsSummaryView } from '@/presentation/components/StatsSummaryView';
import { LinesCatalogView } from '@/presentation/components/LinesCatalogView';
import { ThemeSelectorView } from '@/presentation/components/ThemeSelectorView';
import { PlayerRankCard } from '@/presentation/components/PlayerRankCard';
import { AnimatedMetroMap } from '@/presentation/components/AnimatedMetroMap';
import { CommunityStatsCard } from '@/presentation/components/CommunityStatsCard';
import { AuthGateModal } from '@/presentation/components/AuthGateModal';
import { XpToast } from '@/presentation/components/XpToast';
import { runRepository } from '@/infrastructure/storage/local-storage-run-repository';
import { Run, RunMode } from '@/domain/types';

export default function Home() {
  const isClient = useIsClient();
  const router = useRouter();
  const { profile, lastReward, refreshProfile, triggerRewardToast, toggleSound } = usePlayerProfile();
  const { stats: communityStats, isCloudConnected } = useCommunityFeed();
  const {
    user,
    authMode,
    isCloudAuthAvailable,
    continueAsGuest,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    logout,
  } = useAuth();

  const { currentRun, startNewRun, cancelRun } = useSpeedrun(reward => {
    triggerRewardToast(reward);
    refreshProfile();
  });

  const { theme, changeTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('run');
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    void AlertManager.registerServiceWorker();
  }, []);

  useEffect(() => {
    if (user?.uid) {
      void userCloudService.syncProfile(user.uid, profile);
    }
  }, [user?.uid, profile]);

  const handleStartJourney = (
    lineCode: string,
    stationName: string,
    direction?: string,
    mode: RunMode = 'speedrun'
  ) => {
    startNewRun(lineCode, stationName, direction, mode);
    router.push(mode === 'speedrun' ? '/speedrun' : '/trajet');
  };

  const handleReset = () => {
    if (confirm('Es-tu sûr de vouloir abandonner le trajet en cours ?')) {
      cancelRun();
    }
  };

  const getLastHistoryRun = (): Run | null => {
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

  const lastRun = activeTab === 'stats' ? getLastHistoryRun() : null;
  const shouldShowInitialGate = authMode === 'undecided' && !user;

  return (
    <MobileAppShell theme={theme}>
      <Header
        onReset={handleReset}
        isRunning={!!currentRun && currentRun.status === 'running'}
        soundEnabled={profile.soundEnabled}
        onToggleSound={toggleSound}
        user={user}
        onOpenAuth={() => {
          setAuthReason(null);
          setAuthModalOpen(true);
        }}
        onLogout={() => void logout()}
      />

      <XpToast reward={lastReward} />

      <main className="flex-1 p-4">
        {activeTab === 'run' && (
          <StartRunView
            onStart={handleStartJourney}
            profile={profile}
            activeRun={currentRun}
            user={user}
            onRequireAuth={reason => {
              setAuthReason(reason);
              setAuthModalOpen(true);
            }}
          />
        )}

        {activeTab === 'lines' && (
          <LinesCatalogView
            conqueredLines={profile.conqueredLineCodes}
            activeRunLineCode={activeRunLineCode !== 'TRANS' ? activeRunLineCode : undefined}
          />
        )}

        {activeTab === 'stats' && (
          <div className="flex flex-col gap-4 pb-28 pt-2">
            <CommunityStatsCard stats={communityStats} isCloudConnected={isCloudConnected} />

            {lastRun ? (
              <StatsSummaryView run={lastRun} onNewRun={() => setActiveTab('run')} />
            ) : (
              <>
                <PlayerRankCard profile={profile} />
                <AnimatedMetroMap compact conqueredLines={profile.conqueredLineCodes} />
                <div className="py-6 text-center space-y-3 bg-[#10131f] border border-white/10 rounded-3xl p-4">
                  <p className="text-xs text-slate-400">Aucun trajet personnel enregistré pour l&apos;instant.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('run')}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white font-bold text-xs shadow-lg"
                  >
                    Démarrer mon premier trajet
                  </button>
                </div>
              </>
            )}
          </div>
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

      <AuthGateModal
        isOpen={shouldShowInitialGate || authModalOpen}
        isCloudAuthAvailable={isCloudAuthAvailable}
        reasonMessage={authReason || undefined}
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailRegister={registerWithEmail}
        onContinueAsGuest={() => {
          continueAsGuest();
          setAuthModalOpen(false);
          setAuthReason(null);
        }}
        onClose={
          shouldShowInitialGate
            ? undefined
            : () => {
                setAuthModalOpen(false);
                setAuthReason(null);
              }
        }
      />
    </MobileAppShell>
  );
}
