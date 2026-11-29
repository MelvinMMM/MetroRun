'use client';

import React from 'react';
import { CommunityStats } from '@/domain/community-types';
import { ChronoEngine } from '@/application/chrono-engine';
import { LineBadge } from './LineBadge';
import { Users, AlertTriangle, Radio, Zap, Train } from 'lucide-react';

interface CommunityStatsCardProps {
  stats: CommunityStats;
  isCloudConnected: boolean;
}

/** Displays live community statistics and most impacted lines across all travelers. */
export const CommunityStatsCard: React.FC<CommunityStatsCardProps> = ({
  stats,
  isCloudConnected,
}) => {
  return (
    <div className="bg-[#10131f] border border-violet-500/30 rounded-3xl p-4 shadow-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-300">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white leading-tight">
              Données Communauté IDF
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              Trajets & alertes de tout le monde
            </span>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold flex items-center gap-1 border ${
            isCloudConnected
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
          }`}
        >
          <Radio className="w-2.5 h-2.5" />
          {isCloudConnected ? 'FIREBASE LIVE' : 'LOCAL SYNC'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono">
        <div className="bg-[#090b13] border border-white/5 rounded-2xl p-2.5">
          <span className="text-[9px] uppercase text-slate-400 flex items-center gap-1">
            <Train className="w-3 h-3 text-emerald-400" /> Normaux
          </span>
          <span className="text-base font-black text-white block mt-0.5">
            {stats.normalTrips}
          </span>
          {stats.avgNormalDurationMs > 0 && (
            <span className="text-[9px] text-slate-500">
              moy. {ChronoEngine.formatDuration(stats.avgNormalDurationMs, false)}
            </span>
          )}
        </div>

        <div className="bg-[#090b13] border border-white/5 rounded-2xl p-2.5">
          <span className="text-[9px] uppercase text-slate-400 flex items-center gap-1">
            <Zap className="w-3 h-3 text-orange-400" /> Speedruns
          </span>
          <span className="text-base font-black text-white block mt-0.5">
            {stats.speedrunTrips}
          </span>
          {stats.avgSpeedrunDurationMs > 0 && (
            <span className="text-[9px] text-slate-500">
              moy. {ChronoEngine.formatDuration(stats.avgSpeedrunDurationMs, false)}
            </span>
          )}
        </div>

        <div className="bg-[#090b13] border border-white/5 rounded-2xl p-2.5">
          <span className="text-[9px] uppercase text-slate-400 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-400" /> Alertes
          </span>
          <span className="text-base font-black text-rose-400 block mt-0.5">
            {stats.activeIncidentsCount}
          </span>
          <span className="text-[9px] text-slate-500">actives (6h)</span>
        </div>
      </div>

      {stats.topImpactedLines.length > 0 && (
        <div className="pt-1 border-t border-white/5 flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-slate-400 shrink-0">
            Lignes signalées :
          </span>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {stats.topImpactedLines.map(item => (
              <div
                key={item.lineCode}
                className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 rounded-full px-1.5 py-0.5"
              >
                <LineBadge code={item.lineCode} size="sm" />
                <span className="text-[10px] font-mono font-bold text-rose-300">
                  ×{item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
