'use client';

import React from 'react';
import { CommunityIncident } from '@/domain/community-types';
import { LineBadge } from './LineBadge';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LocateFixed,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';

interface IncidentDetailCardProps {
  incidents: CommunityIncident[];
  selectedIncident: CommunityIncident;
  currentUserId?: string;
  onSelectIncident: (incident: CommunityIncident) => void;
  onConfirm: (incidentId: string) => void;
  onResolve?: (incidentId: string) => void;
  onDelete?: (incidentId: string) => void;
  onRequireAuth?: () => void;
  onClose: () => void;
}

function formatTimeAgo(timestampMs: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return "à l'instant";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `il y a ${mins} min`;
  return `il y a ${Math.floor(mins / 60)} h`;
}

/** Displays details of a selected community incident pin on the 2.5D map with auth-protected actions. */
export const IncidentDetailCard: React.FC<IncidentDetailCardProps> = ({
  incidents,
  selectedIncident,
  currentUserId,
  onSelectIncident,
  onConfirm,
  onResolve,
  onDelete,
  onRequireAuth,
  onClose,
}) => {
  const currentIndex = incidents.findIndex(i => i.id === selectedIncident.id);
  const hasMultiple = incidents.length > 1;
  const alreadyConfirmed = Boolean(
    currentUserId && selectedIncident.confirmedBy?.includes(currentUserId)
  );
  const isAuthor = Boolean(currentUserId && selectedIncident.authorId === currentUserId);

  const stepIncident = (delta: -1 | 1) => {
    if (!hasMultiple) return;
    const baseIdx = currentIndex === -1 ? 0 : currentIndex;
    onSelectIncident(incidents[(baseIdx + delta + incidents.length) % incidents.length]);
  };

  return (
    <div className="border-t border-rose-500/30 bg-[#130b14] p-3 space-y-2 z-20">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <LineBadge code={selectedIncident.lineCode} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="text-xs font-black text-white truncate">
                {selectedIncident.stationName}
              </span>
              {selectedIncident.gpsVerified && (
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5 shrink-0">
                  <LocateFixed className="w-2.5 h-2.5" /> GPS
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono text-rose-300/90 block truncate">
              {selectedIncident.categoryLabel}
              {selectedIncident.direction ? ` • Dir. ${selectedIncident.direction}` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={() => stepIncident(-1)}
                aria-label="Incident précédent"
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-slate-400 px-0.5">
                {currentIndex + 1}/{incidents.length}
              </span>
              <button
                type="button"
                onClick={() => stepIncident(1)}
                aria-label="Incident suivant"
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le détail incident"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {selectedIncident.comment && (
        <p className="text-[11px] text-slate-200 bg-black/35 border border-white/5 rounded-xl px-2.5 py-1.5 italic">
          &ldquo;{selectedIncident.comment}&rdquo;
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <div className="flex items-center gap-2 text-slate-400">
          <span className="flex items-center gap-1 text-rose-300 font-bold">
            <Clock className="w-3 h-3" />+{selectedIncident.estimatedDelayMinutes} min
          </span>
          <span>• {formatTimeAgo(selectedIncident.createdAtMs)}</span>
          {selectedIncident.authorName && (
            <span className="text-slate-300">par {selectedIncident.authorName}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {currentUserId ? (
            <>
              <button
                type="button"
                disabled={alreadyConfirmed}
                onClick={() => onConfirm(selectedIncident.id)}
                className="px-2.5 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-60 border border-rose-500/50 text-rose-200 font-bold flex items-center gap-1 active:scale-95 transition-all"
              >
                <ThumbsUp className="w-3 h-3" />
                <span>{alreadyConfirmed ? 'Confirmé' : 'Confirmer'} ({selectedIncident.confirmations})</span>
              </button>

              {onResolve && (
                <button
                  type="button"
                  onClick={() => onResolve(selectedIncident.id)}
                  title="Signaler que le trafic a repris"
                  className="px-2 py-1 rounded-full bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3" /> Repris
                </button>
              )}

              {isAuthor && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(selectedIncident.id)}
                  title="Supprimer mon signalement"
                  className="p-1 rounded-full bg-white/5 hover:bg-rose-500/25 text-slate-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-2.5 py-1 rounded-full bg-violet-500/20 hover:bg-violet-500/35 border border-violet-500/40 text-violet-200 font-bold"
            >
              Connexion pour confirmer ({selectedIncident.confirmations})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
