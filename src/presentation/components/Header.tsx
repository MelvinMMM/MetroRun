'use client';

import React from 'react';
import { AuthUser } from '@/services/auth-service';
import { Zap, RotateCcw, Volume2, VolumeX, UserCheck, LogOut, LogIn } from 'lucide-react';

interface HeaderProps {
  onReset?: () => void;
  isRunning?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  user?: AuthUser | null;
  onOpenAuth?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  isRunning,
  soundEnabled = true,
  onToggleSound,
  user,
  onOpenAuth,
  onLogout,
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
        {user ? (
          <button
            type="button"
            onClick={onLogout}
            title={`Connecté : ${user.displayName} (cliquer pour se déconnecter)`}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/30 transition-colors max-w-[115px]"
          >
            <UserCheck className="w-3 h-3 shrink-0" />
            <span className="truncate">{user.displayName}</span>
            <LogOut className="w-2.5 h-2.5 shrink-0 opacity-70" />
          </button>
        ) : (
          onOpenAuth && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-violet-500/20 text-violet-200 border border-violet-500/40 hover:bg-violet-500/30 transition-colors"
            >
              <LogIn className="w-3 h-3" />
              <span>Connexion</span>
            </button>
          )
        )}

        {onToggleSound && (
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Couper les sons arcade' : 'Activer les sons arcade'}
            className={`p-2 rounded-xl border transition-colors ${
              soundEnabled
                ? 'bg-violet-500/15 text-violet-300 border-violet-500/30 hover:bg-violet-500/25'
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        )}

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
      </div>
    </header>
  );
};
