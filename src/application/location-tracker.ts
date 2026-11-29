import { Station, TransitLine } from '@/domain/types';

export interface NearestStationMatch {
  station: Station;
  distanceMeters: number;
}

const EARTH_RADIUS_M = 6371000;

/** Calculates great-circle distance in meters between two WGS84 coordinates. */
export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Finds the closest station on a given line within detection radius. */
export function findNearestStationOnLine(
  lat: number,
  lon: number,
  line: TransitLine
): NearestStationMatch | null {
  const maxRadiusM = line.mode === 'rer' ? 320 : 200;
  let best: NearestStationMatch | null = null;

  for (const station of line.stations) {
    if (!station.lat || !station.lon) continue;
    const distanceMeters = haversineDistanceMeters(lat, lon, station.lat, station.lon);
    if (distanceMeters <= maxRadiusM && (!best || distanceMeters < best.distanceMeters)) {
      best = { station, distanceMeters: Math.round(distanceMeters) };
    }
  }

  return best;
}
