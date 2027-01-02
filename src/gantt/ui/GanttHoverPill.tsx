import type { GanttCalendarOptions, GanttRow } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';

interface GanttHoverPillProps {
  hoveredRow: GanttRow | null;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  theme: GanttThemeTokens;
  locale: GanttLocale;
}

/** Floating bottom-center capsule showing the currently hovered row's schedule range. */
export function GanttHoverPill({
  hoveredRow,
  baseStartDate,
  calendarOptions,
  theme,
  locale,
}: GanttHoverPillProps) {
  if (!hoveredRow) return null;

  const startLabel = formatShortDate(
    addScheduleDays(baseStartDate, hoveredRow.startDay, calendarOptions),
    locale.code,
  );
  const endLabel = formatShortDate(
    addScheduleDays(baseStartDate, hoveredRow.startDay + hoveredRow.durationDays, calendarOptions),
    locale.code,
  );

  return (
    <div
      data-testid="gantt-hover-pill"
      className="ganttgl-hover-pill"
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        left: '50%',
        bottom: '14px',
        transform: 'translateX(-50%)',
        zIndex: 25,
        pointerEvents: 'none',
        maxWidth: 'calc(100% - 28px)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 12px',
        borderRadius: '9999px',
        background: theme.isDark ? 'rgba(17, 23, 36, 0.90)' : 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: `1px solid ${theme.borderStrong}`,
        boxShadow: theme.isDark
          ? '0 10px 28px rgba(0, 0, 0, 0.48)'
          : '0 8px 24px rgba(15, 23, 42, 0.14)',
        fontSize: '12px',
        lineHeight: 1.25,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '9999px',
          background: hoveredRow.hexColor,
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontWeight: 700,
          color: theme.text,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '240px',
        }}
      >
        {hoveredRow.title}
      </span>
      <span aria-hidden="true" style={{ color: theme.textMuted, flexShrink: 0 }}>
        ·
      </span>
      <span
        style={{
          color: theme.textSecondary,
          fontWeight: 500,
          fontVariantNumeric: 'tabular-nums',
          flexShrink: 0,
        }}
      >
        {startLabel} → {endLabel}
      </span>
      <span
        style={{
          padding: '1px 7px',
          borderRadius: '9999px',
          background: theme.accentSoft,
          color: theme.accentText,
          fontWeight: 700,
          fontSize: '11px',
          flexShrink: 0,
        }}
      >
        {hoveredRow.durationDays}{locale.dayUnit}
      </span>
    </div>
  );
}
