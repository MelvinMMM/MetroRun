'use client';

import React, { useState, useRef, useMemo } from 'react';
import { schematicMapRepository } from '@/infrastructure/transit/schematic-map-repository';
import { useCommunityFeed } from '@/presentation/hooks/useCommunityFeed';
import { useAuth } from '@/presentation/hooks/useAuth';
import { CommunityIncident } from '@/domain/community-types';
import { LineBadge } from './LineBadge';
import { MetroMapSvg } from './MetroMapSvg';
import { MapControlsBar } from './MapControlsBar';
import { IncidentDetailCard } from './IncidentDetailCard';
import { AuthGateModal } from './AuthGateModal';
import { Plus, Minus, RotateCcw, Sparkles } from 'lucide-react';

interface AnimatedMetroMapProps {
  conqueredLines?: string[];
  activeLineCode?: string;
  selectedLineCode?: string;
  onSelectLine?: (code: string) => void;
  visitedStationNames?: string[];
  currentStationName?: string;
  compact?: boolean;
}

export const AnimatedMetroMap: React.FC<AnimatedMetroMapProps> = ({
  conqueredLines = [],
  activeLineCode,
  selectedLineCode,
  onSelectLine,
  visitedStationNames = [],
  currentStationName,
  compact = false,
}) => {
  const [scope, setScope] = useState<'metro' | 'all'>('metro');
  const [is25D, setIs25D] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const { incidents, isCloudConnected, confirmIncident, resolveIncident, deleteIncident } = useCommunityFeed();
  const { user, isCloudAuthAvailable, signInWithGoogle, signInWithEmail, registerWithEmail, continueAsGuest } = useAuth();

  const draggingRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const lines = schematicMapRepository.getLines();
  const stations = schematicMapRepository.getStations();
  const viewBox = schematicMapRepository.getViewBox(scope);
  const conqueredSet = new Set(conqueredLines.map(c => c.toUpperCase()));

  const incidentMarkers = useMemo(
    () => schematicMapRepository.groupIncidentsByLocation(incidents),
    [incidents]
  );

  const selectedIncident = useMemo(
    () => incidents.find(i => i.id === selectedIncidentId) || null,
    [incidents, selectedIncidentId]
  );

  const focusIncident = (inc: CommunityIncident) => {
    setSelectedIncidentId(inc.id);
    const node = schematicMapRepository.findStationNode(inc.stationName, inc.lineCode);
    if (node && scope === 'metro' && !schematicMapRepository.isInsideMetroBounds(node.x, node.y)) {
      setScope('all');
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current.active) return;
    setPan({
      x: draggingRef.current.origX + (e.clientX - draggingRef.current.startX),
      y: draggingRef.current.origY + (e.clientY - draggingRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const inspectedLine = lines.find(
    l => l.code.toUpperCase() === (selectedLineCode || activeLineCode || '').toUpperCase()
  );

  return (
    <div className="w-full bg-[#070911] border border-violet-800/40 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col">
      <MapControlsBar
        scope={scope}
        onScopeChange={nextScope => {
          setScope(nextScope);
          handleResetView();
        }}
        is25D={is25D}
        onToggle25D={() => setIs25D(v => !v)}
        incidentsCount={incidents.length}
        conqueredCount={conqueredSet.size}
        isCloudConnected={isCloudConnected}
        onFocusAlert={() => {
          const target = selectedIncident || incidents[0];
          if (target) focusIncident(target);
        }}
      />

      {/* Canevas Carte Vectorielle */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full overflow-hidden touch-none cursor-grab active:cursor-grabbing bg-[radial-gradient(circle_at_center,_rgba(139,92,246,0.12)_0%,_#05070d_75%)] ${
          compact ? 'h-56' : 'h-80'
        }`}
      >
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(to right, #6d28d9 1px, transparent 1px), linear-gradient(to bottom, #6d28d9 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div
          className="w-full h-full transition-transform duration-300 ease-out origin-center"
          style={{
            transform: `${is25D ? 'perspective(850px) rotateX(24deg) scale(1.06)' : 'none'} translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <MetroMapSvg
            viewBox={viewBox}
            scope={scope}
            lines={lines}
            stations={stations}
            conqueredSet={conqueredSet}
            activeLineCode={activeLineCode}
            selectedLineCode={selectedLineCode}
            onSelectLine={onSelectLine}
            incidentMarkers={incidentMarkers}
            selectedIncidentId={selectedIncident?.id}
            onSelectIncident={focusIncident}
            visitedStationNames={visitedStationNames}
            currentStationName={currentStationName}
          />
        </div>

        {/* Contrôles Zoom */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-20">
          <button
            type="button"
            onClick={() => setZoom(z => Math.min(3, +(z + 0.4).toFixed(1)))}
            className="w-7 h-7 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-violet-600 transition-colors"
            title="Zoomer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(z => Math.max(1, +(z - 0.4).toFixed(1)))}
            className="w-7 h-7 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-violet-600 transition-colors"
            title="Dézoomer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          {(zoom > 1 || pan.x !== 0 || pan.y !== 0) && (
            <button
              type="button"
              onClick={handleResetView}
              className="w-7 h-7 rounded-full bg-black/75 border border-white/15 text-orange-400 flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors"
              title="Recentrer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Badge ligne inspectée */}
        {inspectedLine && (
          <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md border border-white/15 rounded-2xl px-3 py-1.5 flex items-center gap-2 z-20 shadow-lg">
            <LineBadge code={inspectedLine.code} color={inspectedLine.color} textColor="#FFFFFF" size="sm" />
            <div>
              <span className="text-[11px] font-bold text-white block leading-tight">{inspectedLine.name}</span>
              <span className={`text-[9px] font-mono font-bold flex items-center gap-1 ${
                conqueredSet.has(inspectedLine.code.toUpperCase()) ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                <Sparkles className="w-2.5 h-2.5" />
                {conqueredSet.has(inspectedLine.code.toUpperCase()) ? 'TERRITOIRE CONQUIS' : 'À CONQUÉRIR'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Détail d'un incident cliqué sur le plan 2.5D */}
      {selectedIncident && (
        <IncidentDetailCard
          incidents={incidents}
          selectedIncident={selectedIncident}
          currentUserId={user?.uid}
          onSelectIncident={focusIncident}
          onConfirm={id => user && confirmIncident(id, user.uid)}
          onResolve={id => user && resolveIncident(id, user.uid)}
          onDelete={id => user && deleteIncident(id, user.uid)}
          onRequireAuth={() => setAuthPromptOpen(true)}
          onClose={() => setSelectedIncidentId(null)}
        />
      )}

      <AuthGateModal
        isOpen={authPromptOpen}
        isCloudAuthAvailable={isCloudAuthAvailable}
        reasonMessage="Connecte-toi pour confirmer ou clore un incident."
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
