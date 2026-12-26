import React from 'react';
import { GanttGLLogo } from '../../components/GanttGLLogo';
import { MaterialIcon } from '../../components/MaterialIcon';
import { GITHUB_REPO_URL, type LandingColors } from '../theme';

interface LandingHeaderProps {
  isDark: boolean;
  isTR: boolean;
  colors: LandingColors;
  onOpenDocs: () => void;
  onOpenStudio: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  isDark, isTR, colors, onOpenDocs, onOpenStudio, onToggleLang, onToggleTheme,
}) => {
  const navBtn: React.CSSProperties = {
    border: 'none',
    background: 'transparent',
    color: colors.muted,
    fontSize: '13.5px',
    fontWeight: 600,
    cursor: 'pointer',
    padding: '6px 10px',
    borderRadius: '8px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
  };

  return (
    <header style={{ position: 'relative', zIndex: 20, maxWidth: '1200px', margin: '0 auto', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <GanttGLLogo size={32} />
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.02em', color: colors.text }}>GanttGL</span>
      </div>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <a href="#features" style={{ ...navBtn, textDecoration: 'none' }}>{isTR ? 'Özellikler' : 'Features'}</a>
        <a href="#compare" style={{ ...navBtn, textDecoration: 'none' }}>{isTR ? 'Karşılaştır' : 'Compare'}</a>
        <button type="button" onClick={onOpenDocs} style={navBtn}>
          {isTR ? 'Dokümantasyon' : 'Docs'}
        </button>
        <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer" style={{ ...navBtn, textDecoration: 'none' }}>GitHub</a>
        <button type="button" onClick={onToggleLang} style={{ ...navBtn, border: `1px solid ${colors.border}`, color: colors.text }}>
          {isTR ? 'EN' : 'TR'}
        </button>
        <button type="button" onClick={onToggleTheme} aria-label="Toggle theme" style={{ ...navBtn, border: `1px solid ${colors.border}`, color: colors.text, padding: '6px 8px' }}>
          <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} size={17} />
        </button>
        <button
          type="button"
          onClick={onOpenStudio}
          style={{
            border: 'none',
            borderRadius: '9px',
            padding: '8px 14px',
            background: colors.ctaGradient,
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <MaterialIcon name="play_arrow" size={16} filled />
          <span>{isTR ? 'Canlı Stüdyo' : 'Live Studio'}</span>
        </button>
      </nav>
    </header>
  );
};
