'use client';

import React, { useState } from 'react';
import { IncidentCategory } from '@/domain/types';
import { AlertTriangle, X, Check } from 'lucide-react';

interface IncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (category: IncidentCategory, label: string, delayMin: number, comment?: string) => void;
}

const CATEGORIES: { id: IncidentCategory; label: string; defaultDelay: number; icon: string }[] = [
  { id: 'traffic_regulation', label: 'Régulation de trafic / Arrêt en tunnel', defaultDelay: 3, icon: '🛑' },
  { id: 'suspicious_package', label: 'Colis suspect / Bagage abandonné', defaultDelay: 15, icon: '🎒' },
  { id: 'passenger_illness', label: 'Malaise voyageur / Alarme tirée', defaultDelay: 10, icon: '🚑' },
  { id: 'train_fault', label: 'Panne de train / Portes bloquées', defaultDelay: 5, icon: '⚠️' },
  { id: 'missed_connection', label: 'Correspondance ratée de peu', defaultDelay: 4, icon: '🏃' },
  { id: 'crowding', label: 'Rame bondée / Impossible de monter', defaultDelay: 3, icon: '👥' },
  { id: 'other', label: 'Autre incident imprévu', defaultDelay: 5, icon: '⚡' },
];

export const IncidentModal: React.FC<IncidentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [selectedCat, setSelectedCat] = useState(CATEGORIES[0]);
  const [delayMin, setDelayMin] = useState(CATEGORIES[0].defaultDelay);
  const [comment, setComment] = useState('');

  if (!isOpen) return null;

  const handleSelectCat = (cat: typeof CATEGORIES[0]) => {
    setSelectedCat(cat);
    setDelayMin(cat.defaultDelay);
  };

  const handleConfirm = () => {
    onSubmit(selectedCat.id, selectedCat.label, delayMin, comment.trim() || undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-rose-500/30 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-rose-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h3 className="font-black text-white text-base">Signaler un Incident</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Choix rapide de l'incident */}
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {CATEGORIES.map(cat => {
            const isSelected = selectedCat.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCat(cat)}
                className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-semibold transition-all border ${
                  isSelected
                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                    : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-300'
                }`}
              >
                <span className="text-base">{cat.icon}</span>
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Retard estimé */}
        <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl border border-slate-700">
          <span className="text-xs font-medium text-slate-300">Retard estimé :</span>
          <div className="flex items-center gap-2">
            {[2, 5, 10, 15].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setDelayMin(m)}
                className={`px-2 py-1 rounded-lg text-xs font-mono font-bold ${
                  delayMin === m
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                +{m}m
              </button>
            ))}
          </div>
        </div>

        {/* Commentaire optionnel */}
        <input
          type="text"
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Détail (ex: bloqué entre deux stations)..."
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
        />

        {/* Boutons d'action */}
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
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-rose-900/40 transition-colors"
          >
            <Check className="w-4 h-4" />
            Valider l&apos;Aléa
          </button>
        </div>
      </div>
    </div>
  );
};
