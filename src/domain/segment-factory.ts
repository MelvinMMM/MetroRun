import { Segment, TransitLine } from './types';
import { transitRepository } from '@/infrastructure/transit/static-transit-repository';

export class SegmentFactory {
  public static createTrainSegment(
    line: TransitLine,
    fromStation: string,
    index: number,
    now: number = Date.now(),
    direction?: string
  ): Segment {
    return {
      id: `seg_${now}_${index}`,
      index,
      mode: line.mode,
      lineCode: line.code,
      lineName: line.name,
      lineColor: line.color,
      lineTextColor: line.textColor,
      fromStation,
      toStation: '',
      ...(direction ? { direction } : {}),
      stationsCount: 1,
      startTime: now,
      theoreticalDurationMs: line.avgInterstationSec * 1000,
    };
  }

  public static createTransferSegment(
    stationName: string,
    index: number,
    now: number = Date.now()
  ): Segment {
    return {
      id: `seg_${now}_${index}`,
      index,
      mode: 'transfer',
      lineCode: 'TRANS',
      lineName: 'Correspondance',
      lineColor: '#475569',
      lineTextColor: '#FFFFFF',
      fromStation: stationName,
      toStation: stationName,
      stationsCount: 0,
      startTime: now,
      theoreticalDurationMs: transitRepository.calculateTransferTimeMs(stationName),
    };
  }
}
