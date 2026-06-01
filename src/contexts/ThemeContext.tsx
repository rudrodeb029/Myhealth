// HealthMind AI — Theme Context & Hook
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { Colors, getThemeColors } from '../theme/colors';
import type { ThemeMode } from '../theme/colors';

interface ThemeContextType {
  mode: ThemeMode;
  colors: typeof Colors.dark;
  brand: typeof Colors;
  bigTextMode: boolean;
  highContrast: boolean;
  toggleTheme: () => void;
  setBigTextMode: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const [mode, setMode] = useState<ThemeMode>(systemScheme === 'light' ? 'light' : 'dark');
  const [bigTextMode, setBigTextMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const toggleTheme = useCallback(() => {
    setMode(m => m === 'dark' ? 'light' : 'dark');
  }, []);

  const value = useMemo(() => ({
    mode,
    colors: getThemeColors(mode),
    brand: Colors,
    bigTextMode,
    highContrast,
    toggleTheme,
    setBigTextMode,
    setHighContrast,
  }), [mode, bigTextMode, highContrast, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
