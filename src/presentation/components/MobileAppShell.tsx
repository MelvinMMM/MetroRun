'use client';

import React from 'react';
import { AppTheme } from '../hooks/useTheme';
import { IosStatusBar } from './IosStatusBar';

interface MobileAppShellProps {
  theme: AppTheme;
  children: React.ReactNode;
}

const THEME_CONTAINER_CLASSES: Record<AppTheme, string> = {
  dark: 'bg-[#000000] text-slate-100',
  violet_orange: 'bg-[#0b0518] text-slate-100',
  light: 'bg-[#f4f6fb] text-slate-900',
};

const THEME_INNER_CLASSES: Record<AppTheme, string> = {
  dark: 'bg-[#07090e] border-white/10 shadow-[0_0_60px_rgba(0,0,0,0.9)]',
  violet_orange: 'bg-[#100922] border-violet-500/20 shadow-[0_0_60px_rgba(139,92,246,0.3)]',
  light: 'bg-[#ffffff] border-black/10 shadow-[0_10px_40px_rgba(0,0,0,0.08)] text-slate-900',
};

/** Shared mobile-first viewport frame preserving active theme across pages. */
export const MobileAppShell: React.FC<MobileAppShellProps> = ({ theme, children }) => {
  return (
    <div
      className={`min-h-screen flex flex-col items-center selection:bg-orange-500 selection:text-white transition-colors duration-300 ${THEME_CONTAINER_CLASSES[theme]}`}
    >
      <div
        className={`w-full max-w-md min-h-screen flex flex-col border-x transition-colors duration-300 relative ${THEME_INNER_CLASSES[theme]}`}
      >
        <IosStatusBar />
        {children}
      </div>
    </div>
  );
};
