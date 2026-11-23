'use client';

import React, { useRef } from 'react';
import { Run } from '@/domain/types';
import { StatsCalculator } from '@/application/stats-calculator';
import { ChronoEngine } from '@/application/chrono-engine';
import { LineBadge } from './LineBadge';
import { X, Download, Share2, Flame } from 'lucide-react';

interface SocialShareCardModalProps {
  isOpen: boolean;
  run: Run;
  onClose: () => void;
}

export const SocialShareCardModal: React.FC<SocialShareCardModalProps> = ({
  isOpen,
  run,
  onClose,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const stats = StatsCalculator.calculate(run);
  const distinctLines = Array.from(new Set(run.segments.filter(s => s.mode !== 'transfer').map(s => s.lineCode)));

  const handleDownload = () => {
    // Dans une version complète, html2canvas ou capture DOM peut exporter l'image
    // Pour une compatibilité 100% offline sans dépendance lourde supplémentaire :
    alert('Capture prête ! Fais une capture d\'écran de cette carte pour ta story Instagram ou WhatsApp !');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between text-white px-1">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-orange-400">
            Carte Réseau Story
          </span>
          <button onClick={onClose} className="p-1 rounded-full bg-white/10 text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* La Carte Story Visuelle */}
        <div
          ref={cardRef}
          className="w-full bg-gradient-to-br from-[#12072b] via-[#090b14] to-[#1c0f05] border-2 border-orange-500/50 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center text-center space-y-4"
        >
          {/* Logo & Header Story */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/40 text-[10px] font-mono font-bold">
            <Flame className="w-3.5 h-3.5" />
            METRORUN IDF • GRAND CHELEM
          </div>

          <div>
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest block">
              Temps Officiel Homologué
            </span>
            <div className="text-4xl font-black font-mono tracking-tight text-white mt-1 drop-shadow-[0_0_15px_rgba(255,153,0,0.5)]">
              {ChronoEngine.formatDuration(stats.totalDurationMs, true)}
            </div>
          </div>

          {/* Grille de Chiffres Clés */}
          <div className="grid grid-cols-2 gap-2 w-full pt-1">
            <div className="bg-[#101322]/80 border border-white/10 rounded-2xl p-2.5">
              <span className="text-[9px] font-mono text-slate-400 uppercase">Ponctualité</span>
              <span className="text-lg font-black font-mono text-emerald-400 block">
                {stats.punctualityRatePercent}%
              </span>
            </div>
            <div className="bg-[#101322]/80 border border-white/10 rounded-2xl p-2.5">
              <span className="text-[9px] font-mono text-slate-400 uppercase">Lignes Prises</span>
              <span className="text-lg font-black font-mono text-violet-300 block">
                {distinctLines.length} lignes
              </span>
            </div>
          </div>

          {/* Lignes parcourues sous forme de puces */}
          <div className="w-full pt-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2">
              Lignes Traversées
            </span>
            <div className="flex flex-wrap justify-center gap-1.5 max-h-24 overflow-y-auto">
              {distinctLines.map(code => (
                <LineBadge key={code} code={code} size="sm" />
              ))}
            </div>
          </div>

          {/* Tampon de fin */}
          <div className="pt-2 text-[10px] font-mono text-slate-500">
            Enregistré 100% hors-ligne dans le réseau RATP / IDFM
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 py-3 rounded-full bg-gradient-to-r from-violet-600 to-orange-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
          >
            <Download className="w-4 h-4" />
            <span>Enregistrer pour Story</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Mon Speedrun Métro IDF',
                  text: `J'ai terminé le défi MetroRun en ${ChronoEngine.formatDuration(stats.totalDurationMs, true)} avec ${stats.punctualityRatePercent}% de ponctualité !`,
                  url: window.location.href,
                }).catch(() => {});
              } else {
                handleDownload();
              }
            }}
            className="p-3 rounded-full bg-slate-800 text-white border border-white/10"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
