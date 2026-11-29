import rawMapData from '@/data/schematic-map.json';
import { CommunityIncident } from '@/domain/community-types';
import { normalizeSearchText } from '@/domain/text-utils';

export interface GroupedIncidentMarker {
  key: string;
  x: number;
  y: number;
  stationName: string;
  incidents: CommunityIncident[];
}

export interface SchematicLinePath {
  code: string;
  name: string;
  mode: 'metro' | 'rer';
  color: string;
  pathD: string;
}

export interface SchematicStationNode {
  name: string;
  x: number;
  y: number;
  lines: string[];
  isHub: boolean;
  isMetro?: boolean;
}

export interface SchematicMapData {
  viewBoxAll: string;
  viewBoxMetro: string;
  lines: SchematicLinePath[];
  stations: SchematicStationNode[];
}

const STATION_ALIASES: Record<string, string> = {
  'saint michel': 'saint michel notre dame',
  'charles de gaulle etoile': 'charles de gaulle etoile',
  'marne la vallee chessy': 'marne la vallee chessy',
};

export class SchematicMapRepository {
  private readonly data: SchematicMapData;
  private readonly stationByNormName: Map<string, SchematicStationNode[]> = new Map();

  constructor() {
    this.data = rawMapData as SchematicMapData;
    for (const st of this.data.stations) {
      const key = normalizeSearchText(st.name);
      const list = this.stationByNormName.get(key) || [];
      list.push(st);
      this.stationByNormName.set(key, list);
    }
  }

  public getLines(): SchematicLinePath[] {
    return this.data.lines;
  }

  public getStations(): SchematicStationNode[] {
    return this.data.stations;
  }

  public getViewBox(scope: 'metro' | 'all'): string {
    return scope === 'metro' ? this.data.viewBoxMetro : this.data.viewBoxAll;
  }

  /** Resolves a station's schematic SVG coordinates by name and optional line code. */
  public findStationNode(stationName: string, lineCode?: string): SchematicStationNode | undefined {
    const norm = normalizeSearchText(stationName);
    const aliased = STATION_ALIASES[norm] || norm;
    const upperLine = lineCode?.toUpperCase();

    const exact = this.stationByNormName.get(norm) || this.stationByNormName.get(aliased);
    if (exact && exact.length > 0) {
      if (upperLine) {
        const lineMatch = exact.find(s => s.lines.some(l => l.toUpperCase() === upperLine));
        if (lineMatch) return lineMatch;
      }
      return exact[0];
    }

    // Fallback: partial prefix/token match on stations serving that line
    for (const [key, list] of this.stationByNormName.entries()) {
      if (key.includes(norm) || norm.includes(key)) {
        if (!upperLine) return list[0];
        const lineMatch = list.find(s => s.lines.some(l => l.toUpperCase() === upperLine));
        if (lineMatch) return lineMatch;
      }
    }
    return undefined;
  }

  /** Groups community incidents by their resolved schematic SVG coordinates. */
  public groupIncidentsByLocation(incidents: CommunityIncident[]): GroupedIncidentMarker[] {
    const grouped = new Map<string, GroupedIncidentMarker>();
    for (const inc of incidents) {
      const node = this.findStationNode(inc.stationName, inc.lineCode);
      if (!node) continue;
      const key = `${node.x}_${node.y}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.incidents.push(inc);
      } else {
        grouped.set(key, {
          key,
          x: node.x,
          y: node.y,
          stationName: node.name,
          incidents: [inc],
        });
      }
    }
    return Array.from(grouped.values());
  }

  /** Checks whether an SVG point falls inside the Paris Metro viewBox. */
  public isInsideMetroBounds(x: number, y: number): boolean {
    const [vx, vy, vw, vh] = this.data.viewBoxMetro.split(' ').map(Number);
    if ([vx, vy, vw, vh].some(Number.isNaN)) return true;
    return x >= vx && x <= vx + vw && y >= vy && y <= vy + vh;
  }
}

export const schematicMapRepository = new SchematicMapRepository();
