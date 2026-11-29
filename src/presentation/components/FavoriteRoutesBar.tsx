'use client';

import React from 'react';
import { FavoriteRoute } from '@/domain/community-types';
import { LineBadge } from './LineBadge';
import { Star, Trash2 } from 'lucide-react';

interface FavoriteRoutesBarProps {
  favorites: FavoriteRoute[];
  onLaunchFavorite: (fav: FavoriteRoute) => void;
  onRemoveFavorite: (id: string) => void;
}

/** 1-tap horizontal list of a signed-in user's favorite starting routes. */
export const FavoriteRoutesBar: React.FC<FavoriteRoutesBarProps> = ({
  favorites,
  onLaunchFavorite,
  onRemoveFavorite,
}) => {
  if (favorites.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300/90 flex items-center gap-1 px-1">
        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
        Mes départs favoris (1 clic)
      </span>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar-x">
        {favorites.map(fav => (
          <div
            key={fav.id}
            className="shrink-0 flex items-center gap-2 bg-[#10131f] border border-amber-500/30 rounded-2xl px-2.5 py-2 shadow-sm"
          >
            <button
              type="button"
              onClick={() => onLaunchFavorite(fav)}
              className="flex items-center gap-2 text-left hover:opacity-90"
            >
              <LineBadge code={fav.lineCode} size="sm" />
              <div className="max-w-[155px]">
                <span className="text-[11px] font-bold text-white block truncate">
                  {fav.stationName}
                </span>
                <span className="text-[9px] font-mono text-slate-400 block truncate">
                  → {fav.direction}
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onRemoveFavorite(fav.id)}
              aria-label="Supprimer ce favori"
              className="p-1 text-slate-500 hover:text-rose-400"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
