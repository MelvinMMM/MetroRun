'use client';

import React, { useState, useMemo } from 'react';
import { Station } from '@/domain/types';
import { isSameStationName, matchesStationQuery } from '@/domain/text-utils';
import { Search, MapPin, X } from 'lucide-react';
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
    return stations.filter(s => matchesStationQuery(s.name, search));
  }, [stations, search]);

  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block">
          {label}
        </label>
      )}

      {/* Input de recherche façon pupitre */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#07090e] border border-violet-900/40 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 font-medium transition-all"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Effacer la recherche"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Liste des stations défilable */}
      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
        {filteredStations.length === 0 ? (
          <p className="text-xs text-slate-500 py-3 text-center font-mono">Aucune station trouvée</p>
        ) : (
          filteredStations.map(st => {
            const isSelected = selectedStation ? isSameStationName(selectedStation, st.name) : false;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation(st.name)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-all border ${
                  isSelected
                    ? 'bg-gradient-to-r from-orange-500/20 to-violet-500/20 border-orange-500/60 text-white font-bold shadow-[0_0_10px_rgba(255,153,0,0.25)]'
                    : 'bg-[#090b13] hover:bg-[#121624] border-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-orange-400' : 'text-slate-500'}`} />
                  <span className="truncate">{st.name}</span>
                </div>

                {st.transfers && st.transfers.length > 0 && (
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {st.transfers.slice(0, 3).map(tr => (
                      <LineBadge key={tr} code={tr} size="sm" />
                    ))}
                    {st.transfers.length > 3 && (
                      <span className="text-[9px] text-slate-400 font-mono">+{st.transfers.length - 3}</span>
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
