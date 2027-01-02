import type { GanttCalendarOptions } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';

interface GanttDayGuideProps {
  day: number;
  dayWidth: number;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  pinned: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
}

/** Vertical hover/pinned day guide line with floating date badge overlay. */
export function GanttDayGuide({
  day, dayWidth, baseStartDate, calendarOptions, pinned, theme, locale,
}: GanttDayGuideProps) {
  const dateLabel = formatShortDate(addScheduleDays(baseStartDate, day, calendarOptions), locale.code);
  const leftPx = day * dayWidth;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${leftPx}px`,
        top: 0,
        bottom: 0,
        width: `${dayWidth}px`,
        pointerEvents: 'none',
        zIndex: pinned ? 25 : 20,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: pinned
            ? (theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(37, 99, 235, 0.10)')
            : (theme.isDark ? 'rgba(56, 189, 248, 0.06)' : 'rgba(37, 99, 235, 0.04)'),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: pinned ? '2px' : '1.5px',
          background: pinned ? theme.accent : theme.isDark ? 'rgba(56, 189, 248, 0.65)' : 'rgba(37, 99, 235, 0.6)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '3px',
          left: '4px',
          padding: '2px 7px',
          borderRadius: '6px',
          fontSize: '10.5px',
          fontWeight: 700,
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
          background: pinned ? theme.accent : theme.isDark ? '#1e293b' : '#0f172a',
          color: pinned && theme.isDark ? '#082f49' : '#ffffff',
          boxShadow: theme.shadow,
        }}
      >
        {dateLabel} · {locale.dayLabel} {day + 1}
      </div>
    </div>
  );
}
