'use client';

import React, { useState, useEffect } from 'react';
import { Run } from '@/domain/types';
import { StatsCalculator } from '@/application/stats-calculator';
import { BadgeEvaluatorService } from '@/application/badge-evaluator';
import { ChronoEngine } from '@/application/chrono-engine';
import { LineBadge } from './LineBadge';
import { PillButton } from './PillButton';
import { BadgesGalleryView } from './BadgesGalleryView';
import { SocialShareCardModal } from './SocialShareCardModal';
import { AnimatedMetroMap } from './AnimatedMetroMap';
import confetti from 'canvas-confetti';
import { Trophy, Clock, CheckCircle, AlertTriangle, Download, ArrowLeft, Zap, Shuffle, Ticket, Share2 } from 'lucide-react';

interface StatsSummaryViewProps {
  run: Run;
  onNewRun: () => void;
}

export const StatsSummaryView: React.FC<StatsSummaryViewProps> = ({
  run,
  onNewRun,
}) => {
  const stats = StatsCalculator.calculate(run);
  const isNormalMode = run.mode === 'normal';
  const unlockedBadges = isNormalMode ? [] : BadgeEvaluatorService.evaluate(run);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const runLines = Array.from(
    new Set(run.segments.filter(s => s.mode !== 'transfer').map(s => s.lineCode))
  );
  const visitedStations = Array.from(
    new Set(run.segments.flatMap(s => [s.fromStation, s.toStation]).filter(Boolean))
  );

  useEffect(() => {
    if (isNormalMode) return;
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#ff7700', '#00ff87', '#ffffff'],
      });
    } catch {
      // Ignorer si bloqué
    }
  }, [isNormalMode]);

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = StatsCalculator.generateCsvExport(run);
    downloadFile(csv, `metrorun_export_${run.id}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const json = StatsCalculator.generateJsonExport(run);
    downloadFile(json, `metrorun_export_${run.id}.json`, 'application/json');
  };

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      {/* 1. Ticket de Métro Collector & Tampon Champion */}
      <div className="bg-gradient-to-br from-[#120a21] via-[#0f111a] to-[#1a0f07] border-2 border-violet-500/40 rounded-3xl p-5 shadow-[0_15px_35px_rgba(139,92,246,0.25)] relative overflow-hidden text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
          <Ticket className="w-3.5 h-3.5" />
          {isNormalMode ? 'RÉSUMÉ TRAJET QUOTIDIEN' : 'TICKET DE FINISH COLLECTOR'}
        </div>

        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-violet-600 to-orange-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(255,153,0,0.4)]">
          <Trophy className="w-6 h-6" />
        </div>

        <h2 className="text-2xl font-black text-white tracking-tight font-sans">
          {isNormalMode ? 'Trajet Enregistré !' : 'Challenge Homologué !'}
        </h2>
        <p className="text-xs text-slate-300 max-w-xs mx-auto">
          {isNormalMode
            ? 'Tes correspondances, arrêts et éventuels incidents ont été ajoutés aux stats.'
            : 'Félicitations pour ton run dans le réseau. Voici le relevé officiel de ta performance.'}
        </p>

        {!isNormalMode && (
          <div className="flex items-center justify-center gap-2 pt-1 font-mono text-[11px]">
            <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-200 border border-violet-500/40 font-bold">
              +{run.xpEarned || 0} XP gagnés
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/40 font-bold">
              🔥 Combo Max {run.maxStreak || 0}
            </span>
          </div>
        )}
      </div>

      {/* 1b. Carte des Lignes Conquises */}
      <AnimatedMetroMap compact conqueredLines={runLines} visitedStationNames={visitedStations} />

      {/* 2. Bouton Partager ma Story Instagram */}
      <PillButton
        label="Créer ma Carte Story (Instagram / WhatsApp)"
        variant="primary"
        icon={<Share2 className="w-4 h-4" />}
        onClick={() => setIsShareOpen(true)}
      />

      {/* 3. Grille Télémétrique des Big Stats */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-400" /> Durée Totale
          </span>
          <span className="text-xl font-black font-mono text-white block mt-1 tracking-tight">
            {ChronoEngine.formatDuration(stats.totalDurationMs, true)}
          </span>
        </div>

        <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Ponctualité
          </span>
          <span className="text-xl font-black font-mono text-emerald-400 block mt-1 tracking-tight">
            {stats.punctualityRatePercent}%
          </span>
        </div>

        <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-violet-400" /> Lignes Prises
          </span>
          <span className="text-xl font-black font-mono text-violet-300 block mt-1 tracking-tight">
            {stats.linesCompletedCount} lignes
          </span>
        </div>

        <div className="bg-[#10131f] border border-white/10 rounded-2xl p-3.5 shadow-md">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <Shuffle className="w-3.5 h-3.5 text-amber-400" /> Correspondances
          </span>
          <span className="text-xl font-black font-mono text-amber-300 block mt-1 tracking-tight">
            {ChronoEngine.formatDuration(stats.totalTransferDurationMs, false)}
          </span>
        </div>
      </div>

      {/* 4. Galerie des Badges Débloqués (Mode Speedrun) */}
      {!isNormalMode && <BadgesGalleryView unlockedBadges={unlockedBadges} />}

      {/* 5. Télémétrie Détaillée par Segment */}
      <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 space-y-3 shadow-xl">
        <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">
          Feuille de Route Détaillée ({run.segments.length} segments)
        </h3>

        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {run.segments.map(seg => {
            const isTransfer = seg.mode === 'transfer';
            const realDur = seg.realDurationMs || 0;
            const deltaMs = seg.deltaMs || 0;
            const delta = ChronoEngine.formatDelta(deltaMs);

            return (
              <div
                key={seg.id}
                className="p-3 rounded-2xl bg-[#090b13] border border-white/5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <LineBadge code={seg.lineCode} color={seg.lineColor} textColor={seg.lineTextColor} size="sm" />
                  <div className="truncate">
                    <span className="font-bold text-white truncate block">
                      {isTransfer ? 'Correspondance à pied' : `${seg.fromStation} → ${seg.toStation || '...'}`}
                    </span>
                    {!isTransfer && seg.direction && (
                      <span className="text-[10px] text-slate-400 font-mono truncate block">
                        Dir. {seg.direction}
                      </span>
                    )}
                    {seg.incident && (
                      <span className="text-[10px] text-rose-400 font-semibold flex items-center gap-1 mt-0.5">
                        <AlertTriangle className="w-3 h-3" /> {seg.incident.categoryLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono ml-2">
                  <div className="font-bold text-slate-200">{ChronoEngine.formatDuration(realDur, false)}</div>
                  <div className={`text-[10px] font-bold ${delta.isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {delta.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Boutons Export Data & Nouveau Run */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-98 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-300 flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>EXPORTER CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-98 border border-violet-500/30 text-xs font-mono font-bold text-violet-300 flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-violet-400" />
            <span>EXPORTER JSON</span>
          </button>
        </div>

        <PillButton
          label="Lancer un Nouveau Speedrun"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={onNewRun}
        />
      </div>

      {/* Modale Carte Story */}
      <SocialShareCardModal
        isOpen={isShareOpen}
        run={run}
        onClose={() => setIsShareOpen(false)}
      />
    </div>
  );
};
