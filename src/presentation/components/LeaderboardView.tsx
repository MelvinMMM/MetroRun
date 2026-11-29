'use client';

import React, { useState, useMemo } from 'react';
import { useLeaderboard } from '@/presentation/hooks/useLeaderboard';
import { useAuth } from '@/presentation/hooks/useAuth';
import { ChronoEngine } from '@/application/chrono-engine';
import { Trophy, Radio, Lock, Zap, Clock, Flame } from 'lucide-react';

interface LeaderboardViewProps {
  onRequireAuth: (reason: string) => void;
}

/** Speedrun-only community leaderboard; score submission requires an authenticated account. */
export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ onRequireAuth }) => {
  const { entries, isCloudConnected } = useLeaderboard();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'grand_chelem'>('all');

  const filteredEntries = useMemo(() => {
    if (filter === 'grand_chelem') {
      return entries.filter(e => e.isGrandChelem);
    }
    return entries;
  }, [entries, filter]);

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            Classement Speedrun
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Records chronométrés du défi Métro & RER (Mode Speedrun uniquement).
          </p>
        </div>

        <span
          className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold flex items-center gap-1 border ${
            isCloudConnected
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
          }`}
        >
          <Radio className="w-2.5 h-2.5" />
          {isCloudConnected ? 'LIVE' : 'LOCAL'}
        </span>
      </div>

      {!user && (
        <div className="bg-gradient-to-r from-violet-950/60 to-orange-950/40 border border-orange-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-4 h-4 text-orange-400 shrink-0" />
            <p className="text-xs text-slate-200">
              <strong>Compte requis</strong> pour publier ton temps et ton pseudo au classement officiel.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRequireAuth('Connecte-toi pour enregistrer tes temps Speedrun dans le classement officiel.')}
            className="shrink-0 px-3 py-1.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-[11px] font-bold"
          >
            Connexion
          </button>
        </div>
      )}

      {/* Filtre Tout vs Grand Chelem complet */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0e111c] border border-white/10">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            filter === 'all'
              ? 'bg-gradient-to-r from-violet-600 to-orange-500 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Tous ({entries.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setFilter('grand_chelem')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            filter === 'grand_chelem'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Grand Chelem (19+)</span>
        </button>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-6 text-center space-y-2">
          <Trophy className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-white">Aucun chrono enregistré pour l&apos;instant</p>
          <p className="text-xs text-slate-400">
            Lance un défi en Mode Speedrun avec un compte connecté pour inaugurer le podium !
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredEntries.map((entry, idx) => {
            const rank = idx + 1;
            const isMe = user?.uid === entry.authorId;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

            return (
              <div
                key={entry.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  isMe
                    ? 'bg-gradient-to-r from-violet-600/20 to-orange-500/15 border-orange-500/60 shadow-lg'
                    : 'bg-[#10131f] border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center text-sm font-mono font-black text-amber-300 shrink-0">
                    {medal}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white truncate">
                        {entry.playerName}
                      </span>
                      {isMe && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-orange-500/25 text-orange-300 border border-orange-500/40">
                          MOI
                        </span>
                      )}
                      {entry.isGrandChelem && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          CHELEM
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 block truncate">
                      {entry.linesCompletedCount}/21 lignes • {entry.stationsCount} arrêts
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono">
                  <span className="text-sm font-black text-orange-400 flex items-center justify-end gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {ChronoEngine.formatDuration(entry.durationMs, true)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
