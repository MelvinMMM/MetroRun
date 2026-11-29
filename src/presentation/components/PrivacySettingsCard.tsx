'use client';

import React from 'react';
import { Shield, Trash2 } from 'lucide-react';

interface PrivacySettingsCardProps {
  onClearLocalData: () => void;
}

/** Privacy policy summary and local cache reset action in Settings. */
export const PrivacySettingsCard: React.FC<PrivacySettingsCardProps> = ({
  onClearLocalData,
}) => {
  return (
    <section className="bg-[#10131f] border border-white/10 rounded-3xl p-4 space-y-3 shadow-xl">
      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
        <Shield className="w-3.5 h-3.5" /> Confidentialité & Données
      </span>

      <div className="text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
        <p>• <strong>Position GPS</strong> : utilisée localement sur ton appareil pour détecter la gare la plus proche. Aucune trace GPS continue n&apos;est stockée en base.</p>
        <p>• <strong>Données publiques</strong> : seuls tes signalements d&apos;incidents (gare, ligne, retard) et tes scores Speedrun (sous ton pseudo) sont visibles par la communauté.</p>
        <p>• <strong>Données privées</strong> : tes favoris et ton historique personnel restent isolés sous ton identifiant utilisateur (`users/{'{uid}'}`).</p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <span className="text-[10px] font-mono text-slate-500">MetroRun IDF • v1.0</span>
        <button
          type="button"
          onClick={onClearLocalData}
          className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[11px] font-mono font-bold flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Effacer le cache local
        </button>
      </div>
    </section>
  );
};
