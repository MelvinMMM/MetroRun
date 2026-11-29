import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CommunityIncident,
  CommunityStats,
  CommunityTripSummary,
  NewCommunityIncidentInput,
  SpeedrunLeaderboardEntry,
} from '@/domain/community-types';
import { Run } from '@/domain/types';
import { getFirestoreDb, isFirebaseConfigured } from '@/infrastructure/firebase/firebase-client';

const INCIDENTS_COLLECTION = 'incidents';
const TRIPS_COLLECTION = 'trips';
const LEADERBOARD_COLLECTION = 'speedrun_leaderboard';
const LOCAL_INCIDENTS_KEY = 'metrorun_community_incidents_v1';
const LOCAL_TRIPS_KEY = 'metrorun_community_trips_v1';
const LOCAL_LEADERBOARD_KEY = 'metrorun_speedrun_leaderboard_v1';
const CHANNEL_NAME = 'metrorun_community_sync_v1';
const MAX_LOCAL_ITEMS = 60;
const ACTIVE_INCIDENT_WINDOW_MS = 6 * 60 * 60 * 1000;

type Listener<T> = (data: T) => void;

function toEpochMs(value: unknown, fallback: number): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return fallback;
}

function sortLeaderboard(items: SpeedrunLeaderboardEntry[]): SpeedrunLeaderboardEntry[] {
  return [...items].sort((a, b) => {
    if (b.linesCompletedCount !== a.linesCompletedCount) {
      return b.linesCompletedCount - a.linesCompletedCount;
    }
    return a.durationMs - b.durationMs;
  });
}

class CommunityService {
  private incidentListeners = new Set<Listener<CommunityIncident[]>>();
  private tripListeners = new Set<Listener<CommunityTripSummary[]>>();
  private leaderboardListeners = new Set<Listener<SpeedrunLeaderboardEntry[]>>();
  private channel: BroadcastChannel | null = null;

