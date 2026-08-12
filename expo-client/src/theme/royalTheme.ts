import { royalFonts } from './royalFonts';

export const royalTheme = {
  colors: {
    background: '#00120f',
    backgroundDeep: '#000b09',
    surface: 'rgba(255,255,255,0.055)',
    surfaceStrong: 'rgba(255,255,255,0.095)',
    border: 'rgba(244,183,68,0.18)',
    borderStrong: 'rgba(244,183,68,0.38)',
    gold: '#f4b744',
    goldSoft: '#ffd275',
    goldDark: '#9a6a21',
    goldOnDark: '#130d05',
    goldSurface: 'rgba(244,183,68,0.08)',
    goldSurfaceStrong: 'rgba(244,183,68,0.16)',
    emerald: '#01392f',
    emeraldSoft: '#045848',
    tealAccent: '#20efe3',
    text: '#ffffff',
    textMuted: 'rgba(255,255,255,0.66)',
    textFaint: 'rgba(255,255,255,0.42)',
    danger: '#ff6b6b',
    navBackground: 'rgba(0,22,18,0.94)',
  },
  fonts: royalFonts,
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 22,
    xl: 30,
    xxl: 42,
  },
  radius: {
    sm: 12,
    md: 18,
    lg: 26,
    xl: 34,
    pill: 999,
  },
  typography: {
    display: 42,
    title: 28,
    subtitle: 18,
    body: 14,
    caption: 11,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.32,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

export type RoyalTheme = typeof royalTheme;
