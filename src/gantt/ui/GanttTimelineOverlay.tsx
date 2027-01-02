import type { ReactNode } from 'react';
import type { GanttCalendarOptions, GanttGroup, GanttRow } from '../types/gantt';
import type {
  GanttGridOptions,
  GanttGroupBarSlotProps,
  GanttRowVisualStyle,
  GanttTaskBarSlotProps,
  GanttTimelineRowSlotProps,
} from '../types/templates';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays } from '../core/CalendarEngine';
import { resolveGanttBarHeight } from '../renderer/quadBuilder';

interface GanttTimelineOverlayProps {
  rows: GanttRow[];
  groups: GanttGroup[];
  scrollX: number;
  scrollY: number;
  canvasCssWidth: number;
  canvasCssHeight: number;
  totalDays: number;
  dayWidth: number;
  rowHeight: number;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  hoveredRowId: string | null;
  activeRowId: string | null;
  showProgress: boolean;
  gridOptions?: GanttGridOptions;
  rowStyles?: Record<string, GanttRowVisualStyle>;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  renderTaskBar?: (props: GanttTaskBarSlotProps) => ReactNode;
  renderGroupBar?: (props: GanttGroupBarSlotProps) => ReactNode;
  renderTimelineRow?: (props: GanttTimelineRowSlotProps) => ReactNode;
}

/**
 * Viewport-culled overlay layer rendered cleanly on top of the WebGL canvas.
 * Supports full custom lane overlays, custom task/group bars, and default progress % labels.
 */
export function GanttTimelineOverlay({
  rows,
  groups,
  scrollX,
  scrollY,
  canvasCssWidth,
  canvasCssHeight,
  totalDays,
  dayWidth,
  rowHeight,
  baseStartDate,
  calendarOptions,
  hoveredRowId,
  activeRowId,
  showProgress,
  gridOptions,
  rowStyles,
  theme,
  locale,
  renderTaskBar,
  renderGroupBar,
  renderTimelineRow,
}: GanttTimelineOverlayProps) {
  if (rows.length === 0) return null;

  const hasAnyOverlay = showProgress || Boolean(renderTaskBar) || Boolean(renderGroupBar) || Boolean(renderTimelineRow);
  if (!hasAnyOverlay) return null;

  const startRow = Math.max(0, Math.floor(scrollY / rowHeight));
  const endRow = Math.min(rows.length - 1, Math.ceil((scrollY + canvasCssHeight) / rowHeight));
  const groupMap = new Map(groups.map((g) => [g.id, g]));
  const dayToX = (dayOffset: number) => dayOffset * dayWidth - scrollX;
  const elements: ReactNode[] = [];

  for (let idx = startRow; idx <= endRow; idx += 1) {
    const row = rows[idx];
    const group = groupMap.get(row.groupId);
    if (!group) continue;

    const rowTop = idx * rowHeight - scrollY;
    const task = row.kind === 'task' && row.taskIdx !== undefined ? group.items[row.taskIdx] : undefined;

    if (renderTimelineRow) {
      elements.push(
        <div
          key={`lane:${row.rowId}`}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${rowTop}px`,
            height: `${rowHeight}px`,
            pointerEvents: 'none',
          }}
        >
          {renderTimelineRow({
            row,
            group,
            task,
            rowIndex: idx,
            top: rowTop,
            height: rowHeight,
            scrollX,
            viewportWidth: canvasCssWidth,
            dayWidth,
            totalDays,
            baseStartDate,
            calendarOptions,
            dayToX,
            theme,
            locale,
          })}
        </div>,
      );
    }

    const barX = dayToX(row.startDay);
    const barW = Math.max(10, row.durationDays * dayWidth);
    if (barX + barW < -60 || barX > canvasCssWidth + 20) continue;

    const yCenter = rowTop + rowHeight / 2;
    const rowStyle = rowStyles?.[row.rowId];
    const barH = resolveGanttBarHeight(row, rowHeight, gridOptions, rowStyle);
    const barY = yCenter - barH / 2;
    const isHovered = row.rowId === hoveredRowId;
    const isActive = row.rowId === activeRowId;
    const isCompleted = row.progress >= 100;
    const pct = Math.max(0, Math.min(100, Math.round(row.progress)));
    const defaultLabel = locale.code === 'tr' ? `%${pct}` : `${pct}%`;

    if (row.kind === 'task' && renderTaskBar && task && row.taskIdx !== undefined) {
      const startDate = addScheduleDays(baseStartDate, row.startDay, calendarOptions);
      const endDate = addScheduleDays(baseStartDate, row.startDay + row.durationDays, calendarOptions);
      elements.push(
        <div
          key={`bar:${row.rowId}`}
          style={{
            position: 'absolute',
            left: `${barX}px`,
            top: `${barY}px`,
            width: `${barW}px`,
            height: `${barH}px`,
            pointerEvents: 'none',
          }}
        >
          {renderTaskBar({
            task,
            group,
            row,
            taskIdx: row.taskIdx,
            x: barX,
            y: barY,
            width: barW,
            height: barH,
            startDate,
            endDate,
            isHovered,
            isActive,
            isCompleted,
            theme,
            locale,
            defaultLabel,
          })}
        </div>,
      );
      continue;
    }

    if (row.kind === 'group' && renderGroupBar) {
      const startDate = addScheduleDays(baseStartDate, row.startDay, calendarOptions);
      const endDate = addScheduleDays(baseStartDate, row.startDay + row.durationDays, calendarOptions);
      elements.push(
        <div
          key={`gbar:${row.rowId}`}
          style={{
            position: 'absolute',
            left: `${barX}px`,
            top: `${barY}px`,
            width: `${barW}px`,
            height: `${barH}px`,
            pointerEvents: 'none',
          }}
        >
          {renderGroupBar({
            group,
            row,
            x: barX,
            y: barY,
            width: barW,
            height: barH,
            startDate,
            endDate,
            isHovered,
            isActive,
            theme,
            locale,
            defaultLabel,
          })}
        </div>,
      );
      continue;
    }

    if (showProgress && !gridOptions?.hideWebGLBars && !rowStyle?.hideDefaultBar) {
      const inside = row.kind === 'task' && barW >= 42;
      elements.push(
        <span
          key={`pct:${row.rowId}`}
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
          {defaultLabel}
        </span>,
      );
    }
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
      {elements}
    </div>
  );
}
