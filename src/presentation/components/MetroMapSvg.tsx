'use client';

import React from 'react';
import { SchematicLinePath, SchematicStationNode } from '@/infrastructure/transit/schematic-map-repository';

interface MetroMapSvgProps {
  viewBox: string;
  scope: 'metro' | 'all';
  lines: SchematicLinePath[];
  stations: SchematicStationNode[];
  conqueredSet: Set<string>;
  activeLineCode?: string;
  selectedLineCode?: string;
  onSelectLine?: (code: string) => void;
}

export const MetroMapSvg: React.FC<MetroMapSvgProps> = ({
  viewBox,
  scope,
  lines,
  stations,
  conqueredSet,
  activeLineCode,
  selectedLineCode,
  onSelectLine,
}) => {
  const strokeBase = scope === 'metro' ? 2.6 : 3.6;

  return (
    <svg
      viewBox={viewBox}
      className="w-full h-full select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Lignes schématiques officielles */}
      {lines.map(line => {
        const upper = line.code.toUpperCase();
        const isConquered = conqueredSet.has(upper);
        const isActive = activeLineCode?.toUpperCase() === upper;
        const isSelected = selectedLineCode?.toUpperCase() === upper;
        const isLit = isConquered || isActive || isSelected;

        return (
          <g
            key={line.code}
            onClick={() => onSelectLine && onSelectLine(line.code)}
            className={onSelectLine ? 'cursor-pointer' : undefined}
          >
            {/* Zone de frappe tactile élargie */}
            <path
              d={line.pathD}
              fill="none"
              stroke="transparent"
              strokeWidth={strokeBase * 3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Tracé RATP */}
            <path
              d={line.pathD}
              fill="none"
              stroke={line.color}
              strokeWidth={isLit ? strokeBase * 1.45 : strokeBase}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={isLit ? 1 : 0.22}
              style={{
                filter: isLit ? `drop-shadow(0 0 6px ${line.color})` : 'none',
                transition: 'opacity 0.3s ease, stroke-width 0.3s ease',
              }}
            />
            {/* Impulsion lumineuse animée sur la ligne active / inspectée */}
            {(isActive || isSelected) && (
              <path
                d={line.pathD}
                fill="none"
                stroke="#ffffff"
                strokeWidth={strokeBase * 0.9}
                strokeLinecap="round"
                strokeDasharray="10 20"
                className="animate-rail-flow"
                opacity={0.9}
              />
            )}
          </g>
        );
      })}

      {/* Points des stations et pôles d'échange */}
      {stations.map(st => {
        const touchesLitLine = st.lines.some(c => {
          const u = c.toUpperCase();
          return conqueredSet.has(u) || activeLineCode?.toUpperCase() === u || selectedLineCode?.toUpperCase() === u;
        });

        if (scope === 'all' && !st.isHub && !touchesLitLine) return null;

        return (
          <circle
            key={`${st.name}_${st.x}_${st.y}`}
            cx={st.x}
            cy={st.y}
            r={st.isHub ? (scope === 'metro' ? 2.4 : 3.2) : 1.5}
            fill={touchesLitLine ? '#ffffff' : '#64748b'}
            stroke={touchesLitLine ? '#000000' : 'none'}
            strokeWidth={0.8}
            opacity={touchesLitLine ? 0.95 : 0.35}
          />
        );
      })}
    </svg>
  );
};
