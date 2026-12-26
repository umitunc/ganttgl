import { useState, type ReactNode } from 'react';
import type { GanttCalendarOptions, GanttRow } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatFullDate, formatShortDate } from '../core/CalendarEngine';
import { clampDayWidth, DEFAULT_DAY_WIDTH, MAX_DAY_WIDTH, MIN_DAY_WIDTH, ZOOM_STEP } from '../hooks/useGanttKeyboardZoom';
import { GanttConfirmModal } from './GanttConfirmModal';
import { ParallelLayoutIcon, RedoIcon, SequentialLayoutIcon, UndoIcon, ZoomInIcon, ZoomOutIcon } from './GanttIcons';
import { GanttViewDropdown } from './GanttViewDropdown';

type PendingLayoutAction = 'parallel' | 'sequential' | null;

interface GanttToolbarProps {
  scheduleSpanDays: number;
  baseStartDate: Date;
  estimatedEndDate: Date;
  calendarOptions: GanttCalendarOptions;
  hoveredRow: GanttRow | null;
  editable: boolean;
  canUndo: boolean;
  canRedo: boolean;
  dayWidth: number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  renderToolbarExtra?: () => ReactNode;
  onChangeDayWidth: (nextWidth: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onLayoutParallel: () => void;
  onLayoutSequential: () => void;
}

/** Top toolbar with duration/date badges, hover readout, undo/redo, layout actions, and zoom controls. */
export function GanttToolbar({
  scheduleSpanDays, baseStartDate, estimatedEndDate, calendarOptions, hoveredRow,
  editable, canUndo, canRedo, dayWidth, theme, locale, renderToolbarExtra,
  onChangeDayWidth, onUndo, onRedo, onLayoutParallel, onLayoutSequential,
}: GanttToolbarProps) {
  const [pendingLayout, setPendingLayout] = useState<PendingLayoutAction>(null);
  const unitLabel = calendarOptions.workdaysOnly !== false ? locale.workdaysShort : locale.daysShort;

  const iconBtnStyle = (disabled = false, active = false): React.CSSProperties => ({
    height: '30px',
    minWidth: '32px',
    padding: '0 8px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '7px',
    border: `1px solid ${active ? theme.accent : theme.borderStrong}`,
    background: active ? theme.accentSoft : theme.bgElevated,
    color: disabled ? theme.textMuted : active ? theme.accentText : theme.text,
    opacity: disabled ? 0.45 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
  });

  return (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          padding: '8px 12px',
          borderRadius: '10px',
          border: `1px solid ${theme.border}`,
          background: theme.bgToolbar,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px 10px',
              borderRadius: '999px',
              background: theme.accentSoft,
              color: theme.accentText,
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            {locale.totalDurationLabel}: {scheduleSpanDays} {unitLabel}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px 10px',
              borderRadius: '999px',
              border: `1px solid ${theme.border}`,
              background: theme.bgElevated,
              color: theme.textSecondary,
              fontSize: '12px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {formatShortDate(baseStartDate, locale.code)} → {formatFullDate(estimatedEndDate, locale.code)}
          </span>
          {hoveredRow && (
            <span style={{ fontSize: '12px', color: theme.textSecondary, fontWeight: 600, whiteSpace: 'nowrap' }}>
              {hoveredRow.title}: {formatShortDate(addScheduleDays(baseStartDate, hoveredRow.startDay, calendarOptions), locale.code)} →{' '}
              {formatShortDate(addScheduleDays(baseStartDate, hoveredRow.startDay + hoveredRow.durationDays, calendarOptions), locale.code)}{' '}
              ({hoveredRow.durationDays}{locale.dayUnit})
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {editable && (
            <>
              <button
                type="button"
                aria-label={locale.undoLabel}
                title={`${locale.undoLabel} (Ctrl+Z)`}
                disabled={!canUndo}
                onClick={onUndo}
                style={iconBtnStyle(!canUndo)}
              >
                <UndoIcon />
              </button>
              <button
                type="button"
                aria-label={locale.redoLabel}
                title={`${locale.redoLabel} (Ctrl+Y)`}
                disabled={!canRedo}
                onClick={onRedo}
                style={iconBtnStyle(!canRedo)}
              >
                <RedoIcon />
              </button>
              <button
                type="button"
                aria-label={locale.parallelLayoutLabel}
                title={locale.parallelLayoutLabel}
                onClick={() => setPendingLayout('parallel')}
                style={iconBtnStyle(false, true)}
              >
                <ParallelLayoutIcon />
              </button>
              <button
                type="button"
                aria-label={locale.sequentialLayoutLabel}
                title={locale.sequentialLayoutLabel}
                onClick={() => setPendingLayout('sequential')}
                style={iconBtnStyle(false)}
              >
                <SequentialLayoutIcon />
              </button>
            </>
          )}

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              border: `1px solid ${theme.borderStrong}`,
              borderRadius: '7px',
              overflow: 'hidden',
              background: theme.bgElevated,
            }}
          >
            <button
              type="button"
              aria-label={locale.zoomOutLabel}
              title={locale.zoomOutLabel}
              disabled={dayWidth <= MIN_DAY_WIDTH}
              onClick={() => onChangeDayWidth(clampDayWidth(dayWidth - ZOOM_STEP))}
              style={{
                height: '28px',
                width: '28px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                background: 'transparent',
                color: dayWidth <= MIN_DAY_WIDTH ? theme.textMuted : theme.text,
                cursor: dayWidth <= MIN_DAY_WIDTH ? 'not-allowed' : 'pointer',
              }}
            >
              <ZoomOutIcon />
            </button>
            <button
              type="button"
              title={locale.resetZoomLabel}
              onClick={() => onChangeDayWidth(DEFAULT_DAY_WIDTH)}
              style={{
                border: 'none',
                borderLeft: `1px solid ${theme.border}`,
                borderRight: `1px solid ${theme.border}`,
                background: 'transparent',
                color: theme.textSecondary,
                fontSize: '11.5px',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                padding: '0 7px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              {Math.round((dayWidth / DEFAULT_DAY_WIDTH) * 100)}%
            </button>
            <button
              type="button"
              aria-label={locale.zoomInLabel}
              title={locale.zoomInLabel}
              disabled={dayWidth >= MAX_DAY_WIDTH}
              onClick={() => onChangeDayWidth(clampDayWidth(dayWidth + ZOOM_STEP))}
              style={{
                height: '28px',
                width: '28px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: 'none',
                background: 'transparent',
                color: dayWidth >= MAX_DAY_WIDTH ? theme.textMuted : theme.text,
                cursor: dayWidth >= MAX_DAY_WIDTH ? 'not-allowed' : 'pointer',
              }}
            >
              <ZoomInIcon />
            </button>
          </div>

          <GanttViewDropdown dayWidth={dayWidth} theme={theme} locale={locale} onChangeDayWidth={onChangeDayWidth} />
          {renderToolbarExtra?.()}
        </div>
      </div>

      <GanttConfirmModal
        open={pendingLayout !== null}
        title={pendingLayout === 'parallel' ? locale.confirmParallelTitle : locale.confirmSequentialTitle}
        body={pendingLayout === 'parallel' ? locale.confirmParallelBody : locale.confirmSequentialBody}
        confirmLabel={pendingLayout === 'parallel' ? locale.confirmParallelAction : locale.confirmSequentialAction}
        cancelLabel={locale.cancelLabel}
        theme={theme}
        onCancel={() => setPendingLayout(null)}
        onConfirm={() => {
          if (pendingLayout === 'parallel') onLayoutParallel();
          else if (pendingLayout === 'sequential') onLayoutSequential();
          setPendingLayout(null);
        }}
      />
    </>
  );
}
