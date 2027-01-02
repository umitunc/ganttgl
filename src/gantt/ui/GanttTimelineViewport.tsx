import type { ReactNode, RefObject } from 'react';
import type { GanttCalendarOptions, GanttGroup, GanttRow } from '../types/gantt';
import type {
  GanttGridOptions,
  GanttGroupBarSlotProps,
  GanttRowVisualStyle,
  GanttRulerTickSlotProps,
  GanttTaskBarSlotProps,
  GanttTimelineRowSlotProps,
} from '../types/templates';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';
import { getGanttDayFromOffsetX } from '../core/HitTestEngine';
import { useSpaceHandPan } from '../hooks/useSpaceHandPan';
import { GanttDayGuide } from './GanttDayGuide';
import { GanttTimelineOverlay } from './GanttTimelineOverlay';

interface GanttTimelineViewportProps {
  scrollWrapRef: RefObject<HTMLDivElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  rows?: GanttRow[];
  groups?: GanttGroup[];
  scrollX?: number;
  scrollY?: number;
  showProgress?: boolean;
  hoveredRowId?: string | null;
  activeRowId?: string | null;
  gridOptions?: GanttGridOptions;
  rowStyles?: Record<string, GanttRowVisualStyle>;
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
  renderTaskBar?: (props: GanttTaskBarSlotProps) => ReactNode;
  renderGroupBar?: (props: GanttGroupBarSlotProps) => ReactNode;
  renderTimelineRow?: (props: GanttTimelineRowSlotProps) => ReactNode;
  renderRulerTick?: (props: GanttRulerTickSlotProps) => ReactNode;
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
 * Uses a sticky viewport-sized WebGL canvas with 2D culling and optional custom overlay slots.
 */
export function GanttTimelineViewport(props: GanttTimelineViewportProps) {
  const {
    scrollWrapRef, canvasRef, rows = [], groups = [], scrollX = 0, scrollY = 0, showProgress = true,
    hoveredRowId = null, activeRowId = null, gridOptions, rowStyles,
    treeWidth, viewportWidth, viewportHeight,
    totalDays, dayWidth, rowHeight, rowCount,
    baseStartDate, calendarOptions, hoveredDay, pinnedDay, todayDayIndex,
    isDragging, cursorStyle, theme, locale,
    renderTaskBar, renderGroupBar, renderTimelineRow, renderRulerTick,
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
          backgroundImage: gridOptions?.showDayLines === false
            ? undefined
            : `repeating-linear-gradient(to right, ${theme.border} 0, ${theme.border} 1px, transparent 1px, transparent ${dayWidth}px)`,
          cursor: pan.isPanning ? 'grabbing' : pan.isSpacePressed ? 'grab' : 'pointer',
          boxSizing: 'border-box',
        }}
      >
        {Array.from({ length: Math.ceil(totalDays / tickStep) }, (_, idx) => {
          const day = idx * tickStep;
          const d = addScheduleDays(baseStartDate, day, calendarOptions);
          const defaultContent = (
            <>
              <strong style={{ fontWeight: 700 }}>{formatShortDate(d, locale.code)}</strong>
              <span style={{ fontSize: '9.5px', color: theme.textMuted }}>
                {locale.dayLabel} {day + 1}
              </span>
            </>
          );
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
              {renderRulerTick
                ? renderRulerTick({
                    day,
                    date: d,
                    left: day * dayWidth,
                    width: tickStep * dayWidth,
                    isToday: day === todayDayIndex,
                    theme,
                    locale,
                    defaultContent,
                  })
                : defaultContent}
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
          <GanttTimelineOverlay
            rows={rows}
            groups={groups}
            scrollX={scrollX}
            scrollY={scrollY}
            canvasCssWidth={canvasCssWidth}
            canvasCssHeight={canvasCssHeight}
            totalDays={totalDays}
            dayWidth={dayWidth}
            rowHeight={rowHeight}
            baseStartDate={baseStartDate}
            calendarOptions={calendarOptions}
            hoveredRowId={hoveredRowId}
            activeRowId={activeRowId}
            showProgress={showProgress}
            gridOptions={gridOptions}
            rowStyles={rowStyles}
            theme={theme}
            locale={locale}
            renderTaskBar={renderTaskBar}
            renderGroupBar={renderGroupBar}
            renderTimelineRow={renderTimelineRow}
          />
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
