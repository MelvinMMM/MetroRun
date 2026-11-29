'use client';

import React from 'react';
import Link from 'next/link';
import { useIsClient } from '@/presentation/hooks/useIsClient';
import { useTheme } from '@/presentation/hooks/useTheme';
import { MobileAppShell } from '@/presentation/components/MobileAppShell';
import { SettingsView } from '@/presentation/components/SettingsView';
import { ArrowLeft, Settings } from 'lucide-react';

/** Dedicated Account & Settings page (/parametres). */
export default function SettingsPage() {
  const isClient = useIsClient();
  const { theme, changeTheme } = useTheme();

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <MobileAppShell theme={theme}>
      <header className="sticky top-0 z-40 w-full bg-[#07090e]/95 backdrop-blur-md border-b border-violet-900/40 px-4 py-3 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-mono font-bold text-slate-200 flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour
        </Link>

        <span className="inline-flex items-center gap-1.5 text-xs font-black text-white">
          <Settings className="w-4 h-4 text-orange-400" />
          Compte & Paramètres
        </span>

        <div className="w-16" />
      </header>

      <main className="flex-1 p-4">
        <SettingsView currentTheme={theme} onSelectTheme={changeTheme} />
      </main>
    </MobileAppShell>
  );
}
