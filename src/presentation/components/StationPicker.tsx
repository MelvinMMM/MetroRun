'use client';

import React, { useState, useMemo } from 'react';
import { Station } from '@/domain/types';
import { Search, MapPin } from 'lucide-react';
import { LineBadge } from './LineBadge';

interface StationPickerProps {
  stations: Station[];
  selectedStation?: string;
  onSelectStation: (stationName: string) => void;
  label?: string;
  placeholder?: string;
}

export const StationPicker: React.FC<StationPickerProps> = ({
  stations,
  selectedStation,
  onSelectStation,
  label = 'Sélectionner la station',
  placeholder = 'Rechercher une station...',
}) => {
  const [search, setSearch] = useState('');

  const filteredStations = useMemo(() => {
    if (!search.trim()) return stations;
    const q = search.toLowerCase();
    return stations.filter(s => s.name.toLowerCase().includes(q));
  }, [stations, search]);

  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
          {label}
        </label>
      )}

      {/* Input de recherche */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Liste des stations défilable */}
      <div className="max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
        {filteredStations.length === 0 ? (
          <p className="text-xs text-slate-500 py-3 text-center">Aucune station trouvée</p>
        ) : (
          filteredStations.map(st => {
            const isSelected = selectedStation?.toLowerCase() === st.name.toLowerCase();
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st.name)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-sm transition-all border ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold'
                    : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span className="truncate">{st.name}</span>
                </div>

                {st.transfers && st.transfers.length > 0 && (
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {st.transfers.slice(0, 3).map(tr => (
                      <LineBadge key={tr} code={tr} size="sm" />
                    ))}
                    {st.transfers.length > 3 && (
                      <span className="text-[10px] text-slate-400 font-mono">+{st.transfers.length - 3}</span>
                    )}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
