'use client';

import React, { useState } from 'react';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { matchesStationQuery } from '@/domain/text-utils';
import { IncidentCategory } from '@/domain/types';
import { SoundEngine } from '@/application/sound-engine';
import { useCommunityFeed } from '@/presentation/hooks/useCommunityFeed';
import { useAuth } from '@/presentation/hooks/useAuth';
import { StoryLineCarousel } from './StoryLineCarousel';
import { AnimatedMetroMap } from './AnimatedMetroMap';
import { LineBadge } from './LineBadge';
import { IncidentModal } from './IncidentModal';
import { AuthGateModal } from './AuthGateModal';
import { Search, MapPin, ChevronRight, AlertTriangle } from 'lucide-react';

interface LinesCatalogViewProps {
  conqueredLines?: string[];
  activeRunLineCode?: string;
}

export const LinesCatalogView: React.FC<LinesCatalogViewProps> = ({
  conqueredLines = [],
  activeRunLineCode,
}) => {
  const lines = transitRepository.getAllLines();
  const [selectedLineCode, setSelectedLineCode] = useState<string>(activeRunLineCode || '1');
  const [search, setSearch] = useState('');
  const [reportStation, setReportStation] = useState<string | null>(null);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const { reportIncident } = useCommunityFeed();
  const { user, isCloudAuthAvailable, signInWithGoogle, signInWithEmail, registerWithEmail, continueAsGuest } = useAuth();

  const activeLine = transitRepository.getLineByCode(selectedLineCode);
  const stations = activeLine ? activeLine.stations : [];

  const filteredStations = stations.filter(s =>
    matchesStationQuery(s.name, search)
  );

  const handleSelectLine = (code: string) => {
    SoundEngine.playTap();
    setSelectedLineCode(code);
  };

  const handleOpenReport = (stationName: string) => {
    if (!user) {
      setAuthPromptOpen(true);
      return;
    }
    setReportStation(stationName);
  };

  const handleReportSubmit = (
    category: IncidentCategory,
    label: string,
    delayMin: number,
    comment?: string
  ) => {
    if (!reportStation || !activeLine || !user) return;
    void reportIncident({
      authorId: user.uid,
      authorName: user.displayName,
      lineCode: activeLine.code,
      stationName: reportStation,
      category,
      categoryLabel: label,
      estimatedDelayMinutes: delayMin,
      comment,
      sourceMode: 'normal',
    });
    setReportStation(null);
  };

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      {/* En-tête de page type iOS */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          Carte & Lignes IDF
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Illumine les 21 lignes officielles au fil de tes conquêtes.
        </p>
      </div>

      {/* Carte Vectorielle Animée 2.5D ("Territoire Conquis") */}
      <AnimatedMetroMap
        conqueredLines={conqueredLines}
        activeLineCode={activeRunLineCode}
        selectedLineCode={selectedLineCode}
        onSelectLine={handleSelectLine}
      />

      {/* Carrousel Story des Lignes */}
      <StoryLineCarousel
        lines={lines}
        selectedLineCode={selectedLineCode}
        onSelectLine={handleSelectLine}
      />

      {/* Carte Résumé de la Ligne Sélectionnée */}
      {activeLine && (
        <div className="bg-[#10131f] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <LineBadge code={activeLine.code} color={activeLine.color} textColor={activeLine.textColor} size="lg" />
              <div>
                <h3 className="text-base font-black text-white">{activeLine.name}</h3>
                <span className="text-[11px] font-mono text-slate-400">
                  {stations.length} stations • ~{Math.round(activeLine.avgInterstationSec / 60 * 10) / 10} min / arrêt
                </span>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Rechercher un arrêt sur la ${activeLine.name}...`}
              className="w-full bg-[#07090e] border border-white/10 rounded-2xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 font-medium"
            />
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {filteredStations.map(st => (
              <div
                key={st.id}
                className="flex items-center justify-between p-2.5 rounded-2xl bg-[#090b13] border border-white/5 text-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span className="font-semibold text-slate-200 truncate">{st.name}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {st.transfers && st.transfers.length > 0 && (
                    <div className="flex items-center gap-1">
                      {st.transfers.slice(0, 3).map(tr => (
                        <LineBadge key={tr} code={tr} size="sm" />
                      ))}
                      {st.transfers.length > 3 && (
                        <span className="text-[9px] text-slate-400 font-mono">+{st.transfers.length - 3}</span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 ml-0.5" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenReport(st.name)}
                    title={user ? `Signaler un incident à ${st.name}` : 'Connexion requise pour signaler un incident'}
                    className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <IncidentModal
        isOpen={!!reportStation}
        onClose={() => setReportStation(null)}
        onSubmit={handleReportSubmit}
      />

      <AuthGateModal
        isOpen={authPromptOpen}
        isCloudAuthAvailable={isCloudAuthAvailable}
        reasonMessage="Seuls les comptes connectés peuvent signaler des incidents visibles par tout le monde."
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailRegister={registerWithEmail}
        onContinueAsGuest={() => {
          continueAsGuest();
          setAuthPromptOpen(false);
        }}
        onClose={() => setAuthPromptOpen(false)}
      />
    </div>
  );
};
