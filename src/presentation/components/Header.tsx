'use client';

import React from 'react';
import Link from 'next/link';
import { AuthUser } from '@/services/auth-service';
import { Zap, RotateCcw, Settings, UserCheck, User } from 'lucide-react';

interface HeaderProps {
  onReset?: () => void;
  isRunning?: boolean;
  user?: AuthUser | null;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  isRunning,
  user,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#07090e]/95 backdrop-blur-md border-b border-violet-900/40 px-4 py-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-orange-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.4)] border border-violet-400/30 shrink-0">
          <Zap className="w-5 h-5 fill-current" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1.5 font-sans">
            METRORUN <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-orange-500/20 text-orange-400 border border-orange-500/30">IDF</span>
          </h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider truncate">PARIS TRANSIT SPEEDRUN</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isRunning && onReset && (
          <button
            type="button"
            onClick={onReset}
            title="Réinitialiser le trajet"
            className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}

        <Link
          href="/parametres"
          title="Compte & Paramètres"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-mono font-bold border transition-all max-w-[155px] ${
            user
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
              : 'bg-violet-500/20 text-violet-200 border-violet-500/40 hover:bg-violet-500/30'
          }`}
        >
          {user ? (
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <User className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="truncate">{user ? user.displayName : 'Compte'}</span>
          <Settings className="w-3.5 h-3.5 shrink-0 opacity-85" />
        </Link>
      </div>
    </header>
  );
};
