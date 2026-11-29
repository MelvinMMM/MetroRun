import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { FavoriteRoute } from '@/domain/community-types';
import { PlayerProfile } from '@/domain/gamification';
import { Run } from '@/domain/types';
import { getFirestoreDb } from '@/infrastructure/firebase/firebase-client';

const LOCAL_FAVORITES_PREFIX = 'metrorun_favorites_v1_';

function readLocalFavorites(uid: string): FavoriteRoute[] {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = localStorage.getItem(`${LOCAL_FAVORITES_PREFIX}${uid}`);
    return raw ? (JSON.parse(raw) as FavoriteRoute[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFavorites(uid: string, favorites: FavoriteRoute[]): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    localStorage.setItem(`${LOCAL_FAVORITES_PREFIX}${uid}`, JSON.stringify(favorites));
  } catch {
    // Ignore storage quota errors
  }
}

class UserCloudService {
  /** Saves a personal run inside users/{uid}/runs/{runId} when Firestore is active. */
  public async savePersonalRun(uid: string, run: Run): Promise<void> {
    const db = getFirestoreDb();
    if (!db || !uid) return;
    try {
      await setDoc(doc(db, 'users', uid, 'runs', run.id), {
        ...run,
        syncedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Sync cloud trajet personnel échouée:', err);
    }
  }

  /** Saves user's XP/ranks profile inside users/{uid}. */
  public async syncProfile(uid: string, profile: PlayerProfile): Promise<void> {
    const db = getFirestoreDb();
    if (!db || !uid) return;
    try {
      await setDoc(
        doc(db, 'users', uid),
        { profile, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err) {
      console.warn('Sync cloud profil échouée:', err);
    }
  }

  /** Subscribes to user's saved favorite routes (Firestore + local mirror). */
  public subscribeFavorites(
    uid: string | undefined,
    callback: (favorites: FavoriteRoute[]) => void
  ): () => void {
    if (!uid) {
      callback([]);
      return () => {};
    }

    callback(readLocalFavorites(uid));

    const db = getFirestoreDb();
    if (!db) return () => {};

    const q = query(
      collection(db, 'users', uid, 'favorites'),
      orderBy('createdAtMs', 'desc')
    );

    return onSnapshot(
      q,
      snap => {
        const items = snap.docs.map(d => d.data() as FavoriteRoute);
        writeLocalFavorites(uid, items);
        callback(items);
      },
      err => {
        console.warn('Flux favoris cloud en pause:', err);
      }
    );
  }

  public async saveFavorite(uid: string, fav: Omit<FavoriteRoute, 'id' | 'createdAtMs'>): Promise<FavoriteRoute> {
    const item: FavoriteRoute = {
      ...fav,
      id: `fav_${Date.now()}`,
      createdAtMs: Date.now(),
    };
    const next = [item, ...readLocalFavorites(uid).filter(
      f => !(f.lineCode === fav.lineCode && f.stationName === fav.stationName && f.direction === fav.direction)
    )];
    writeLocalFavorites(uid, next);

    const db = getFirestoreDb();
    if (db) {
      try {
        await setDoc(doc(db, 'users', uid, 'favorites', item.id), {
          ...item,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Sauvegarde favori cloud échouée:', err);
      }
    }
    return item;
  }

  public async removeFavorite(uid: string, favoriteId: string): Promise<void> {
    const next = readLocalFavorites(uid).filter(f => f.id !== favoriteId);
    writeLocalFavorites(uid, next);

    const db = getFirestoreDb();
    if (db) {
      try {
        await deleteDoc(doc(db, 'users', uid, 'favorites', favoriteId));
      } catch (err) {
        console.warn('Suppression favori cloud échouée:', err);
      }
    }
  }
}

export const userCloudService = new UserCloudService();
