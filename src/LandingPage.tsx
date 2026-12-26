import React, { useCallback, useRef, useState } from 'react';
import { getLandingColors } from './landing/theme';
import { LandingHeader } from './landing/components/LandingHeader';
import { LandingHero } from './landing/components/LandingHero';
import { LandingFeatures } from './landing/components/LandingFeatures';
import { LandingComparison } from './landing/components/LandingComparison';
import { LandingFooter } from './landing/components/LandingFooter';

interface LandingPageProps {
  isDark: boolean;
  lang: 'tr' | 'en';
  onOpenStudio: () => void;
  onOpenDocs: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isDark, lang, onOpenStudio, onOpenDocs, onToggleTheme, onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const colors = getLandingColors(isDark);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = useCallback((key: string, value: string) => {
    try {
      navigator.clipboard?.writeText(value)?.catch(() => {});
    } catch {
      // Ignore restricted clipboard environments
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setCopiedKey(key);
    timerRef.current = setTimeout(() => setCopiedKey(null), 1800);
  }, []);

  const backdrop = isDark
    ? [
        'radial-gradient(ellipse 58% 36% at 18% 6%, rgba(37, 99, 235, 0.22), transparent 72%)',
        'radial-gradient(ellipse 52% 34% at 82% 8%, rgba(124, 58, 237, 0.22), transparent 72%)',
        'radial-gradient(ellipse 46% 30% at 50% 18%, rgba(13, 148, 136, 0.16), transparent 72%)',
        'radial-gradient(ellipse 28% 20% at 72% 24%, rgba(251, 191, 36, 0.08), transparent 70%)',
      ].join(', ')
    : [
        'radial-gradient(ellipse 58% 36% at 18% 6%, rgba(37, 99, 235, 0.12), transparent 72%)',
        'radial-gradient(ellipse 52% 34% at 82% 8%, rgba(124, 58, 237, 0.12), transparent 72%)',
        'radial-gradient(ellipse 46% 30% at 50% 18%, rgba(13, 148, 136, 0.10), transparent 72%)',
        'radial-gradient(ellipse 28% 20% at 72% 24%, rgba(217, 119, 6, 0.07), transparent 70%)',
      ].join(', ');

  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.bg, backgroundImage: backdrop, color: colors.text }}>
      <LandingHeader isDark={isDark} isTR={isTR} colors={colors} onOpenDocs={onOpenDocs} onOpenStudio={onOpenStudio} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
      <LandingHero isDark={isDark} isTR={isTR} lang={lang} colors={colors} copiedKey={copiedKey} onCopy={handleCopy} onOpenStudio={onOpenStudio} onOpenDocs={onOpenDocs} />
      <LandingFeatures isDark={isDark} isTR={isTR} colors={colors} />
      <LandingComparison isTR={isTR} colors={colors} />
      <LandingFooter isTR={isTR} colors={colors} onOpenDocs={onOpenDocs} onOpenStudio={onOpenStudio} />
    </div>
  );
};
