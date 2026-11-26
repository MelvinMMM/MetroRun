import rawMapData from '@/data/schematic-map.json';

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
}

export interface SchematicMapData {
  viewBoxAll: string;
  viewBoxMetro: string;
  lines: SchematicLinePath[];
  stations: SchematicStationNode[];
}

export class SchematicMapRepository {
  private readonly data: SchematicMapData;

  constructor() {
    this.data = rawMapData as SchematicMapData;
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
}

export const schematicMapRepository = new SchematicMapRepository();
