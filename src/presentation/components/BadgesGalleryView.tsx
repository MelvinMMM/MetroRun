'use client';

import React from 'react';
import { ALL_BADGES } from '@/domain/badges';
import { Badge } from '@/domain/badges';
import { Award, Lock } from 'lucide-react';

interface BadgesGalleryViewProps {
  unlockedBadges: Badge[];
}

export const BadgesGalleryView: React.FC<BadgesGalleryViewProps> = ({
  unlockedBadges,
}) => {
  const unlockedMap = new Set(unlockedBadges.map(b => b.id));

  return (
    <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-wider">
            Trophées & Badges ({unlockedMap.size}/{ALL_BADGES.length})
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {ALL_BADGES.map(b => {
          const isUnlocked = unlockedMap.has(b.id);

          return (
            <div
              key={b.id}
              className={`p-3 rounded-2xl border transition-all flex flex-col justify-between ${
                isUnlocked
                  ? 'bg-gradient-to-br from-[#1a132e] to-[#241710] border-orange-500/40 shadow-sm'
                  : 'bg-[#090b13] border-white/5 opacity-40'
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl">{b.icon}</span>
                {isUnlocked ? (
                  <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                    DÉBLOQUÉ
                  </span>
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                )}
              </div>

              <div className="mt-2">
                <h4 className="text-xs font-bold text-white leading-tight">{b.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{b.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
