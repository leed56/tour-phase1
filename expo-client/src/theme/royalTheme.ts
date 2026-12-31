import { royalFonts } from './royalFonts';

export const royalTheme = {
  colors: {
    background: '#041c18',
    backgroundDeep: '#000b09',
    surface: 'rgba(255,255,255,0.055)',
    surfaceStrong: 'rgba(255,255,255,0.095)',
    border: 'rgba(201,235,218,0.13)',
    borderStrong: 'rgba(244,183,68,0.38)',
    gold: '#f1c575',
    goldSoft: '#ffdb96',
    goldDark: '#9a6a21',
    goldOnDark: '#130d05',
    goldSurface: 'rgba(244,183,68,0.08)',
    goldSurfaceStrong: 'rgba(244,183,68,0.16)',
    emerald: '#01392f',
    emeraldSoft: '#045848',
    tealAccent: '#84d6be',
    text: '#ffffff',
    textMuted: '#b5c9c0',
    textFaint: '#96aea5',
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
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 2,
  },
} as const;

export type RoyalTheme = typeof royalTheme;
