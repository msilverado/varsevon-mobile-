import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Varsevon web kimliği (assets/varsevon-web-kimlik.css)
export const brand = {
  ink: '#152B40',
  navy: '#091D2A',
  electric: '#87C840',
  gold: '#B6945A',
  surface: '#F5F8F9',
  muted: '#617383',
};

export type ThemeName = 'light' | 'dark' | 'midnight';

export type Palette = {
  name: ThemeName;
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
  header: string;
  headerText: string;
  danger: string;
  success: string;
  statusBar: 'light' | 'dark';
};

export const palettes: Record<ThemeName, Palette> = {
  light: {
    name: 'light', bg: brand.surface, card: '#FFFFFF', text: brand.ink, muted: brand.muted,
    border: '#DCE4E8', accent: brand.electric, accentText: brand.navy, header: '#FFFFFF',
    headerText: brand.ink, danger: '#B3261E', success: '#2E7D32', statusBar: 'dark',
  },
  dark: {
    name: 'dark', bg: '#111417', card: '#1B2025', text: '#E8EEF1', muted: '#9AAAB6',
    border: '#2B333A', accent: brand.electric, accentText: brand.navy, header: '#1B2025',
    headerText: '#E8EEF1', danger: '#F2B8B5', success: '#A6E265', statusBar: 'light',
  },
  midnight: {
    name: 'midnight', bg: brand.navy, card: '#10293A', text: '#EAF2F5', muted: '#9DB4C0',
    border: '#1E3C50', accent: brand.electric, accentText: brand.navy, header: '#0C2333',
    headerText: '#EAF2F5', danger: '#F2B8B5', success: '#A6E265', statusBar: 'light',
  },
};

export const themeLabels: Record<ThemeName, [string, string]> = {
  light: ['Açık', 'Light'], dark: ['Koyu', 'Dark'], midnight: ['Gece Mavisi', 'Midnight Blue'],
};

type Ctx = { p: Palette; theme: ThemeName; setTheme: (t: ThemeName) => void };
const ThemeCtx = createContext<Ctx>({ p: palettes.light, theme: 'light', setTheme: () => {} });
const KEY = 'varsevon-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>('light');
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'midnight') setThemeState(v);
    });
  }, []);
  const value = useMemo<Ctx>(() => ({
    p: palettes[theme],
    theme,
    setTheme: (t) => { setThemeState(t); AsyncStorage.setItem(KEY, t).catch(() => {}); },
  }), [theme]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
