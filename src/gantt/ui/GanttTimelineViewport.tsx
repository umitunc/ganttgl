import { type RefObject } from 'react';
import type { GanttCalendarOptions, GanttRow } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';
import { getGanttDayFromOffsetX } from '../core/HitTestEngine';
import { useSpaceHandPan } from '../hooks/useSpaceHandPan';
import { GanttDayGuide } from './GanttDayGuide';

interface GanttTimelineViewportProps {
  scrollWrapRef: RefObject<HTMLDivElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  rows?: GanttRow[];
  scrollX?: number;
  scrollY?: number;
  showProgress?: boolean;
  treeWidth: number;
  viewportWidth: number;
  viewportHeight: number;
  totalDays: number;
  dayWidth: number;
  rowHeight: number;
  rowCount: number;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  hoveredDay: number | null;
  pinnedDay: number | null;
  todayDayIndex: number | null;
  isDragging: boolean;
  cursorStyle: string;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onHoverDay: (day: number | null) => void;
  onTogglePinnedDay: (day: number) => void;
  onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onDoubleClick: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onPointerLeave: () => void;
}

/**
 * Non-scrolling timeline column embedded inside the single unified Gantt scroll container.
 * Uses a sticky viewport-sized WebGL canvas with 2D culling for smooth 500+ row scrolling.
 */
