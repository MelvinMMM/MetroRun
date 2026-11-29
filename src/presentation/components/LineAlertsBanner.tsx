'use client';

import React from 'react';
import { CommunityIncident } from '@/domain/community-types';
import { AlertTriangle, ThumbsUp } from 'lucide-react';

interface LineAlertsBannerProps {
  lineName?: string;
  alerts: CommunityIncident[];
  onConfirm: (incidentId: string) => void;
}

/** Shows active community traffic alerts on the current line with 1-tap confirmation. */
export const LineAlertsBanner: React.FC<LineAlertsBannerProps> = ({
  lineName,
  alerts,
  onConfirm,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-3 space-y-2">
      <div className="flex items-center justify-between text-xs font-bold text-rose-300">
        <span className="flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          {alerts.length} perturbation{alerts.length > 1 ? 's' : ''} signalée{alerts.length > 1 ? 's' : ''} sur la {lineName}
        </span>
      </div>
      {alerts.slice(0, 2).map(alert => (
        <div
          key={alert.id}
          className="flex items-center justify-between gap-2 bg-black/35 rounded-xl px-2.5 py-2 text-[11px]"
        >
          <div className="min-w-0">
            <span className="font-bold text-white block truncate">{alert.stationName}</span>
            <span className="text-rose-200/80 block truncate">
              {alert.categoryLabel} (+{alert.estimatedDelayMinutes} min)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onConfirm(alert.id)}
            className="shrink-0 px-2 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 font-mono text-[10px] font-bold flex items-center gap-1"
          >
            <ThumbsUp className="w-3 h-3" /> {alert.confirmations}
          </button>
        </div>
      ))}
    </div>
  );
};
