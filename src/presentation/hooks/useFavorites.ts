'use client';

import { useState, useEffect, useCallback } from 'react';
import { FavoriteRoute } from '@/domain/community-types';
import { userCloudService } from '@/services/user-cloud-service';

/** Subscribes to the signed-in user's favorite starting routes. */
export function useFavorites(uid?: string) {
  const [favorites, setFavorites] = useState<FavoriteRoute[]>([]);

  useEffect(() => {
    return userCloudService.subscribeFavorites(uid, setFavorites);
  }, [uid]);

  const addFavorite = useCallback(
    async (fav: Omit<FavoriteRoute, 'id' | 'createdAtMs'>) => {
      if (!uid) return;
      const saved = await userCloudService.saveFavorite(uid, fav);
      setFavorites(prev => [saved, ...prev.filter(f => f.id !== saved.id)]);
    },
    [uid]
  );

  const removeFavorite = useCallback(
    async (favoriteId: string) => {
      if (!uid) return;
      setFavorites(prev => prev.filter(f => f.id !== favoriteId));
      await userCloudService.removeFavorite(uid, favoriteId);
    },
    [uid]
  );

  return { favorites, addFavorite, removeFavorite };
}
