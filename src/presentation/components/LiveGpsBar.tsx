'use client';

import React from 'react';
import { TrackingStatus } from '@/presentation/hooks/useLiveStationTracking';
import { Bell, BellOff, LocateFixed, Navigation, Radio, WifiOff } from 'lucide-react';

interface LiveGpsBarProps {
  gpsEnabled: boolean;
  notifEnabled: boolean;
  status: TrackingStatus;
  accuracyMeters: number | null;
  detectedStation: { stationName: string; distanceMeters: number } | null;
  estimatedStops: number;
  currentStationName?: string;
  onToggleGps: () => void;
  onToggleNotif: () => void;
  onSelectDetectedStation?: (stationName: string) => void;
}

/** Displays live GPS / underground fallback status, notification toggle, and 1-tap detected station validation. */
export const LiveGpsBar: React.FC<LiveGpsBarProps> = ({
  gpsEnabled,
  notifEnabled,
  status,
  accuracyMeters,
  detectedStation,
  estimatedStops,
  currentStationName,
  onToggleGps,
  onToggleNotif,
  onSelectDetectedStation,
}) => {
  const statusConfig = {
    disabled: { text: 'GPS désactivé', color: 'text-slate-400', Icon: WifiOff },
    searching: { text: 'Recherche GPS...', color: 'text-violet-300', Icon: Radio },
    gps_locked: {
      text: `GPS actif${accuracyMeters ? ` (±${accuracyMeters}m)` : ''}`,
      color: 'text-emerald-300',
      Icon: LocateFixed,
    },
    tunnel_fallback: {
      text: `Tunnel / estimation (~${estimatedStops} arrêt${estimatedStops > 1 ? 's' : ''})`,
      color: 'text-amber-300',
      Icon: Navigation,
    },
    permission_denied: { text: 'Localisation refusée', color: 'text-rose-300', Icon: WifiOff },
    unsupported: { text: 'GPS non supporté', color: 'text-rose-300', Icon: WifiOff },
  }[status];

  const StatusIcon = statusConfig.Icon;
  const showDetectedChip =
    gpsEnabled &&
    detectedStation &&
    (!currentStationName ||
      detectedStation.stationName.toLowerCase() !== currentStationName.toLowerCase());

  return (
    <div className="bg-[#0d101b] border border-white/10 rounded-2xl p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <StatusIcon className={`w-4 h-4 shrink-0 ${statusConfig.color}`} />
          <div className="min-w-0">
            <span className={`text-[11px] font-mono font-bold block truncate ${statusConfig.color}`}>
              {statusConfig.text}
            </span>
            {gpsEnabled && (
              <span className="text-[9px] text-slate-500 font-mono block truncate">
                Garde la page active pour suivre les gares en direct
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleNotif}
            title={notifEnabled ? 'Désactiver notifications de gare' : 'Activer notifications de gare'}
            className={`p-1.5 rounded-xl border transition-colors ${
              notifEnabled
                ? 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                : 'bg-slate-900 text-slate-500 border-white/10'
            }`}
          >
            {notifEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleGps}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold border transition-all ${
              gpsEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-orange-500/20 text-orange-300 border-orange-500/40 hover:bg-orange-500/30'
            }`}
          >
            {gpsEnabled ? 'GPS ON' : 'Activer GPS'}
          </button>
        </div>
      </div>

      {showDetectedChip && onSelectDetectedStation && (
        <button
          type="button"
          onClick={() => onSelectDetectedStation(detectedStation.stationName)}
          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600/25 to-teal-500/20 border border-emerald-500/50 text-left flex items-center justify-between gap-2 hover:border-emerald-400 transition-all"
        >
          <span className="text-xs font-bold text-white truncate">
            📍 Gare détectée : {detectedStation.stationName}
          </span>
          <span className="text-[10px] font-mono font-bold text-emerald-300 shrink-0">
            À {detectedStation.distanceMeters}m • Sélectionner
          </span>
        </button>
      )}
    </div>
  );
};
