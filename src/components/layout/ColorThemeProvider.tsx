// @ts-nocheck
'use client';

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { COLOR_THEMES, DEFAULT_COLOR_THEME } from '@/config/colorThemes';

const STORAGE_KEY = 'infinity-color-theme';
const ColorThemeContext = createContext(null);

function isKnownTheme(value) {
  return COLOR_THEMES.some((theme) => theme.value === value);
}

function subscribe(notify) {
  window.addEventListener('storage', notify);
  window.addEventListener('color-theme-change', notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('color-theme-change', notify);
  };
}

function readTheme() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return isKnownTheme(stored) ? stored : DEFAULT_COLOR_THEME;
}

function setColorTheme(nextTheme) {
  const safeTheme = isKnownTheme(nextTheme) ? nextTheme : DEFAULT_COLOR_THEME;
  window.localStorage.setItem(STORAGE_KEY, safeTheme);
  window.dispatchEvent(new Event('color-theme-change'));
}

export function ColorThemeProvider({ children }) {
  const colorTheme = useSyncExternalStore(subscribe, readTheme, () => DEFAULT_COLOR_THEME);

  useEffect(() => {
    document.documentElement.dataset.colorTheme = colorTheme;
  }, [colorTheme]);

  const value = useMemo(() => ({ colorTheme, setColorTheme, colorThemes: COLOR_THEMES }), [colorTheme]);

  return <ColorThemeContext.Provider value={value}>{children}</ColorThemeContext.Provider>;
}

export function useColorTheme() {
  const context = useContext(ColorThemeContext);
  if (!context) {
    throw new Error('useColorTheme must be used within ColorThemeProvider');
  }
  return context;
}
