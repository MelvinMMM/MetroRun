import { TransitLine, Station, TransportMode } from '@/domain/types';
import { isSameStationName, normalizeSearchText } from '@/domain/text-utils';
import rawData from '@/data/transit-data.json';

export interface ITransitRepository {
  getAllLines(): TransitLine[];
  getLineByCode(code: string): TransitLine | undefined;
  getStationsForLine(code: string): Station[];
  getStationTransfers(stationName: string): string[];
  calculateTheoreticalTimeMs(lineCode: string, fromStationName: string, toStationName: string): number;
  calculateTransferTimeMs(stationName: string): number;
}

export class StaticTransitRepository implements ITransitRepository {
  private linesMap: Map<string, TransitLine> = new Map();
  private complexHubsTransferSec: Record<string, number> = {};
  private defaultTransferSec: number = 180;

  constructor() {
    this.defaultTransferSec = rawData.defaultTransferSec || 180;
    this.complexHubsTransferSec = rawData.complexHubsTransferSec || {};

    const rawLines = rawData.lines as Record<string, {
      id: string;
      code: string;
      name: string;
      mode: string;
      color: string;
      textColor: string;
      avgInterstationSec: number;
      stations: Station[];
    }>;

    for (const [code, val] of Object.entries(rawLines)) {
      this.linesMap.set(code.toUpperCase(), {
        id: val.id,
        code: val.code,
        name: val.name,
        mode: val.mode as TransportMode,
        color: val.color,
        textColor: val.textColor,
        avgInterstationSec: val.avgInterstationSec,
        stations: val.stations || []
      });
    }
  }

  public getAllLines(): TransitLine[] {
    // Return ordered lines: Metro 1 to 14, 3bis, 7bis, then RER A to E
    const order = [
      '1', '2', '3', '3BIS', '4', '5', '6', '7', '7BIS', '8', '9', '10', '11', '12', '13', '14',
      'A', 'B', 'C', 'D', 'E'
    ];
    const result: TransitLine[] = [];
    for (const code of order) {
      const line = this.linesMap.get(code);
      if (line) {
        result.push(line);
      }
    }
    return result;
  }

  public getLineByCode(code: string): TransitLine | undefined {
    return this.linesMap.get(code.toUpperCase());
  }

  public getStationsForLine(code: string): Station[] {
    const line = this.getLineByCode(code);
    return line ? line.stations : [];
  }

  public getStationTransfers(stationName: string): string[] {
    const cleanName = normalizeSearchText(stationName);
    const transfersSet = new Set<string>();

    for (const line of this.linesMap.values()) {
      for (const st of line.stations) {
        if (normalizeSearchText(st.name) === cleanName) {
          transfersSet.add(line.code);
        }
      }
    }
    return Array.from(transfersSet);
  }

  public calculateTheoreticalTimeMs(lineCode: string, fromStationName: string, toStationName: string): number {
    const line = this.getLineByCode(lineCode);
    if (!line || !fromStationName || !toStationName) {
      return 120 * 1000; // 2 min par défaut
    }

    if (isSameStationName(fromStationName, toStationName)) {
      return 60 * 1000; // Même station
    }

    const stations = line.stations;
    const fromIdx = stations.findIndex(s => isSameStationName(s.name, fromStationName));
    const toIdx = stations.findIndex(s => isSameStationName(s.name, toStationName));

    if (fromIdx === -1 || toIdx === -1) {
      return line.avgInterstationSec * 1000;
    }

    const stopsCount = Math.abs(toIdx - fromIdx);
    return Math.max(1, stopsCount) * line.avgInterstationSec * 1000;
  }

  public calculateTransferTimeMs(stationName: string): number {
    const normStation = normalizeSearchText(stationName);
    for (const [hub, sec] of Object.entries(this.complexHubsTransferSec)) {
      if (normStation.includes(normalizeSearchText(hub))) {
        return sec * 1000;
      }
    }
    return this.defaultTransferSec * 1000;
  }
}

export const transitRepository = new StaticTransitRepository();
