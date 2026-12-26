import { describe, expect, it } from 'vitest';
import {
  addScheduleDays,
  diffScheduleDays,
  formatIsoDate,
  formatShortDate,
} from '../src/gantt/core/CalendarEngine';

describe('CalendarEngine', () => {
  it('skips weekends in workdaysOnly mode', () => {
    // Friday 2026-01-02
    const friday = new Date(2026, 0, 2);
    const nextWorkday = addScheduleDays(friday, 1, { workdaysOnly: true });
    expect(formatIsoDate(nextWorkday)).toBe('2026-01-05'); // Monday
  });

  it('skips custom ISO holidays in workdaysOnly mode', () => {
    const friday = new Date(2026, 0, 2);
    const afterHoliday = addScheduleDays(friday, 1, {
      workdaysOnly: true,
      holidays: ['2026-01-05'],
    });
    expect(formatIsoDate(afterHoliday)).toBe('2026-01-06'); // Tuesday
  });

  it('counts weekends in 7-day calendar mode', () => {
    const friday = new Date(2026, 0, 2);
    const saturday = addScheduleDays(friday, 1, { workdaysOnly: false });
    expect(formatIsoDate(saturday)).toBe('2026-01-03');
  });

  it('computes schedule day difference accurately', () => {
    const friday = new Date(2026, 0, 2);
    const tuesday = new Date(2026, 0, 6);
    expect(diffScheduleDays(friday, tuesday, { workdaysOnly: true })).toBe(2);
    expect(diffScheduleDays(friday, tuesday, { workdaysOnly: false })).toBe(4);
    expect(diffScheduleDays(tuesday, friday, { workdaysOnly: true })).toBeNull();
  });

  it('formats short dates for EN and TR locales', () => {
    const d = new Date(2026, 4, 15);
    expect(formatShortDate(d, 'en').length).toBeGreaterThan(2);
    expect(formatShortDate(d, 'tr').length).toBeGreaterThan(2);
  });
});
