import type { GanttLocale, GanttLocaleCode } from '../types/theme';
import { EN_LOCALE } from './en';
import { TR_LOCALE } from './tr';

const LOCALES: Record<GanttLocaleCode, GanttLocale> = {
  en: EN_LOCALE,
  tr: TR_LOCALE,
};

/** Resolves a built-in locale code or partial override into a complete GanttLocale. */
export function resolveGanttLocale(
  locale?: GanttLocaleCode | Partial<GanttLocale>
): GanttLocale {
  if (!locale) return EN_LOCALE;
  if (typeof locale === 'string') return LOCALES[locale] ?? EN_LOCALE;
  const base = locale.code ? LOCALES[locale.code] ?? EN_LOCALE : EN_LOCALE;
  return { ...base, ...locale };
}

/** Detects browser language preference ('tr' if Turkish, otherwise 'en'). */
export function detectBrowserLocale(): GanttLocaleCode {
  if (typeof navigator === 'undefined') return 'en';
  const lang = (navigator.language || '').toLowerCase();
  return lang.startsWith('tr') ? 'tr' : 'en';
}

export const GANTT_LOCALES = LOCALES;
