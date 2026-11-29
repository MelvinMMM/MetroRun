import { transitRepository } from '@/infrastructure/transit/static-transit-repository';
import { isSameStationName, normalizeSearchText } from '@/domain/text-utils';

export interface TransferHubRecommendation {
  stationName: string;
  transferLines: string[];
  stopsFromCurrent: number;
}

export class RouteOptimizerService {
  // Séquence canonique du Grand Chelem Métro
  public static readonly SEQUENTIAL_ORDER = [
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14',
    'A', 'B', 'C', 'D', 'E'
  ];

  public static getNextSequentialLine(currentLineCode: string): string | null {
    const clean = currentLineCode.toUpperCase();
    const idx = this.SEQUENTIAL_ORDER.indexOf(clean);
    if (idx !== -1 && idx < this.SEQUENTIAL_ORDER.length - 1) {
      return this.SEQUENTIAL_ORDER[idx + 1];
    }
    return null;
  }

  public static findTransferHubs(
    currentLineCode: string,
    targetLineCode: string,
    currentStationName?: string
  ): TransferHubRecommendation[] {
    const currentLine = transitRepository.getLineByCode(currentLineCode);
    const targetLine = transitRepository.getLineByCode(targetLineCode);

    if (!currentLine || !targetLine) return [];

    const targetStationNames = new Set(targetLine.stations.map(s => normalizeSearchText(s.name)));
    const hubs: TransferHubRecommendation[] = [];

    const currentIdx = currentStationName
      ? currentLine.stations.findIndex(s => isSameStationName(s.name, currentStationName))
      : -1;

    currentLine.stations.forEach((st, idx) => {
      if (targetStationNames.has(normalizeSearchText(st.name))) {
        const stopsFromCurrent = currentIdx !== -1 ? Math.abs(idx - currentIdx) : idx;
        hubs.push({
          stationName: st.name,
          transferLines: st.transfers,
          stopsFromCurrent,
        });
      }
    });

    // Trier les stations pivots par proximité
    hubs.sort((a, b) => a.stopsFromCurrent - b.stopsFromCurrent);
    return hubs;
  }
}
