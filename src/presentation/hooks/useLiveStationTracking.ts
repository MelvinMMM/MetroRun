'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { TransitLine } from '@/domain/types';
import { isSameStationName } from '@/domain/text-utils';
import { findNearestStationOnLine } from '@/application/location-tracker';
import { AlertManager } from '@/application/alert-manager';

const GPS_PREF_KEY = 'metrorun_gps_enabled_v1';
const NOTIF_PREF_KEY = 'metrorun_station_notif_v1';
const MAX_ACCEPTABLE_ACCURACY_M = 160;
const TUNNEL_TIMEOUT_MS = 14000;

export type TrackingStatus =
  | 'disabled'
  | 'searching'
  | 'gps_locked'
  | 'tunnel_fallback'
  | 'permission_denied'
  | 'unsupported';

interface UseLiveStationTrackingOptions {
  activeLine?: TransitLine;
  departureStationName?: string;
  segmentStartTime?: number;
  isInTransfer?: boolean;
  targetRouteUrl: '/speedrun' | '/trajet';
}

export function useLiveStationTracking({
  activeLine,
  departureStationName,
  segmentStartTime,
  isInTransfer = false,
  targetRouteUrl,
}: UseLiveStationTrackingOptions) {
  const [gpsEnabled, setGpsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(GPS_PREF_KEY) === 'true';
  });
  const [notifEnabled, setNotifEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(NOTIF_PREF_KEY) !== 'false';
  });

  const [status, setStatus] = useState<TrackingStatus>('disabled');
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [detectedStation, setDetectedStation] = useState<{
    stationName: string;
    distanceMeters: number;
  } | null>(null);
  const [passedStations, setPassedStations] = useState<string[]>([]);
  const [estimatedStops, setEstimatedStops] = useState<number>(0);

  const lastGoodFixRef = useRef<number>(0);
  const lastNotifiedStationRef = useRef<string>('');
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const handlePosition = useCallback(
    (latitude: number, longitude: number, accuracy: number) => {
      const acc = Math.round(accuracy);
      setAccuracyMeters(acc);

      if (acc > MAX_ACCEPTABLE_ACCURACY_M) {
        setStatus('tunnel_fallback');
        return;
      }

      lastGoodFixRef.current = Date.now();
      setStatus('gps_locked');

      if (!activeLine || isInTransfer) return;
      const match = findNearestStationOnLine(latitude, longitude, activeLine);
      if (!match) return;

      const name = match.station.name;
      setDetectedStation({ stationName: name, distanceMeters: match.distanceMeters });

      setPassedStations(prev =>
        prev.some(s => isSameStationName(s, name)) ? prev : [...prev, name]
      );

      const isDeparture = departureStationName && isSameStationName(name, departureStationName);
      if (
        notifEnabled &&
        !isDeparture &&
        !isSameStationName(lastNotifiedStationRef.current, name)
      ) {
        lastNotifiedStationRef.current = name;
        AlertManager.sendStationPassedNotification(name, activeLine.name, targetRouteUrl);
      }
    },
    [activeLine, departureStationName, isInTransfer, notifEnabled, targetRouteUrl]
  );

  const toggleGps = useCallback(async (nextValue?: boolean) => {
    const target = nextValue ?? !gpsEnabled;
    const isNative = Capacitor.isNativePlatform();
    if (target && !isNative && typeof navigator !== 'undefined' && !('geolocation' in navigator)) {
      setStatus('unsupported');
      return;
    }

    if (target && isNative) {
      try {
        const perm = await Geolocation.requestPermissions();
        if (perm.location === 'denied' && perm.coarseLocation === 'denied') {
          setStatus('permission_denied');
          return;
        }
      } catch {
        // Continue to watchPosition fallback
      }
    }

    setGpsEnabled(target);
    if (typeof window !== 'undefined') {
      localStorage.setItem(GPS_PREF_KEY, String(target));
    }
    if (target && notifEnabled) {
      await AlertManager.requestPermission();
    }
  }, [gpsEnabled, notifEnabled]);

  const toggleNotifications = useCallback(async () => {
    const next = !notifEnabled;
    if (next) {
      const granted = await AlertManager.requestPermission();
      setNotifEnabled(granted);
      if (typeof window !== 'undefined') {
        localStorage.setItem(NOTIF_PREF_KEY, String(granted));
      }
      return;
    }
    setNotifEnabled(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(NOTIF_PREF_KEY, 'false');
    }
  }, [notifEnabled]);

  useEffect(() => {
    if (!gpsEnabled || isInTransfer || typeof navigator === 'undefined') return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (!nav.wakeLock) return;

    let cancelled = false;
    nav.wakeLock
      .request('screen')
      .then(sentinel => {
        if (cancelled) {
          void sentinel.release();
        } else {
          wakeLockRef.current = sentinel;
        }
      })
      .catch(() => { });

    return () => {
      cancelled = true;
      void wakeLockRef.current?.release();
      wakeLockRef.current = null;
    };
  }, [gpsEnabled, isInTransfer]);

  useEffect(() => {
    if (!gpsEnabled) {
      const raf = requestAnimationFrame(() => setStatus('disabled'));
      return () => cancelAnimationFrame(raf);
    }

    const isNative = Capacitor.isNativePlatform();
    if (!isNative && (typeof navigator === 'undefined' || !('geolocation' in navigator))) {
      const raf = requestAnimationFrame(() => setStatus('unsupported'));
      return () => cancelAnimationFrame(raf);
    }

    const startRaf = requestAnimationFrame(() => setStatus('searching'));
    let webWatchId: number | null = null;
    let nativeWatchId: string | null = null;
    let cancelled = false;

    if (isNative) {
      void Geolocation.watchPosition(
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
        (pos, err) => {
          if (cancelled) return;
          if (err) {
            setStatus(String(err.message || '').toLowerCase().includes('denied') ? 'permission_denied' : 'tunnel_fallback');
            return;
          }
          if (pos) {
            handlePosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
          }
        }
      ).then(id => {
        if (cancelled) {
          void Geolocation.clearWatch({ id });
        } else {
          nativeWatchId = id;
        }
      });
    } else {
      webWatchId = navigator.geolocation.watchPosition(
        pos => handlePosition(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
        err => setStatus(err.code === err.PERMISSION_DENIED ? 'permission_denied' : 'tunnel_fallback'),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    }

    const fallbackInterval = setInterval(() => {
      if (activeLine && segmentStartTime && !isInTransfer) {
        const elapsedSec = Math.max(0, (Date.now() - segmentStartTime) / 1000);
        setEstimatedStops(Math.floor(elapsedSec / Math.max(30, activeLine.avgInterstationSec)));
      }
      if (lastGoodFixRef.current > 0 && Date.now() - lastGoodFixRef.current > TUNNEL_TIMEOUT_MS) {
        setStatus('tunnel_fallback');
      }
    }, 3000);

    return () => {
      cancelled = true;
      cancelAnimationFrame(startRaf);
      if (webWatchId !== null) navigator.geolocation.clearWatch(webWatchId);
      if (nativeWatchId !== null) void Geolocation.clearWatch({ id: nativeWatchId });
      clearInterval(fallbackInterval);
    };
  }, [gpsEnabled, activeLine, segmentStartTime, isInTransfer, handlePosition]);

  return {
    gpsEnabled,
    notifEnabled,
    status,
    accuracyMeters,
    detectedStation,
    passedStations,
    estimatedStops,
    toggleGps,
    toggleNotifications,
  };
}
