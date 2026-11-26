'use client';

import React from 'react';
import { SegmentReward } from '@/domain/gamification';
import { Sparkles, Flame } from 'lucide-react';

interface XpToastProps {
  reward: SegmentReward | null;
}

export const XpToast: React.FC<XpToastProps> = ({ reward }) => {
  if (!reward) return null;

  return (
    <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-top-4 duration-200">
      <div className="bg-gradient-to-r from-violet-600/95 via-purple-600/95 to-orange-500/95 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 shadow-[0_8px_25px_rgba(139,92,246,0.55)] flex items-center gap-2.5 text-white">
        <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
        <span className="font-mono font-black text-xs">
          +{reward.xpEarned} XP
        </span>
        {reward.comboMultiplier > 1 && (
          <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-black bg-black/30 px-2 py-0.5 rounded-full">
            <Flame className="w-3 h-3 text-orange-300" />
            x{reward.comboMultiplier.toFixed(1)}
          </span>
        )}
        {reward.leveledUp && (
          <span className="text-[10px] font-black uppercase bg-emerald-500 px-2 py-0.5 rounded-full">
            RANG UP : {reward.newRankTitle} !
          </span>
        )}
      </div>
    </div>
  );
};
