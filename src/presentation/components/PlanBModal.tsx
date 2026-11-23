'use client';

import React, { useState } from 'react';
import { Bus, X, Check, Footprints } from 'lucide-react';

interface PlanBModalProps {
  isOpen: boolean;
  currentStation: string;
  onClose: () => void;
  onSubmit: (mode: 'bus' | 'walk', lineOrDetails: string, destinationStation: string) => void;
}

export const PlanBModal: React.FC<PlanBModalProps> = ({
  isOpen,
  currentStation,
  onClose,
  onSubmit,
}) => {
  const [mode, setMode] = useState<'bus' | 'walk'>('bus');
  const [details, setDetails] = useState('');
  const [destStation, setDestStation] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!destStation.trim()) return;
    onSubmit(mode, details.trim() || (mode === 'bus' ? 'Bus de substitution' : 'Marche à pied'), destStation.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-blue-500/40 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-blue-400">
            <Bus className="w-5 h-5 shrink-0" />
            <h3 className="font-black text-white text-base">Plan B : Bus & Surface</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Ligne bloquée ? Bypassez la coupure depuis <span className="font-semibold text-white">{currentStation}</span> via un bus de surface ou à pied pour rejoindre la prochaine ligne.
        </p>

        {/* Type de surface */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('bus')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
              mode === 'bus'
                ? 'bg-blue-500/20 border-blue-500/60 text-blue-300'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Bus className="w-5 h-5" />
            Bus / Tramway
          </button>
          <button
            type="button"
            onClick={() => setMode('walk')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
              mode === 'walk'
                ? 'bg-blue-500/20 border-blue-500/60 text-blue-300'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <Footprints className="w-5 h-5" />
            Marche rapide
          </button>
        </div>

        {/* Ligne ou détail */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {mode === 'bus' ? 'Ligne de bus ou tram' : 'Détail itinéraire'}
          </label>
          <input
            type="text"
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder={mode === 'bus' ? 'Ex: Bus 24, Bus 69, Tram T3a...' : 'Ex: 800m à pied jusqu\'à...'}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Station d'arrivée visée */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Station de rattrapage visée
          </label>
          <input
            type="text"
            value={destStation}
            onChange={e => setDestStation(e.target.value)}
            placeholder="Ex: Gare de Lyon, Nation..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={!destStation.trim()}
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            Enclencher Plan B
          </button>
        </div>
      </div>
    </div>
  );
};
