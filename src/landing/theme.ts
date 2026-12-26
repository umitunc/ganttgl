export interface LandingColors {
  bg: string;
  card: string;
  cardBorder: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  ctaGradient: string;
}

export const GITHUB_REPO_URL = 'https://github.com/umitunc/ganttgl';
export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/ganttgl';

export function getLandingColors(isDark: boolean): LandingColors {
  return {
    bg: isDark ? '#06070B' : '#FAF9FE',
    card: isDark ? 'rgba(15, 23, 42, 0.72)' : '#FFFFFF',
    cardBorder: isDark ? 'rgba(56, 189, 248, 0.2)' : 'rgba(37, 99, 235, 0.14)',
    border: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
    text: isDark ? '#F9FAFB' : '#0B081B',
    muted: isDark ? '#9CA3AF' : '#5E6478',
    accent: isDark ? '#38BDF8' : '#2563EB',
    ctaGradient: 'linear-gradient(135deg, #1E40AF 0%, #0284C7 50%, #0D9488 100%)',
  };
}
