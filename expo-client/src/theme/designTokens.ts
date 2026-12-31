/**
 * Standardized Ceylon Royal Travels mobile design tokens.
 * Preserves brand palette (deep emerald, restrained warm gold, warm ivory)
 * with consistent editorial typography hierarchy and accessible touch targets.
 */
export const designTokens = {
  color: {
    canvas: '#041c18',
    surface: '#0e2b25',
    surfaceElevated: '#10352d',
    surfaceSubtle: 'rgba(255, 255, 255, 0.045)',
    border: 'rgba(212, 175, 55, 0.22)',
    borderSubtle: 'rgba(255, 255, 255, 0.10)',
    gold: '#f1c575',
    goldSoft: '#ffdb96',
    ivory: '#f7f3ea',
    textPrimary: '#f7f3ea',
    textMuted: 'rgba(247, 243, 234, 0.74)',
    textSubtle: 'rgba(247, 243, 234, 0.54)',
    success: '#4ade80',
    warning: '#fbbf24',
    danger: '#f87171',
  },
  typography: {
    heroTitle: { fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
    screenTitle: { fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
    sectionHeading: { fontSize: 18, lineHeight: 24, letterSpacing: 0.1 },
    cardTitle: { fontSize: 15, lineHeight: 20, letterSpacing: 0.05 },
    body: { fontSize: 14, lineHeight: 21 },
    caption: { fontSize: 12, lineHeight: 16 },
    buttonLabel: { fontSize: 14, lineHeight: 18, letterSpacing: 0.3 },
    kicker: { fontSize: 10, lineHeight: 14, letterSpacing: 1.5 },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    pill: 999,
  },
  touchTargetMin: 44,
  maxFontSizeMultiplier: 1.45,
} as const;
