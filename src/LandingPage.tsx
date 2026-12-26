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

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.bg,
        backgroundImage: isDark
          ? 'radial-gradient(ellipse 85% 50% at 50% -10%, rgba(14,165,233,0.18) 0%, rgba(124,58,237,0.16) 40%, rgba(6,7,11,0) 80%)'
          : 'radial-gradient(ellipse 85% 50% at 50% -10%, rgba(14,165,233,0.12) 0%, rgba(124,58,237,0.08) 40%, rgba(250,249,254,0) 80%)',
        color: colors.text,
      }}
    >
      <LandingHeader isDark={isDark} isTR={isTR} colors={colors} onOpenDocs={onOpenDocs} onOpenStudio={onOpenStudio} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
      <LandingHero isDark={isDark} isTR={isTR} lang={lang} colors={colors} copiedKey={copiedKey} onCopy={handleCopy} onOpenStudio={onOpenStudio} onOpenDocs={onOpenDocs} />
      <LandingFeatures isTR={isTR} colors={colors} />
      <LandingComparison isTR={isTR} colors={colors} />
      <LandingFooter isTR={isTR} colors={colors} onOpenDocs={onOpenDocs} onOpenStudio={onOpenStudio} />
    </div>
  );
};
