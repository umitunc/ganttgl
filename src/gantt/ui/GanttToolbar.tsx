import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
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

/** Single-row toolbar with automatic left/right scroll navigation arrows on narrow screens. */
export function GanttToolbar({
  scheduleSpanDays, baseStartDate, estimatedEndDate, calendarOptions, hoveredRow,
  editable, canUndo, canRedo, dayWidth, theme, locale, renderToolbarExtra,
  onChangeDayWidth, onUndo, onRedo, onLayoutParallel, onLayoutSequential,
}: GanttToolbarProps) {
  const [pendingLayout, setPendingLayout] = useState<PendingLayoutAction>(null);
  const [navState, setNavState] = useState({ canLeft: false, canRight: false });
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const unitLabel = calendarOptions.workdaysOnly !== false ? locale.workdaysShort : locale.daysShort;

  const updateNavState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 1;
    const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setNavState((prev) => (prev.canLeft === canLeft && prev.canRight === canRight ? prev : { canLeft, canRight }));
  }, []);

  useEffect(() => {
    updateNavState();
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateNavState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateNavState, hoveredRow, editable, scheduleSpanDays, dayWidth]);

  const scrollToolbar = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy?.({ left: dir * 200, behavior: 'smooth' });
  };

  const iconBtnStyle = (disabled = false, active = false): React.CSSProperties => ({
    height: '30px', minWidth: '32px', padding: '0 8px', flexShrink: 0,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '7px', border: `1px solid ${active ? theme.accent : theme.borderStrong}`,
    background: active ? theme.accentSoft : theme.bgElevated,
    color: disabled ? theme.textMuted : active ? theme.accentText : theme.text,
    opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer',
  });

  const navBtnStyle: React.CSSProperties = {
    height: '30px', width: '26px', flexShrink: 0, padding: 0,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '7px', border: `1px solid ${theme.borderStrong}`,
    background: theme.bgElevated, color: theme.text, cursor: 'pointer',
    boxShadow: theme.shadow,
  };

  return (
    <>
      <div
        style={{
          display: 'flex', alignItems: 'center', flexWrap: 'nowrap', gap: '6px',
          padding: '6px 8px', borderRadius: '10px', border: `1px solid ${theme.border}`,
          background: theme.bgToolbar, position: 'relative', minWidth: 0,
        }}
      >
        {navState.canLeft && (
          <button
            type="button"
            aria-label="Scroll toolbar left"
            onClick={() => scrollToolbar(-1)}
            style={navBtnStyle}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <div
          ref={scrollRef}
          className="ganttgl-toolbar-scroll"
          data-testid="gantt-toolbar-scroll"
          onScroll={updateNavState}
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            gap: '10px', flexWrap: 'nowrap', overflowX: 'auto', overflowY: 'hidden',
            flex: 1, minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap', flexShrink: 0 }}>
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', padding: '4px 10px',
                borderRadius: '999px', background: theme.accentSoft, color: theme.accentText,
                fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
              }}
            >
              {locale.totalDurationLabel}: {scheduleSpanDays} {unitLabel}
            </span>
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', padding: '4px 10px',
                borderRadius: '999px', border: `1px solid ${theme.border}`,
                background: theme.bgElevated, color: theme.textSecondary,
                fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0,
              }}
            >
              {formatShortDate(baseStartDate, locale.code)} → {formatFullDate(estimatedEndDate, locale.code)}
            </span>
            {hoveredRow && (
              <span style={{ fontSize: '12px', color: theme.textSecondary, fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
                {hoveredRow.title}: {formatShortDate(addScheduleDays(baseStartDate, hoveredRow.startDay, calendarOptions), locale.code)} →{' '}
                {formatShortDate(addScheduleDays(baseStartDate, hoveredRow.startDay + hoveredRow.durationDays, calendarOptions), locale.code)}{' '}
                ({hoveredRow.durationDays}{locale.dayUnit})
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap', flexShrink: 0 }}>
            {editable && (
              <>
                <button
                  type="button" aria-label={locale.undoLabel} title={`${locale.undoLabel} (Ctrl+Z)`}
                  disabled={!canUndo} onClick={onUndo} style={iconBtnStyle(!canUndo)}
                >
                  <UndoIcon />
                </button>
                <button
                  type="button" aria-label={locale.redoLabel} title={`${locale.redoLabel} (Ctrl+Y)`}
                  disabled={!canRedo} onClick={onRedo} style={iconBtnStyle(!canRedo)}
                >
                  <RedoIcon />
                </button>
                <button
                  type="button" aria-label={locale.parallelLayoutLabel} title={locale.parallelLayoutLabel}
                  onClick={() => setPendingLayout('parallel')} style={iconBtnStyle(false, true)}
                >
                  <ParallelLayoutIcon />
                </button>
                <button
                  type="button" aria-label={locale.sequentialLayoutLabel} title={locale.sequentialLayoutLabel}
                  onClick={() => setPendingLayout('sequential')} style={iconBtnStyle(false)}
                >
                  <SequentialLayoutIcon />
                </button>
              </>
            )}

            <div
              style={{
                display: 'inline-flex', alignItems: 'center', flexShrink: 0,
                border: `1px solid ${theme.borderStrong}`, borderRadius: '7px',
                overflow: 'hidden', background: theme.bgElevated,
              }}
            >
              <button
                type="button" aria-label={locale.zoomOutLabel} title={locale.zoomOutLabel}
                disabled={dayWidth <= MIN_DAY_WIDTH}
                onClick={() => onChangeDayWidth(clampDayWidth(dayWidth - ZOOM_STEP))}
                style={{
                  height: '28px', width: '28px', display: 'inline-flex', alignItems: 'center',
                  justifyContent: 'center', border: 'none', background: 'transparent',
                  color: dayWidth <= MIN_DAY_WIDTH ? theme.textMuted : theme.text,
                  cursor: dayWidth <= MIN_DAY_WIDTH ? 'not-allowed' : 'pointer',
                }}
              >
                <ZoomOutIcon />
              </button>
              <button
                type="button" title={locale.resetZoomLabel}
                onClick={() => onChangeDayWidth(DEFAULT_DAY_WIDTH)}
                style={{
                  border: 'none', borderLeft: `1px solid ${theme.border}`, borderRight: `1px solid ${theme.border}`,
                  background: 'transparent', color: theme.textSecondary, fontSize: '11.5px',
                  fontWeight: 600, fontVariantNumeric: 'tabular-nums', padding: '0 7px',
                  height: '28px', cursor: 'pointer', whiteSpace: 'nowrap',
                }}
              >
                {Math.round((dayWidth / DEFAULT_DAY_WIDTH) * 100)}%
              </button>
              <button
                type="button" aria-label={locale.zoomInLabel} title={locale.zoomInLabel}
                disabled={dayWidth >= MAX_DAY_WIDTH}
                onClick={() => onChangeDayWidth(clampDayWidth(dayWidth + ZOOM_STEP))}
                style={{
                  height: '28px', width: '28px', display: 'inline-flex', alignItems: 'center',
                  justifyContent: 'center', border: 'none', background: 'transparent',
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

        {navState.canRight && (
          <button
            type="button"
            aria-label="Scroll toolbar right"
            onClick={() => scrollToolbar(1)}
            style={navBtnStyle}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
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
