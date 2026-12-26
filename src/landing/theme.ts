export interface LandingColors {
  bg: string;
  card: string;
  cardBorder: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  blue: string;
  teal: string;
  purple: string;
  amber: string;
  ctaGradient: string;
}

export const GITHUB_REPO_URL = 'https://github.com/umitunc/ganttgl';
export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/ganttgl';

export function getLandingColors(isDark: boolean): LandingColors {
  return {
    bg: isDark ? '#06070B' : '#FAF9FE',
    card: isDark ? 'rgba(15, 23, 42, 0.76)' : 'rgba(255, 255, 255, 0.92)',
    cardBorder: isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(124, 58, 237, 0.14)',
    border: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
    text: isDark ? '#F9FAFB' : '#0B081B',
    muted: isDark ? '#9CA3AF' : '#5E6478',
    accent: isDark ? '#38BDF8' : '#2563EB',
    blue: isDark ? '#38BDF8' : '#2563EB',
    teal: isDark ? '#2DD4BF' : '#0D9488',
    purple: isDark ? '#A78BFA' : '#7C3AED',
    amber: isDark ? '#FBBF24' : '#D97706',
    ctaGradient: 'linear-gradient(135deg, #2563EB 0%, #0D9488 55%, #7C3AED 100%)',
  };
}