export function GanttTimelineViewport(props: GanttTimelineViewportProps) {
  const {
    scrollWrapRef, canvasRef, rows = [], scrollX = 0, scrollY = 0, showProgress = true,
    treeWidth, viewportWidth, viewportHeight,
    totalDays, dayWidth, rowHeight, rowCount,
    baseStartDate, calendarOptions, hoveredDay, pinnedDay, todayDayIndex,
    isDragging, cursorStyle, theme, locale,
    onHoverDay, onTogglePinnedDay,
    onPointerDown, onPointerMove, onPointerUp, onDoubleClick, onPointerLeave,
  } = props;

  const pan = useSpaceHandPan(scrollWrapRef);
  const totalRowsHeight = Math.max(rowHeight, rowCount * rowHeight);
  const totalCanvasWidth = totalDays * dayWidth;
  const canvasCssWidth = Math.max(1, Math.min(totalCanvasWidth, viewportWidth));
  const canvasCssHeight = Math.max(rowHeight, Math.min(totalRowsHeight, viewportHeight));
  const tickStep = dayWidth >= 26 ? 2 : dayWidth >= 16 ? 5 : 10;
  const resolvedCursor = pan.isPanning
    ? 'grabbing'
    : pan.isSpacePressed
      ? 'grab'
      : isDragging
        ? 'grabbing'
        : cursorStyle;

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onHoverDay(getGanttDayFromOffsetX(e.clientX - rect.left, dayWidth, totalDays));
      }}
      onMouseLeave={() => onHoverDay(null)}
      style={{
        width: `${totalCanvasWidth}px`,
        flexShrink: 0,
        position: 'relative',
        background: theme.bg,
      }}
    >
      {/* Sticky Date Ruler */}
      <div
        onPointerDown={(e) => pan.handlePanPointerDown(e)}
        onPointerMove={(e) => pan.handlePanPointerMove(e)}
        onPointerUp={(e) => pan.handlePanPointerUp(e)}
        onPointerCancel={(e) => pan.handlePanPointerUp(e)}
        onClick={(e) => {
          if (pan.isSpacePressed || pan.isPanning) return;
          const rect = e.currentTarget.getBoundingClientRect();
          onTogglePinnedDay(getGanttDayFromOffsetX(e.clientX - rect.left, dayWidth, totalDays));
        }}
        style={{
          height: '38px',
          position: 'sticky',
          top: 0,
          zIndex: 15,
          borderBottom: `1px solid ${theme.border}`,
          backgroundColor: theme.bgRuler,
          backgroundImage: `repeating-linear-gradient(to right, ${theme.border} 0, ${theme.border} 1px, transparent 1px, transparent ${dayWidth}px)`,
          cursor: pan.isPanning ? 'grabbing' : pan.isSpacePressed ? 'grab' : 'pointer',
          boxSizing: 'border-box',
        }}
      >
        {Array.from({ length: Math.ceil(totalDays / tickStep) }, (_, idx) => {
          const day = idx * tickStep;
          const d = addScheduleDays(baseStartDate, day, calendarOptions);
          return (
            <div
              key={day}
              style={{
                position: 'absolute',
                left: `${day * dayWidth}px`,
                top: 0,
                height: '100%',
                paddingLeft: '6px',
                borderLeft: `1px solid ${theme.borderStrong}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                fontSize: '10.5px',
                color: theme.textSecondary,
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              <strong style={{ fontWeight: 700 }}>{formatShortDate(d, locale.code)}</strong>
              <span style={{ fontSize: '9.5px', color: theme.textMuted }}>
                {locale.dayLabel} {day + 1}
              </span>
            </div>
          );
        })}

        {todayDayIndex !== null && todayDayIndex >= 0 && todayDayIndex <= totalDays && (
          <div
            style={{
              position: 'absolute',
              left: todayDayIndex === 0 ? '2px' : `${todayDayIndex * dayWidth}px`,
              bottom: 0,
              padding: '1px 5px',
              borderRadius: '4px 4px 0 0',
              background: theme.danger,
              color: '#ffffff',
              fontSize: '9px',
              fontWeight: 700,
              pointerEvents: 'none',
              transform: todayDayIndex === 0 ? 'none' : 'translateX(-50%)',
              whiteSpace: 'nowrap',
            }}
          >
            {locale.todayLabel}
          </div>
        )}
      </div>

      {/* Full-Height Virtual Track with Sticky Viewport-Sized WebGL Canvas */}
      <div style={{ height: `${totalRowsHeight}px`, width: '100%', position: 'relative' }}>
        <div
          style={{
            position: 'sticky',
            left: `${treeWidth}px`,
            top: '38px',
            width: `${canvasCssWidth}px`,
            height: `${canvasCssHeight}px`,
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (pan.handlePanPointerDown(e)) return;
              onPointerDown(e);
            }}
            onPointerMove={(e) => {
              if (pan.handlePanPointerMove(e)) return;
              onPointerMove(e);
            }}
            onPointerUp={(e) => {
              if (pan.handlePanPointerUp(e)) return;
              onPointerUp(e);
            }}
            onPointerCancel={(e) => pan.handlePanPointerUp(e)}
            onDoubleClick={(e) => {
              if (pan.isSpacePressed || pan.isPanning) return;
              onDoubleClick(e);
            }}
            onPointerLeave={onPointerLeave}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              cursor: resolvedCursor,
              touchAction: 'none',
            }}
          />
          {showProgress && rows.length > 0 && (() => {
            const startRow = Math.max(0, Math.floor(scrollY / rowHeight));
            const endRow = Math.min(rows.length - 1, Math.ceil((scrollY + canvasCssHeight) / rowHeight));
            const labels: React.ReactNode[] = [];
            for (let idx = startRow; idx <= endRow; idx += 1) {
              const row = rows[idx];
              const barX = row.startDay * dayWidth - scrollX;
              const barW = Math.max(10, row.durationDays * dayWidth);
              if (barX + barW < -60 || barX > canvasCssWidth + 20) continue;
              const pct = Math.max(0, Math.min(100, Math.round(row.progress)));
              const text = locale.code === 'tr' ? `%${pct}` : `${pct}%`;
              const yCenter = idx * rowHeight + rowHeight / 2 - scrollY;
              const inside = row.kind === 'task' && barW >= 42;
              labels.push(
                <span
                  key={row.rowId}
                  style={{
                    position: 'absolute',
                    left: inside ? `${barX + 6}px` : `${barX + barW + 6}px`,
                    top: `${yCenter}px`,
                    transform: 'translateY(-50%)',
                    fontSize: row.kind === 'group' ? '10px' : '10.5px',
                    fontWeight: 700,
                    lineHeight: 1,
                    letterSpacing: '0.01em',
                    color: inside ? '#ffffff' : theme.textSecondary,
                    textShadow: inside ? '0 1px 2px rgba(15, 23, 42, 0.38)' : 'none',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    fontVariantNumeric: 'tabular-nums',
                    userSelect: 'none',
                  }}
                >
                  {text}
                </span>,
              );
            }
            return (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                {labels}
              </div>
            );
          })()}
        </div>
      </div>

      {hoveredDay !== null && hoveredDay !== pinnedDay && (
        <GanttDayGuide
          day={hoveredDay}
          dayWidth={dayWidth}
          baseStartDate={baseStartDate}
          calendarOptions={calendarOptions}
          pinned={false}
          theme={theme}
          locale={locale}
        />
      )}
      {pinnedDay !== null && (
        <GanttDayGuide
          day={pinnedDay}
          dayWidth={dayWidth}
          baseStartDate={baseStartDate}
          calendarOptions={calendarOptions}
          pinned
          theme={theme}
          locale={locale}
        />
      )}
    </div>
  );
}
