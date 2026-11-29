'use client';

import React from 'react';
import { SchematicLinePath, SchematicStationNode } from '@/infrastructure/transit/schematic-map-repository';
import { CommunityIncident } from '@/domain/community-types';
import { normalizeSearchText } from '@/domain/text-utils';

export interface MapIncidentMarker {
  key: string;
  x: number;
  y: number;
  stationName: string;
  incidents: CommunityIncident[];
}

interface MetroMapSvgProps {
  viewBox: string;
  scope: 'metro' | 'all';
  lines: SchematicLinePath[];
  stations: SchematicStationNode[];
  conqueredSet: Set<string>;
  activeLineCode?: string;
  selectedLineCode?: string;
  onSelectLine?: (code: string) => void;
  incidentMarkers?: MapIncidentMarker[];
  selectedIncidentId?: string;
  onSelectIncident?: (incident: CommunityIncident) => void;
  visitedStationNames?: string[];
  currentStationName?: string;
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
  incidentMarkers = [],
  selectedIncidentId,
  onSelectIncident,
  visitedStationNames = [],
  currentStationName,
}) => {
  const strokeBase = scope === 'metro' ? 2.6 : 3.6;
  const visitedSet = new Set(visitedStationNames.map(normalizeSearchText));
  const normCurrent = currentStationName ? normalizeSearchText(currentStationName) : '';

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
            <path
              d={line.pathD}
              fill="none"
              stroke="transparent"
              strokeWidth={strokeBase * 3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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

      {/* Points des stations, pôles d'échange et étapes visitées */}
      {stations.map(st => {
        const normName = normalizeSearchText(st.name);
        const isCurrent = !!normCurrent && normName === normCurrent;
        const isVisited = visitedSet.has(normName);
        const touchesLitLine = st.lines.some(c => {
          const u = c.toUpperCase();
          return conqueredSet.has(u) || activeLineCode?.toUpperCase() === u || selectedLineCode?.toUpperCase() === u;
        });

        const showBaseDot = st.isHub || st.isMetro !== false;
        if (!showBaseDot && !isVisited && !isCurrent) return null;
        if (scope === 'all' && !st.isHub && !touchesLitLine && !isVisited && !isCurrent) return null;

        return (
          <g key={`${st.name}_${st.x}_${st.y}`}>
            {isCurrent && (
              <circle
                cx={st.x}
                cy={st.y}
                r={scope === 'metro' ? 6.5 : 10}
                fill="rgba(255, 119, 0, 0.35)"
                stroke="#ff7700"
                strokeWidth={1.4}
              />
            )}
            <circle
              cx={st.x}
              cy={st.y}
              r={
                isCurrent
                  ? scope === 'metro' ? 3.5 : 5
                  : isVisited
                  ? scope === 'metro' ? 2.8 : 4
                  : st.isHub
                  ? scope === 'metro' ? 2.4 : 3.2
                  : 1.5
              }
              fill={
                isCurrent
                  ? '#ff7700'
                  : isVisited
                  ? '#10b981'
                  : touchesLitLine
                  ? '#ffffff'
                  : '#64748b'
              }
              stroke={touchesLitLine || isVisited || isCurrent ? '#000000' : 'none'}
              strokeWidth={0.8}
              opacity={touchesLitLine || isVisited || isCurrent ? 0.95 : 0.35}
            />
          </g>
        );
      })}

      {/* Marqueurs cliquables des incidents communautaires */}
      {incidentMarkers.map(marker => {
        const isFocused = marker.incidents.some(i => i.id === selectedIncidentId);
        const pinRadius = scope === 'metro' ? 6.2 : 9.5;
        const hitRadius = scope === 'metro' ? 14 : 20;

        return (
          <g
            key={marker.key}
            onPointerDown={e => e.stopPropagation()}
            onClick={e => {
              e.stopPropagation();
              onSelectIncident?.(marker.incidents[0]);
            }}
            className="cursor-pointer"
          >
            <circle cx={marker.x} cy={marker.y} r={hitRadius} fill="transparent" />
            <circle
              cx={marker.x}
              cy={marker.y}
              r={pinRadius * 1.85}
              fill="rgba(244, 63, 94, 0.25)"
              stroke="rgba(251, 113, 133, 0.7)"
              strokeWidth={scope === 'metro' ? 1.1 : 1.6}
            />
            <circle
              cx={marker.x}
              cy={marker.y}
              r={pinRadius}
              fill="#f43f5e"
              stroke={isFocused ? '#ffedd5' : '#ffffff'}
              strokeWidth={isFocused ? (scope === 'metro' ? 2 : 2.8) : (scope === 'metro' ? 1.2 : 1.8)}
              style={{ filter: 'drop-shadow(0 0 6px rgba(244, 63, 94, 0.95))' }}
            />
            <text
              x={marker.x}
              y={marker.y + pinRadius * 0.36}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={pinRadius * 1.1}
              fontWeight="900"
              fontFamily="monospace"
            >
              {marker.incidents.length > 1 ? marker.incidents.length : '!'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
