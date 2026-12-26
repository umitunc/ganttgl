import React from 'react';
import { GITHUB_REPO_URL, NPM_PACKAGE_URL, type LandingColors } from '../theme';

interface LandingFooterProps {
  isTR: boolean;
  colors: LandingColors;
  onOpenDocs: () => void;
  onOpenStudio: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ isTR, colors, onOpenDocs, onOpenStudio }) => (
  <footer style={{ borderTop: `1px solid ${colors.border}`, padding: '28px 24px', textAlign: 'center', color: colors.muted, fontSize: '13px' }}>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', flexWrap: 'wrap', marginBottom: '12px' }}>
      <button type="button" onClick={onOpenStudio} style={{ border: 'none', background: 'transparent', color: colors.text, cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
        {isTR ? 'Canlı Stüdyo' : 'Live Studio'}
      </button>
      <button type="button" onClick={onOpenDocs} style={{ border: 'none', background: 'transparent', color: colors.text, cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
        {isTR ? 'Dokümantasyon' : 'Documentation'}
      </button>
      <a href={NPM_PACKAGE_URL} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: colors.text, fontWeight: 600 }}>NPM</a>
      <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: colors.text, fontWeight: 600 }}>GitHub</a>
    </div>
    <div>
      {isTR ? 'MIT Lisansı · ' : 'MIT License · '}
      <a href="https://www.truncgil.com" target="_blank" rel="noreferrer" style={{ color: colors.accent, textDecoration: 'none', fontWeight: 600 }}>
        Trunçgil Teknoloji
      </a>
    </div>
  </footer>
);
