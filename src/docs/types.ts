import React from 'react';

export type DocCategory = 'start' | 'data' | 'ux' | 'reference';

export interface DocThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accentBg: string;
  codeBg: string;
  codeHeaderBg: string;
  codeText: string;
  codeLineNum: string;
}

export function getDocThemeColors(isDark: boolean): DocThemeColors {
  if (isDark) {
    return {
      bg: '#06070B',
      surface: '#0F172A',
      surfaceAlt: '#162033',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#F1F5F9',
      muted: '#94A3B8',
      accent: '#38BDF8',
      accentBg: 'rgba(56, 189, 248, 0.14)',
      codeBg: '#0B1120',
      codeHeaderBg: '#111827',
      codeText: '#E2E8F0',
      codeLineNum: '#475569',
    };
  }
  return {
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceAlt: '#F1F5F9',
    border: '#E2E8F0',
    text: '#0F172A',
    muted: '#475569',
    accent: '#2563EB',
    accentBg: '#EFF6FF',
    codeBg: '#F8FAFC',
    codeHeaderBg: '#EEF2F7',
    codeText: '#0F172A',
    codeLineNum: '#94A3B8',
  };
}

export const DOC_CATEGORY_ORDER: readonly DocCategory[] = [
  'start',
  'data',
  'ux',
  'reference',
];

export const DOC_CATEGORY_LABELS: Record<DocCategory, { en: string; tr: string }> = {
  start: { en: 'Getting Started', tr: 'Başlangıç' },
  data: { en: 'Data & Scheduling', tr: 'Veri & Planlama' },
  ux: { en: 'Interaction & UI', tr: 'Etkileşim & Arayüz' },
  reference: { en: 'Engine & API', tr: 'Motor & API' },
};

export interface DocSectionContext {
  isDark: boolean;
  isTR: boolean;
  lang: 'en' | 'tr';
  colors: DocThemeColors;
}

export interface DocSectionDef {
  id: string;
  step: string;
  category: DocCategory;
  badgeEn: string;
  badgeTr: string;
  labelEn: string;
  labelTr: string;
  titleEn: string;
  titleTr: string;
  subtitleEn: string;
  subtitleTr: string;
  render: (ctx: DocSectionContext) => React.ReactNode;
}
