'use client';

import React, { useEffect } from 'react';
import { Run } from '@/domain/types';
import { StatsCalculator } from '@/application/stats-calculator';
import { ChronoEngine } from '@/application/chrono-engine';
import { LineBadge } from './LineBadge';
import confetti from 'canvas-confetti';
import { Trophy, Clock, CheckCircle, AlertTriangle, Download, ArrowLeft, Zap, Shuffle } from 'lucide-react';

interface StatsSummaryViewProps {
  run: Run;
  onNewRun: () => void;
}

export const StatsSummaryView: React.FC<StatsSummaryViewProps> = ({
  run,
  onNewRun,
}) => {
  const stats = StatsCalculator.calculate(run);

  useEffect(() => {
    // Déclenchement de confettis festifs
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignorer si bloqué par l'environnement
    }
  }, []);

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
    <div className="flex flex-col gap-4 pb-20">
      {/* 1. Carte Trophée & Titre */}
      <div className="bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-5 text-center shadow-xl space-y-2">
        <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
          <Trophy className="w-6 h-6 text-emerald-400" />
        </div>
        <h2 className="text-xl font-black text-white">Challenge Terminé !</h2>
        <p className="text-xs text-slate-300">
          Super run dans le réseau francilien. Voici le rapport complet de tes données.
        </p>
      </div>

      {/* 2. Grille des Big Stats */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <Clock className="w-3 h-3 text-emerald-400" /> Durée Totale
          </span>
          <span className="text-lg font-black font-mono text-white block mt-1">
            {ChronoEngine.formatDuration(stats.totalDurationMs, true)}
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" /> Ponctualité
          </span>
          <span className="text-lg font-black font-mono text-emerald-400 block mt-1">
            {stats.punctualityRatePercent}%
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <Zap className="w-3 h-3 text-blue-400" /> Rames Prises
          </span>
          <span className="text-lg font-black font-mono text-blue-300 block mt-1">
            {stats.linesCompletedCount} lignes
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <Shuffle className="w-3 h-3 text-purple-400" /> Correspondances
          </span>
          <span className="text-lg font-black font-mono text-purple-300 block mt-1">
            {ChronoEngine.formatDuration(stats.totalTransferDurationMs, false)}
          </span>
        </div>
      </div>

      {/* 3. Splits & Segments Déroulés */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Détail des Lignes & Segments ({run.segments.length})
        </h3>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {run.segments.map(seg => {
            const isTransfer = seg.mode === 'transfer';
            const realDur = seg.realDurationMs || 0;
            const deltaMs = seg.deltaMs || 0;
            const delta = ChronoEngine.formatDelta(deltaMs);

            return (
              <div
                key={seg.id}
                className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <LineBadge
                    code={seg.lineCode}
                    color={seg.lineColor}
                    textColor={seg.lineTextColor}
                    size="sm"
                  />
                  <div className="truncate">
                    <span className="font-bold text-white truncate block">
                      {isTransfer ? 'Correspondance' : `${seg.fromStation} → ${seg.toStation || '...'}`}
                    </span>
                    {seg.incident && (
                      <span className="text-[10px] text-rose-400 font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> {seg.incident.categoryLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono ml-2">
                  <div className="font-bold text-slate-200">
                    {ChronoEngine.formatDuration(realDur, false)}
                  </div>
                  <div className={`text-[10px] font-semibold ${delta.isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {delta.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Boutons Export Big Stats & Nouveau Run */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-98 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Exporter CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-98 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-blue-400" />
            <span>Exporter JSON</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNewRun}
          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lancer un Nouveau Speedrun</span>
        </button>
      </div>
    </div>
  );
};
