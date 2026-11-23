'use client';

import React from 'react';
import { AppTheme } from '../hooks/useTheme';
import { Check, Moon, Sun, Flame, Sparkles } from 'lucide-react';

interface ThemeSelectorViewProps {
  currentTheme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
}

export const ThemeSelectorView: React.FC<ThemeSelectorViewProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  const themes = [
    {
      id: 'dark' as AppTheme,
      name: 'Dark Obsidian',
      description: 'Noir profond OLED, contraste maximal et style iOS Dark épuré.',
      icon: Moon,
      colors: ['#000000', '#121522', '#8B5CF6', '#FF7700'],
    },
    {
      id: 'violet_orange' as AppTheme,
      name: 'Violet & Orange',
      description: 'L\'identité phare MetroRun : dégradés vibrants et reflets néon.',
      icon: Flame,
      colors: ['#0D071E', '#20103A', '#A855F7', '#FF8A00'],
    },
    {
      id: 'light' as AppTheme,
      name: 'Apple Studio Light',
      description: 'Fond ivoire lumineux, cartes blanches pures et typographies franches.',
      icon: Sun,
      colors: ['#F8F9FD', '#FFFFFF', '#7C3AED', '#EA580C'],
    },
  ];

  return (
    <div className="flex flex-col gap-4 pb-28 pt-2">
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-orange-400" />
          Personnalisation & Thèmes
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Choisis l&apos;ambiance visuelle de ton tableau de bord de speedrun.
        </p>
      </div>

      <div className="space-y-3 pt-2">
        {themes.map(t => {
          const isSelected = currentTheme === t.id;
          const Icon = t.icon;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTheme(t.id)}
              className={`w-full p-4 rounded-3xl text-left border transition-all duration-200 active:scale-[0.99] flex flex-col gap-3 ${
                isSelected
                  ? 'bg-gradient-to-r from-violet-600/15 to-orange-500/15 border-orange-500/60 shadow-[0_0_20px_rgba(255,153,0,0.2)]'
                  : 'bg-[#10131f] hover:bg-[#161a2b] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                    isSelected ? 'bg-orange-500 text-white border-orange-400' : 'bg-slate-800 text-slate-400 border-white/10'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{t.name}</h3>
                    <p className="text-[11px] text-slate-400">{t.description}</p>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Palette d'échantillons */}
              <div className="flex items-center gap-2 pl-1">
                {t.colors.map((c, i) => (
                  <div
                    key={i}
                    style={{ backgroundColor: c }}
                    className="w-6 h-6 rounded-full border border-white/20 shadow-sm"
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
