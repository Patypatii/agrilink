/**
 * AgriLink AI — Design Tokens
 * Single source of truth for colours, typography, and spacing.
 */

import { Platform } from 'react-native';

// ── Brand ──────────────────────────────────────────────────────────────────
export const Primary = '#136dec';
export const PrimaryMuted = 'rgba(19,109,236,0.2)'; // Increased opacity for visibility

// ── Semantic colour maps ───────────────────────────────────────────────────
export const Colors = {
  light: {
    // Text
    text: '#0f172a',        // slate-900
    textMuted: '#64748b',   // slate-500
    textSubtle: '#94a3b8',  // slate-400

    // Backgrounds
    background: '#f6f7f8',  // background-light
    card: '#ffffff',
    surface: '#f1f5f9',     // slate-100

    // Brand
    tint: Primary,
    tintMuted: PrimaryMuted,

    // Border
    border: '#e2e8f0',      // slate-200

    // Status
    success: '#10b981',     // emerald-500
    successMuted: 'rgba(16,185,129,0.1)',
    warning: '#f59e0b',
    danger: '#ef4444',

    // Nav
    icon: '#687076',
    tabIconDefault: '#94a3b8',
    tabIconSelected: Primary,
  },
  dark: {
    text: '#f1f5f9',        // slate-100
    textMuted: '#94a3b8',   // slate-400
    textSubtle: '#64748b',  // slate-500

    background: '#101822',  // background-dark
    card: '#0f172a',        // slate-900
    surface: '#1e293b',     // slate-800

    tint: Primary,
    tintMuted: PrimaryMuted,

    border: '#1e293b',      // slate-800

    success: '#10b981',
    successMuted: 'rgba(16,185,129,0.1)',
    warning: '#f59e0b',
    danger: '#ef4444',

    icon: '#9BA1A6',
    tabIconDefault: '#94a3b8',
    tabIconSelected: '#ffffff',
  },
};

// ── Spacing ────────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// ── Border radius (Aligning with Tailwind: lg=8, xl=12) ───────────────────
export const Radius = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  '2xl': 16,
  full: 9999,
};

// ── Fonts ──────────────────────────────────────────────────────────────────
export const Fonts = Platform.select({
  ios: {
    sans: 'Inter',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Inter',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

