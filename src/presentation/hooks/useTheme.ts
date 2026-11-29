'use client';

import { useState, useCallback, useEffect } from 'react';

export type AppTheme = 'dark' | 'light' | 'violet_orange';

const THEME_STORAGE_KEY = 'metrorun_theme_v1';
const THEME_EVENT = 'metrorun-theme-change';

function readStoredTheme(): AppTheme {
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
}

export function useTheme() {
  const [theme, setTheme] = useState<AppTheme>(readStoredTheme);

  useEffect(() => {
    const syncTheme = () => setTheme(readStoredTheme());
    window.addEventListener(THEME_EVENT, syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      window.removeEventListener(THEME_EVENT, syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const changeTheme = useCallback((newTheme: AppTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch (e) {
      console.warn('Erreur sauvegarde theme:', e);
    }
  }, []);

  return {
    theme,
    changeTheme,
  };
}
