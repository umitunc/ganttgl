import type { GanttThemeName, GanttThemeTokens } from '../types/theme';

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const APPLE_LIGHT: GanttThemeTokens = {
  name: 'apple-light',
  isDark: false,
  bg: '#ffffff',
  bgElevated: '#f8fafc',
  bgSubtle: '#f1f5f9',
  bgGroupRow: '#f1f5f9',
  bgHighlightRow: '#fffbeb',
  bgHighlightRowHover: '#fef3c7',
  bgRowHover: '#eff6ff',
  bgToolbar: '#f8fafc',
  bgRuler: '#f8fafc',
  border: '#e2e8f0',
  borderStrong: '#cbd5e1',
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  accent: '#2563eb',
  accentSoft: 'rgba(37, 99, 235, 0.12)',
  accentText: '#1d4ed8',
  badgeHighlightBg: '#fef3c7',
  badgeHighlightFg: '#92400e',
  badgeHighlightBorder: 'rgba(217, 119, 6, 0.35)',
  danger: '#e11d48',
  shadow: '0 16px 40px rgba(15, 23, 42, 0.16)',
  popoverBg: '#ffffff',
  inputBg: '#f8fafc',
  scrollbarTrack: '#f1f5f9',
  scrollbarThumb: 'rgba(100, 116, 139, 0.36)',
  scrollbarThumbHover: 'rgba(37, 99, 235, 0.55)',
  fontFamily: FONT_FAMILY,
  canvasClear: [1, 1, 1, 1],
  canvasGroupRow: [0.945, 0.961, 0.976, 1],
  canvasZebraRow: [0.984, 0.988, 0.994, 1],
  canvasHighlightRow: [1, 0.984, 0.922, 1],
  canvasHoverRow: [0.145, 0.388, 0.922, 0.08],
  canvasDivider: [0.886, 0.91, 0.941, 1],
  canvasGridDay: [0.91, 0.929, 0.953, 0.85],
  canvasGridWeek: [0.796, 0.835, 0.882, 0.95],
  canvasGroupBar: [0.118, 0.161, 0.231, 0.92],
  canvasGroupBarHot: [0.145, 0.388, 0.922, 0.96],
  canvasTodayLine: [0.882, 0.114, 0.282, 0.85],
  canvasDependency: [0.392, 0.455, 0.545, 0.65],
  canvasProgressFill: [0, 0, 0, 0.22],
  canvasResizeHandle: [1, 1, 1, 0.92],
};

const APPLE_DARK: GanttThemeTokens = {
  name: 'apple-dark',
  isDark: true,
  bg: '#0c101a',
  bgElevated: '#131926',
  bgSubtle: '#1a2234',
  bgGroupRow: '#151d2e',
  bgHighlightRow: 'rgba(217, 119, 6, 0.10)',
  bgHighlightRowHover: 'rgba(217, 119, 6, 0.18)',
  bgRowHover: 'rgba(56, 189, 248, 0.10)',
  bgToolbar: '#111724',
  bgRuler: '#111724',
  border: 'rgba(148, 163, 184, 0.16)',
  borderStrong: 'rgba(148, 163, 184, 0.28)',
  text: '#f1f5f9',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  accent: '#38bdf8',
  accentSoft: 'rgba(56, 189, 248, 0.14)',
  accentText: '#7dd3fc',
  badgeHighlightBg: 'rgba(245, 158, 11, 0.18)',
  badgeHighlightFg: '#fcd34d',
  badgeHighlightBorder: 'rgba(245, 158, 11, 0.42)',
  danger: '#fb7185',
  shadow: '0 18px 48px rgba(0, 0, 0, 0.55)',
  popoverBg: '#131926',
  inputBg: '#0c101a',
  scrollbarTrack: '#0c101a',
  scrollbarThumb: 'rgba(148, 163, 184, 0.34)',
  scrollbarThumbHover: 'rgba(56, 189, 248, 0.58)',
  fontFamily: FONT_FAMILY,
  canvasClear: [0.047, 0.063, 0.102, 1],
  canvasGroupRow: [0.082, 0.114, 0.18, 1],
  canvasZebraRow: [0.063, 0.082, 0.133, 1],
  canvasHighlightRow: [0.851, 0.467, 0.024, 0.09],
  canvasHoverRow: [0.22, 0.741, 0.973, 0.1],
  canvasDivider: [0.58, 0.639, 0.722, 0.14],
  canvasGridDay: [0.58, 0.639, 0.722, 0.08],
  canvasGridWeek: [0.58, 0.639, 0.722, 0.2],
  canvasGroupBar: [0.58, 0.639, 0.722, 0.86],
  canvasGroupBarHot: [0.22, 0.741, 0.973, 0.95],
  canvasTodayLine: [0.984, 0.443, 0.522, 0.9],
  canvasDependency: [0.58, 0.639, 0.722, 0.55],
  canvasProgressFill: [1, 1, 1, 0.24],
  canvasResizeHandle: [1, 1, 1, 0.95],
};

const PRESETS: Record<GanttThemeName, GanttThemeTokens> = {
  light: { ...APPLE_LIGHT, name: 'light' },
  'apple-light': APPLE_LIGHT,
  dark: { ...APPLE_DARK, name: 'dark' },
  'apple-dark': APPLE_DARK,
};

/** Resolves a theme preset name or partial token overrides into full dual-bridge tokens. */
export function resolveGanttTheme(
  theme?: GanttThemeName | Partial<GanttThemeTokens>
): GanttThemeTokens {
  if (!theme) return APPLE_DARK;
  if (typeof theme === 'string') return PRESETS[theme] ?? APPLE_DARK;
  const base = theme.name ? PRESETS[theme.name] ?? APPLE_DARK : theme.isDark === false ? APPLE_LIGHT : APPLE_DARK;
  return { ...base, ...theme };
}

export const GANTT_THEME_PRESETS = PRESETS;
