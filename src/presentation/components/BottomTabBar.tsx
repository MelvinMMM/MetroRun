'use client';

import React from 'react';
import { Zap, Map, BarChart2, Palette } from 'lucide-react';
import { AlertManager } from '@/application/alert-manager';

export type TabId = 'run' | 'lines' | 'stats' | 'theme';

interface BottomTabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  isRunning?: boolean;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
  isRunning,
}) => {
  const tabs = [
    { id: 'run' as TabId, label: 'Course', icon: Zap, isBadge: isRunning },
    { id: 'lines' as TabId, label: 'Lignes', icon: Map },
    { id: 'stats' as TabId, label: 'Stats', icon: BarChart2 },
    { id: 'theme' as TabId, label: 'Thème', icon: Palette },
  ];

  const handleSelect = (tab: TabId) => {
    AlertManager.triggerVibration([30]);
    onTabChange(tab);
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 flex justify-center pb-5 pt-2 px-4 pointer-events-none">
      <div className="w-full max-w-sm pointer-events-auto bg-[#0a0c16]/90 backdrop-blur-2xl border border-white/10 rounded-full px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex items-center justify-around">
        {tabs.map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelect(t.id)}
              className={`relative flex flex-col items-center gap-1 py-1 px-3.5 rounded-full transition-all duration-200 active:scale-90 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Fond de l'onglet actif style capsule iOS */}
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-orange-500 rounded-full -z-10 shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
              )}

              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-current'}`} />
                {t.isBadge && !isActive && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
                )}
              </div>

              <span className={`text-[10px] font-sans font-bold tracking-tight ${isActive ? 'text-white' : 'text-slate-400'}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