  private ensureChannel(): BroadcastChannel | null {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
    if (!this.channel) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = evt => {
        if (evt.data?.type === 'incidents') this.emitLocalIncidents();
        if (evt.data?.type === 'trips') this.emitLocalTrips();
        if (evt.data?.type === 'leaderboard') this.emitLocalLeaderboard();
      };
    }
    return this.channel;
  }

  private readLocal<T>(key: string): T[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T[]) : [];
    } catch {
      return [];
    }
  }

  private writeLocal<T>(key: string, items: T[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(items.slice(0, MAX_LOCAL_ITEMS)));
    } catch {
      // Ignore storage quota errors
    }
  }

  private getActiveLocalIncidents(): CommunityIncident[] {
    const cutoff = Date.now() - ACTIVE_INCIDENT_WINDOW_MS;
    return this.readLocal<CommunityIncident>(LOCAL_INCIDENTS_KEY)
      .filter(inc => !inc.resolved && inc.createdAtMs >= cutoff)
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }

  private emitLocalIncidents(): void {
    const items = this.getActiveLocalIncidents();
    this.incidentListeners.forEach(cb => cb(items));
  }

  private emitLocalTrips(): void {
    const items = this.readLocal<CommunityTripSummary>(LOCAL_TRIPS_KEY);
    this.tripListeners.forEach(cb => cb(items));
  }

  private emitLocalLeaderboard(): void {
    const items = sortLeaderboard(this.readLocal<SpeedrunLeaderboardEntry>(LOCAL_LEADERBOARD_KEY));
    this.leaderboardListeners.forEach(cb => cb(items));
  }

  public isCloudActive(): boolean {
    return isFirebaseConfigured();
  }

  /** Subscribes to active community incidents (public read). */
  public subscribeIncidents(callback: Listener<CommunityIncident[]>): () => void {
    this.ensureChannel();
    this.incidentListeners.add(callback);
    callback(this.getActiveLocalIncidents());

    const db = getFirestoreDb();
    if (!db) {
      return () => {
        this.incidentListeners.delete(callback);
      };
    }

    const q = query(
      collection(db, INCIDENTS_COLLECTION),
      orderBy('createdAtMs', 'desc'),
      limit(50)
    );

    const unsubscribeCloud = onSnapshot(
      q,
      snapshot => {
        const cutoff = Date.now() - ACTIVE_INCIDENT_WINDOW_MS;
        const cloudItems: CommunityIncident[] = snapshot.docs
          .map(d => {
            const data = d.data();
            const createdAtMs = toEpochMs(data.createdAt, Number(data.createdAtMs) || Date.now());
            return {
              id: d.id,
              authorId: String(data.authorId || ''),
              authorName: data.authorName ? String(data.authorName) : undefined,
              lineCode: String(data.lineCode || ''),
              stationName: String(data.stationName || ''),
              direction: data.direction ? String(data.direction) : undefined,
              category: data.category || 'other',
              categoryLabel: String(data.categoryLabel || 'Incident signalé'),
              estimatedDelayMinutes: Number(data.estimatedDelayMinutes) || 0,
              comment: data.comment ? String(data.comment) : undefined,
              sourceMode: data.sourceMode === 'normal' ? 'normal' : 'speedrun',
              gpsVerified: Boolean(data.gpsVerified),
              createdAtMs,
              confirmations: Number(data.confirmations) || 1,
              confirmedBy: Array.isArray(data.confirmedBy) ? data.confirmedBy.map(String) : [],
              resolved: Boolean(data.resolved),
            } as CommunityIncident;
          })
          .filter(inc => !inc.resolved && inc.createdAtMs >= cutoff);

        this.writeLocal(LOCAL_INCIDENTS_KEY, cloudItems);
        callback(cloudItems);
      },
      err => {
        console.warn('Flux Firestore incidents en pause (fallback local):', err);
      }
    );

    return () => {
      this.incidentListeners.delete(callback);
      unsubscribeCloud();
    };
  }

  /** Publishes an incident on behalf of a signed-in user. */
  public async reportIncident(input: NewCommunityIncidentInput): Promise<CommunityIncident> {
    if (!input.authorId) {
      throw new Error('Authentification requise pour publier un incident.');
    }

    const now = Date.now();
    const localItem: CommunityIncident = {
      id: `inc_${now}_${Math.random().toString(36).slice(2, 7)}`,
      ...input,
      createdAtMs: now,
      confirmations: 1,
      confirmedBy: [input.authorId],
      resolved: false,
    };

    const existing = this.getActiveLocalIncidents();
    this.writeLocal(LOCAL_INCIDENTS_KEY, [localItem, ...existing]);
    this.emitLocalIncidents();
    this.ensureChannel()?.postMessage({ type: 'incidents' });

    const db = getFirestoreDb();
    if (db) {
      try {
        const docRef = await addDoc(collection(db, INCIDENTS_COLLECTION), {
          authorId: input.authorId,
          authorName: input.authorName ?? null,
          lineCode: input.lineCode,
          stationName: input.stationName,
          direction: input.direction ?? null,
          category: input.category,
          categoryLabel: input.categoryLabel,
          estimatedDelayMinutes: input.estimatedDelayMinutes,
          comment: input.comment ?? null,
          sourceMode: input.sourceMode,
          gpsVerified: Boolean(input.gpsVerified),
          createdAtMs: now,
          createdAt: serverTimestamp(),
          confirmations: 1,
          confirmedBy: [input.authorId],
          resolved: false,
        });
        return { ...localItem, id: docRef.id };
      } catch (err) {
        console.warn('Sauvegarde Firestore incident échouée (conservé en local):', err);
      }
    }

    return localItem;
  }

  /** Confirms an incident once per authenticated user UID (anti-spam). */
  public async confirmIncident(incidentId: string, userId: string): Promise<boolean> {
    if (!userId) return false;
    const list = this.getActiveLocalIncidents();
    const target = list.find(i => i.id === incidentId);
    if (target?.confirmedBy?.includes(userId)) {
      return false;
    }

    const updated = list.map(inc =>
      inc.id === incidentId
        ? {
            ...inc,
            confirmations: inc.confirmations + 1,
            confirmedBy: [...(inc.confirmedBy || []), userId],
          }
        : inc
    );
    this.writeLocal(LOCAL_INCIDENTS_KEY, updated);
    this.emitLocalIncidents();
    this.ensureChannel()?.postMessage({ type: 'incidents' });

    const db = getFirestoreDb();
    if (db && !incidentId.startsWith('inc_')) {
      try {
        await updateDoc(doc(db, INCIDENTS_COLLECTION, incidentId), {
          confirmations: increment(1),
          confirmedBy: arrayUnion(userId),
        });
      } catch (err) {
        console.warn('Confirmation Firestore incident échouée:', err);
      }
    }
    return true;
  }

  /** Marks an incident as resolved ("Trafic repris") by a signed-in user. */
  public async resolveIncident(incidentId: string, userId: string): Promise<void> {
    if (!userId) return;
    const remaining = this.getActiveLocalIncidents().filter(inc => inc.id !== incidentId);
    this.writeLocal(LOCAL_INCIDENTS_KEY, remaining);
    this.emitLocalIncidents();
    this.ensureChannel()?.postMessage({ type: 'incidents' });

    const db = getFirestoreDb();
    if (db && !incidentId.startsWith('inc_')) {
      try {
        await updateDoc(doc(db, INCIDENTS_COLLECTION, incidentId), {
          resolved: true,
          resolvedAtMs: Date.now(),
          resolvedBy: userId,
        });
      } catch (err) {
        console.warn('Résolution Firestore incident échouée:', err);
      }
    }
  }

  /** Deletes an incident authored by the current user. */
  public async deleteIncident(incidentId: string, userId: string): Promise<void> {
    if (!userId) return;
    const list = this.getActiveLocalIncidents().filter(
      inc => !(inc.id === incidentId && inc.authorId === userId)
    );
    this.writeLocal(LOCAL_INCIDENTS_KEY, list);
    this.emitLocalIncidents();
    this.ensureChannel()?.postMessage({ type: 'incidents' });

    const db = getFirestoreDb();
    if (db && !incidentId.startsWith('inc_')) {
      try {
        await deleteDoc(doc(db, INCIDENTS_COLLECTION, incidentId));
      } catch (err) {
        console.warn('Suppression Firestore incident échouée:', err);
      }
    }
  }

  /** Publishes an anonymized trip summary for a signed-in user. */
  public async publishCompletedTrip(run: Run, authorId: string): Promise<void> {
    if (!authorId) return;
    const trainSegments = run.segments.filter(s => s.mode !== 'transfer');
    const summary: CommunityTripSummary = {
      id: `trip_${run.id}`,
      authorId,
      mode: run.mode || 'speedrun',
      linesUsed: Array.from(new Set(trainSegments.map(s => s.lineCode))),
      segmentsCount: trainSegments.length,
      stationsCount: trainSegments.reduce((acc, s) => acc + (s.stationsCount || 0), 0),
      durationMs: run.totalDurationMs || 0,
      incidentsCount: run.incidents.length,
      createdAtMs: Date.now(),
    };

    const existing = this.readLocal<CommunityTripSummary>(LOCAL_TRIPS_KEY);
    this.writeLocal(LOCAL_TRIPS_KEY, [summary, ...existing.filter(t => t.id !== summary.id)]);
    this.emitLocalTrips();
    this.ensureChannel()?.postMessage({ type: 'trips' });

    const db = getFirestoreDb();
    if (db) {
      try {
        await addDoc(collection(db, TRIPS_COLLECTION), {
          ...summary,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Publication Firestore trajet échouée:', err);
      }
    }
  }

  public subscribeStats(callback: Listener<CommunityStats>): () => void {
    let latestTrips = this.readLocal<CommunityTripSummary>(LOCAL_TRIPS_KEY);
    let latestIncidents = this.getActiveLocalIncidents();

    const recompute = () => {
      callback(computeCommunityStats(latestTrips, latestIncidents));
    };

    const unsubInc = this.subscribeIncidents(incs => {
      latestIncidents = incs;
      recompute();
    });

    const tripCb: Listener<CommunityTripSummary[]> = trips => {
      latestTrips = trips;
      recompute();
    };
    this.tripListeners.add(tripCb);
    recompute();

    let unsubCloudTrips = () => {};
    const db = getFirestoreDb();
    if (db) {
      const q = query(
        collection(db, TRIPS_COLLECTION),
        orderBy('createdAtMs', 'desc'),
        limit(100)
      );
      unsubCloudTrips = onSnapshot(
        q,
        snapshot => {
          latestTrips = snapshot.docs.map(d => {
            const data = d.data();
            return {
              id: d.id,
              authorId: String(data.authorId || ''),
              mode: data.mode === 'normal' ? 'normal' : 'speedrun',
              linesUsed: Array.isArray(data.linesUsed) ? data.linesUsed : [],
              segmentsCount: Number(data.segmentsCount) || 0,
              stationsCount: Number(data.stationsCount) || 0,
              durationMs: Number(data.durationMs) || 0,
              incidentsCount: Number(data.incidentsCount) || 0,
              createdAtMs: toEpochMs(data.createdAt, Number(data.createdAtMs) || Date.now()),
            };
          });
          this.writeLocal(LOCAL_TRIPS_KEY, latestTrips);
          recompute();
        },
        err => {
          console.warn('Flux Firestore trajets en pause:', err);
        }
      );
    }

    return () => {
      unsubInc();
      this.tripListeners.delete(tripCb);
      unsubCloudTrips();
    };
  }

  /** Publishes an official Speedrun score for an authenticated account. */
  public async publishSpeedrunScore(
    run: Run,
    authorId: string,
    playerName: string
  ): Promise<void> {
    if (run.mode === 'normal' || !authorId) return;
    const trainSegments = run.segments.filter(s => s.mode !== 'transfer');
    const uniqueLines = Array.from(new Set(trainSegments.map(s => s.lineCode)));
    const durationMs = Math.max(1000, run.totalDurationMs || 0);
    if (uniqueLines.length === 0) return;

    const entry: SpeedrunLeaderboardEntry = {
      id: `lb_${run.id}`,
      authorId,
      playerName: playerName.trim() || 'Coureur IDF',
      durationMs,
      linesCompletedCount: uniqueLines.length,
      stationsCount: trainSegments.reduce((acc, s) => acc + (s.stationsCount || 0), 0),
      incidentsCount: run.incidents.length,
      isGrandChelem: uniqueLines.length >= 19,
      startStation: trainSegments[0]?.fromStation,
      endStation: trainSegments[trainSegments.length - 1]?.toStation || trainSegments[trainSegments.length - 1]?.fromStation,
      createdAtMs: Date.now(),
    };

    const existing = this.readLocal<SpeedrunLeaderboardEntry>(LOCAL_LEADERBOARD_KEY);
    this.writeLocal(LOCAL_LEADERBOARD_KEY, sortLeaderboard([entry, ...existing.filter(e => e.id !== entry.id)]));
    this.emitLocalLeaderboard();
    this.ensureChannel()?.postMessage({ type: 'leaderboard' });

    const db = getFirestoreDb();
    if (db) {
      try {
        await addDoc(collection(db, LEADERBOARD_COLLECTION), {
          ...entry,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Publication classement Speedrun échouée:', err);
      }
    }
  }

  /** Subscribes to Speedrun-only leaderboard entries sorted by lines conquered then fastest time. */
  public subscribeLeaderboard(callback: Listener<SpeedrunLeaderboardEntry[]>): () => void {
    this.ensureChannel();
    this.leaderboardListeners.add(callback);
    callback(sortLeaderboard(this.readLocal<SpeedrunLeaderboardEntry>(LOCAL_LEADERBOARD_KEY)));

    const db = getFirestoreDb();
    if (!db) {
      return () => {
        this.leaderboardListeners.delete(callback);
      };
    }

    const q = query(
      collection(db, LEADERBOARD_COLLECTION),
      orderBy('durationMs', 'asc'),
      limit(100)
    );

    const unsubCloud = onSnapshot(
      q,
      snapshot => {
        const entries: SpeedrunLeaderboardEntry[] = snapshot.docs.map(d => {
          const data = d.data();
          const linesCount = Number(data.linesCompletedCount) || 1;
          return {
            id: d.id,
            authorId: String(data.authorId || ''),
            playerName: String(data.playerName || 'Coureur IDF'),
            durationMs: Number(data.durationMs) || 0,
            linesCompletedCount: linesCount,
            stationsCount: Number(data.stationsCount) || 0,
            incidentsCount: Number(data.incidentsCount) || 0,
            isGrandChelem: Boolean(data.isGrandChelem ?? linesCount >= 19),
            startStation: data.startStation ? String(data.startStation) : undefined,
            endStation: data.endStation ? String(data.endStation) : undefined,
            createdAtMs: toEpochMs(data.createdAt, Number(data.createdAtMs) || Date.now()),
          };
        });
        const sorted = sortLeaderboard(entries);
        this.writeLocal(LOCAL_LEADERBOARD_KEY, sorted);
        callback(sorted);
      },
      err => {
        console.warn('Flux classement Speedrun en pause:', err);
      }
    );

    return () => {
      this.leaderboardListeners.delete(callback);
      unsubCloud();
    };
  }
}

function computeCommunityStats(
  trips: CommunityTripSummary[],
  incidents: CommunityIncident[]
): CommunityStats {
  const speedruns = trips.filter(t => t.mode === 'speedrun');
  const normals = trips.filter(t => t.mode === 'normal');

  const avg = (list: CommunityTripSummary[]) =>
    list.length === 0
      ? 0
      : Math.round(list.reduce((acc, t) => acc + t.durationMs, 0) / list.length);

  const lineCounts = new Map<string, number>();
  for (const inc of incidents) {
    lineCounts.set(inc.lineCode, (lineCounts.get(inc.lineCode) || 0) + inc.confirmations);
  }

  const topImpactedLines = Array.from(lineCounts.entries())
    .map(([lineCode, count]) => ({ lineCode, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    totalTrips: trips.length,
    speedrunTrips: speedruns.length,
    normalTrips: normals.length,
    activeIncidentsCount: incidents.length,
    topImpactedLines,
    avgNormalDurationMs: avg(normals),
    avgSpeedrunDurationMs: avg(speedruns),
  };
}

export const communityService = new CommunityService();
