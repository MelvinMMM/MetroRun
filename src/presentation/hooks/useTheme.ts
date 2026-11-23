'use client';

import { useState, useCallback } from 'react';

export type AppTheme = 'dark' | 'light' | 'violet_orange';

const THEME_STORAGE_KEY = 'metrorun_theme_v1';

export function useTheme() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as AppTheme;
      if (saved && ['dark', 'light', 'violet_orange'].includes(saved)) {
        return saved;
      }
    } catch (e) {
      console.warn('Erreur chargement theme initial:', e);
    }
    return 'dark';
  });

  const changeTheme = useCallback((newTheme: AppTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (e) {
      console.warn('Erreur sauvegarde theme:', e);
    }
  }, []);

  return {
    theme,
    changeTheme,
  };
}
