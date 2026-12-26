import type { GanttCalendarOptions } from '../types/gantt';
import type { GanttLocaleCode } from '../types/theme';

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isNonWorkingDay(d: Date, options?: GanttCalendarOptions): boolean {
  const workdaysOnly = options?.workdaysOnly !== false;
  if (workdaysOnly) {
    const dow = d.getDay();
    if (dow === 0 || dow === 6) return true;
  }
  if (options?.holidays && options.holidays.length > 0) {
    return options.holidays.includes(toIsoDate(d));
  }
  return false;
}

/** Adds schedule days (Mon-Fri workdays by default, skipping optional ISO holidays). */
export function addScheduleDays(
  start: Date,
  offsetDays: number,
  options?: GanttCalendarOptions
): Date {
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let remaining = Math.max(0, Math.round(offsetDays));
  while (remaining > 0) {
    d.setDate(d.getDate() + 1);
    if (!isNonWorkingDay(d, options)) {
      remaining -= 1;
    }
  }
  return d;
}

/** Computes the 0-based schedule day offset from start to target, or null if target is earlier. */
export function diffScheduleDays(
  start: Date,
  target: Date,
  options?: GanttCalendarOptions
): number | null {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const t = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  if (t.getTime() < s.getTime()) return null;
  let days = 0;
  const cursor = new Date(s);
  const maxIterations = 3650;
  while (cursor.getTime() < t.getTime() && days < maxIterations) {
    cursor.setDate(cursor.getDate() + 1);
    if (!isNonWorkingDay(cursor, options)) {
      days += 1;
    }
  }
  return days;
}

export function formatShortDate(d: Date, locale: GanttLocaleCode = 'en'): string {
  const tag = locale === 'tr' ? 'tr-TR' : 'en-US';
  return d.toLocaleDateString(tag, { day: '2-digit', month: 'short' });
}

export function formatFullDate(d: Date, locale: GanttLocaleCode = 'en'): string {
  const tag = locale === 'tr' ? 'tr-TR' : 'en-US';
  return d.toLocaleDateString(tag, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatIsoDate(d: Date): string {
  return toIsoDate(d);
}
