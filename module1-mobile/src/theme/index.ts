/**
 * TBGenSurv Design System
 * Premium dark clinical UI — world-class health surveillance aesthetic
 */

// ── COLOUR PALETTE ────────────────────────────────────────────────────
export const Colors = {
  // Brand
  primary:        '#1F4E79',   // Deep navy
  primaryLight:   '#2E75B6',   // Action blue
  primaryDark:    '#0D2D4A',   // Darker navy

  // Accent
  teal:           '#0F7B6C',   // Success / compliant
  tealLight:      '#14B8A6',   // Lighter teal
  tealMuted:      '#0F7B6C30', // Teal with opacity

  amber:          '#F59E0B',   // Warning / at risk
  amberLight:     '#FCD34D',
  amberMuted:     '#F59E0B25',

  red:            '#DC2626',   // Danger / overdue
  redLight:       '#EF4444',
  redMuted:       '#DC262625',

  green:          '#16A34A',   // Complete / safe
  greenLight:     '#22C55E',
  greenMuted:     '#16A34A25',

  purple:         '#7C3AED',   // Secondary accent
  purpleMuted:    '#7C3AED25',

  // Surfaces (dark theme)
  background:     '#060E1A',   // Deepest background
  surface:        '#0F172A',   // Main surface
  surfaceCard:    '#1E293B',   // Card background
  surfaceElevated:'#243447',   // Elevated card
  surfaceInput:   '#1E293B',   // Input background
  surfaceBorder:  '#334155',   // Border / divider

  // Text
  textPrimary:    '#F8FAFC',   // White text
  textSecondary:  '#94A3B8',   // Muted text
  textTertiary:   '#64748B',   // Very muted
  textInverse:    '#0F172A',   // Text on light bg

  // Status
  statusOnTrack:  '#16A34A',
  statusAtRisk:   '#F59E0B',
  statusOverdue:  '#DC2626',
  statusComplete: '#2E75B6',
  statusPending:  '#64748B',

  // Misc
  white:          '#FFFFFF',
  black:          '#000000',
  transparent:    'transparent',

  // Gradients (used as array in LinearGradient)
  gradientNavy:   ['#0D2D4A', '#1F4E79'],
  gradientCard:   ['#1E293B', '#243447'],
  gradientTeal:   ['#0F7B6C', '#14B8A6'],
  gradientDanger: ['#7F1D1D', '#DC2626'],
  gradientAmber:  ['#78350F', '#F59E0B'],
};

// ── TYPOGRAPHY ────────────────────────────────────────────────────────
export const Typography = {
  // Font families (loaded via expo-font)
  fontFamily: {
    regular:    'Inter-Regular',
    medium:     'Inter-Medium',
    semiBold:   'Inter-SemiBold',
    bold:       'Inter-Bold',
    extraBold:  'Inter-ExtraBold',
    mono:       'JetBrainsMono-Regular',
    monoBold:   'JetBrainsMono-Bold',
  },

  // Font sizes
  size: {
    xs:   10,
    sm:   12,
    base: 14,
    md:   16,
    lg:   18,
    xl:   20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 38,
  },

  // Line heights
  lineHeight: {
    tight:  1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Letter spacing
  tracking: {
    tight:  -0.5,
    normal: 0,
    wide:   0.5,
    wider:  1,
    widest: 2,
  },
};

// ── SPACING ───────────────────────────────────────────────────────────
export const Spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

// ── BORDER RADIUS ─────────────────────────────────────────────────────
export const Radius = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   18,
  '2xl': 24,
  full: 9999,
};

// ── SHADOWS ───────────────────────────────────────────────────────────
export const Shadows = {
  sm: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius:  3,
    elevation:     2,
  },
  md: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius:  8,
    elevation:     5,
  },
  lg: {
    shadowColor:   '#1F4E79',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius:  16,
    elevation:     10,
  },
  glow: (color: string) => ({
    shadowColor:   color,
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius:  12,
    elevation:     8,
  }),
};

// ── STATUS HELPERS ────────────────────────────────────────────────────
export const getStatusColor = (status: string): string => {
  const map: Record<string, string> = {
    REGISTERED:    Colors.primaryLight,
    IN_TRANSIT:    Colors.amber,
    RECEIVED_NMRL: Colors.teal,
    PROCESSING:    Colors.purple,
    SEQUENCING:    Colors.purple,
    COMPLETE:      Colors.green,
    REJECTED:      Colors.red,
    OVERDUE:       Colors.red,
    ON_TRACK:      Colors.green,
    AT_RISK:       Colors.amber,
    COMPLIANT:     Colors.green,
    NON_COMPLIANT: Colors.red,
  };
  return map[status?.toUpperCase()] || Colors.textTertiary;
};

export const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    REGISTERED:    'Registered',
    IN_TRANSIT:    'In Transit',
    RECEIVED_NMRL: 'Received at NMRL',
    PROCESSING:    'Processing',
    SEQUENCING:    'WGS Sequencing',
    COMPLETE:      'Complete',
    REJECTED:      'Rejected',
    OVERDUE:       'Overdue',
    ON_TRACK:      'On Track',
    AT_RISK:       'At Risk',
  };
  return map[status?.toUpperCase()] || status;
};

export const getComplianceColor = (days: number | null, received: boolean): string => {
  if (received) return Colors.green;
  if (!days) return Colors.textTertiary;
  if (days > 7)  return Colors.red;
  if (days >= 5) return Colors.amber;
  return Colors.green;
};
