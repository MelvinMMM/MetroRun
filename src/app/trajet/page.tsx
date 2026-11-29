'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Run } from '@/domain/types';
import { useIsClient } from '@/presentation/hooks/useIsClient';
import { useTheme } from '@/presentation/hooks/useTheme';
import { useSpeedrun } from '@/presentation/hooks/useSpeedrun';
import { useAuth } from '@/presentation/hooks/useAuth';
import { MobileAppShell } from '@/presentation/components/MobileAppShell';
import { NormalTripView } from '@/presentation/components/NormalTripView';
import { StatsSummaryView } from '@/presentation/components/StatsSummaryView';
import { AuthGateModal } from '@/presentation/components/AuthGateModal';
import { ArrowLeft, Lock, RotateCcw, Train } from 'lucide-react';

/** Dedicated full-page workspace for everyday Mode Normal commutes (account required). */
export default function NormalTripPage() {
  const isClient = useIsClient();
  const router = useRouter();
  const { theme } = useTheme();
  const {
    user,
    isCloudAuthAvailable,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    continueAsGuest,
  } = useAuth();
  const {
    currentRun,
    validateStationArrival,
    boardNextLine,
    logIncident,
    completeRun,
    cancelRun,
  } = useSpeedrun();

  const [finishedRun, setFinishedRun] = useState<Run | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  const isNormalActive = currentRun?.status === 'running' && currentRun.mode === 'normal';

  const handleComplete = () => {
    const final = completeRun();
    if (final) setFinishedRun(final);
  };

  const handleCancel = () => {
    if (confirm('Annuler le trajet en cours ?')) {
      cancelRun();
      router.push('/');
    }
  };

  return (
    <MobileAppShell theme={theme}>
      <header className="sticky top-0 z-40 w-full bg-[#07090e]/95 backdrop-blur-md border-b border-emerald-500/30 px-4 py-3 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-mono font-bold text-slate-200 flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Accueil
        </Link>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          <Train className="w-3 h-3" /> MODE NORMAL
        </span>

        {user && isNormalActive ? (
          <button
            type="button"
            onClick={handleCancel}
            className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800"
            title="Annuler le trajet"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        ) : (
          <div className="w-8" />
        )}
      </header>

      <main className="flex-1 p-4">
        {!user ? (
          <div className="bg-[#10131f] border border-amber-500/40 rounded-3xl p-6 text-center space-y-3 mt-6">
            <Lock className="w-8 h-8 text-amber-400 mx-auto" />
            <h2 className="text-lg font-black text-white">Compte requis pour le Mode Normal</h2>
            <p className="text-xs text-slate-400">
              Connecte-toi pour suivre tes trajets quotidiens, enregistrer tes favoris et publier des alertes sur la carte 2.5D.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="w-full py-2.5 px-5 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white text-xs font-bold shadow-lg"
              >
                Se connecter / Créer un compte
              </button>
              <Link href="/" className="text-xs text-slate-400 hover:text-white font-mono py-1">
                ← Retour à l&apos;accueil (Mode Speedrun Invité)
              </Link>
            </div>
          </div>
        ) : finishedRun ? (
          <StatsSummaryView run={finishedRun} onNewRun={() => router.push('/')} />
        ) : isNormalActive && currentRun ? (
          <NormalTripView
            run={currentRun}
            onValidateArrival={validateStationArrival}
            onBoardNextLine={boardNextLine}
            onLogIncident={logIncident}
            onCompleteRun={handleComplete}
          />
        ) : (
          <div className="bg-[#10131f] border border-white/10 rounded-3xl p-6 text-center space-y-3 mt-6">
            <Train className="w-8 h-8 text-emerald-400 mx-auto" />
            <h2 className="text-lg font-black text-white">Aucun trajet en cours</h2>
            <p className="text-xs text-slate-400">
              Choisis ta ligne de départ et ton sens depuis l&apos;accueil pour suivre ton trajet.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold shadow-lg"
            >
              Démarrer un trajet
            </Link>
          </div>
        )}
      </main>

      <AuthGateModal
        isOpen={authModalOpen}
        isCloudAuthAvailable={isCloudAuthAvailable}
        reasonMessage="Connecte-toi pour accéder au Mode Normal."
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailRegister={registerWithEmail}
        onContinueAsGuest={() => {
          continueAsGuest();
          setAuthModalOpen(false);
          router.push('/');
        }}
        onClose={() => setAuthModalOpen(false)}
      />
    </MobileAppShell>
  );
}
