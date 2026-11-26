'use client';

import React from 'react';
import { PlayerProfile } from '@/domain/gamification';
import { GamificationEngine } from '@/application/gamification-engine';
import { Flame, MapPin } from 'lucide-react';

interface PlayerRankCardProps {
  profile: PlayerProfile;
}

export const PlayerRankCard: React.FC<PlayerRankCardProps> = ({ profile }) => {
  const rankInfo = GamificationEngine.getRankForXp(profile.totalXp);

  return (
    <div className="w-full bg-gradient-to-r from-[#140e29] via-[#10131f] to-[#21130b] border border-violet-700/40 rounded-3xl p-4 shadow-xl space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-black/40 border border-orange-500/40 flex items-center justify-center text-xl shadow-inner">
            {rankInfo.current.badgeIcon}
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400 block">
              Rang {rankInfo.current.level}
            </span>
            <h3 className="text-sm font-black text-white leading-tight">
              {rankInfo.current.title}
            </h3>
          </div>
        </div>

        <div className="text-right font-mono">
          <span className="text-sm font-black text-violet-300 block">
            {profile.totalXp} XP
          </span>
          {rankInfo.next && (
            <span className="text-[9px] text-slate-400">
              Prochain : {rankInfo.next.minXp} XP
            </span>
          )}
        </div>
      </div>

      {/* Barre d'XP */}
      <div className="w-full h-2 rounded-full bg-black/50 border border-white/10 overflow-hidden p-0.5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-orange-500 transition-all duration-500"
          style={{ width: `${rankInfo.progressPercent}%` }}
        />
      </div>

      {/* Mini stats à vie */}
      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-0.5">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-emerald-400" />
          <strong className="text-white">{profile.conqueredLineCodes.length}/21</strong> lignes conquises
        </span>
        <span className="flex items-center gap-1">
          <Flame className="w-3 h-3 text-orange-400" />
          Meilleur combo : <strong className="text-white">{profile.bestStreak}</strong>
        </span>
      </div>
    </div>
  );
};
