'use client';

import React, { useState, useRef } from 'react';
import { schematicMapRepository } from '@/infrastructure/transit/schematic-map-repository';
import { LineBadge } from './LineBadge';
import { MetroMapSvg } from './MetroMapSvg';
import { Layers, Plus, Minus, RotateCcw, Sparkles } from 'lucide-react';

interface AnimatedMetroMapProps {
  conqueredLines?: string[];
  activeLineCode?: string;
  selectedLineCode?: string;
  onSelectLine?: (code: string) => void;
  compact?: boolean;
}

export const AnimatedMetroMap: React.FC<AnimatedMetroMapProps> = ({
  conqueredLines = [],
  activeLineCode,
  selectedLineCode,
  onSelectLine,
  compact = false,
}) => {
  const [scope, setScope] = useState<'metro' | 'all'>('metro');
  const [is25D, setIs25D] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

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
      {/* Barre supérieure : Scope & 2.5D */}
      <div className="p-3 flex items-center justify-between gap-2 border-b border-white/5 bg-[#0a0d18]/90 z-20">
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
          <button
            type="button"
            onClick={() => { setScope('metro'); handleResetView(); }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
              scope === 'metro' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Paris Métro
          </button>
          <button
            type="button"
            onClick={() => { setScope('all'); handleResetView(); }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition-all ${
              scope === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Grand Paris RER
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
            {conqueredSet.size}/21
          </span>
          <button
            type="button"
            onClick={() => setIs25D(v => !v)}
            title="Basculer Vue 2.5D / 2D"
            className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 border transition-all ${
              is25D
                ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                : 'bg-slate-800 text-slate-300 border-white/10'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>{is25D ? '2.5D' : '2D'}</span>
          </button>
        </div>
      </div>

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
    </div>
  );
};
