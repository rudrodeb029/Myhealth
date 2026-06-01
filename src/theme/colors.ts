// HealthMind AI — Premium Color System
// Curated health-themed palette with dark mode support

export const Colors = {
  // Brand Colors
  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  primaryDark: '#4A42D4',
  
  // Accent Colors
  accent: '#00D4AA',
  accentLight: '#33DDBB',
  accentDark: '#00A888',
  
  // Health Status Colors
  healthGreen: '#00E676',
  healthYellow: '#FFD600',
  healthOrange: '#FF9100',
  healthRed: '#FF5252',
  
  // Mood Colors
  moodHappy: '#FFD93D',
  moodNeutral: '#6BCB77',
  moodSad: '#4D96FF',
  moodAngry: '#FF6B6B',
  moodAnxious: '#C583FF',
  moodTired: '#748DA6',
  
  // Gradients (start, end)
  gradients: {
    primary: ['#6C63FF', '#4A42D4'],
    health: ['#00E676', '#00B8D4'],
    sunset: ['#FF6B6B', '#FFD93D'],
    ocean: ['#4D96FF', '#00D4AA'],
    purple: ['#C583FF', '#6C63FF'],
    dark: ['#1A1A2E', '#16213E'],
    card: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'],
    cardDark: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)'],
  },

  // Dark Theme
  dark: {
    background: '#0A0E21',
    surface: '#1A1F38',
    surfaceElevated: '#242942',
    card: '#1E2340',
    cardBorder: 'rgba(108, 99, 255, 0.2)',
    text: '#FFFFFF',
    textSecondary: '#8F94B0',
    textMuted: '#5A5F7D',
    divider: 'rgba(255, 255, 255, 0.08)',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },

  // Light Theme
  light: {
    background: '#F5F7FF',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    card: '#FFFFFF',
    cardBorder: 'rgba(108, 99, 255, 0.1)',
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    divider: 'rgba(0, 0, 0, 0.06)',
    overlay: 'rgba(0, 0, 0, 0.4)',
  },
} as const;

// Helper to get theme colors
export type ThemeMode = 'dark' | 'light';
export const getThemeColors = (mode: ThemeMode) => mode === 'dark' ? Colors.dark : Colors.light;
