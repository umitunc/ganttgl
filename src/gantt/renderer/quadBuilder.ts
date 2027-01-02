import type { GanttRow, RGBA } from '../types/gantt';
import type { GanttGridOptions, GanttRowVisualStyle } from '../types/templates';
import type { GanttThemeTokens } from '../types/theme';
import { hexToRgba } from '../theme/palettes';

export interface GanttQuad {
  x: number;
  y: number;
  w: number;
  h: number;
  c: RGBA;
}

export interface GanttRenderState {
  rows: GanttRow[];
  totalDays: number;
  dayWidth: number;
  rowHeight: number;
  scrollX: number;
  scrollY?: number;
  viewportWidth: number;
  viewportHeight?: number;
  hoveredRowId: string | null;
  activeRowId: string | null;
  theme: GanttThemeTokens;
  showProgress?: boolean;
  showDependencies?: boolean;
  todayDayIndex?: number | null;
  gridOptions?: GanttGridOptions;
  rowStyles?: Record<string, GanttRowVisualStyle>;
}

/** Computes consistent bar vertical height for both WebGL quads and custom overlay slots. */
export function resolveGanttBarHeight(
  row: GanttRow,
  rowHeight: number,
  gridOptions?: GanttGridOptions,
  rowStyle?: GanttRowVisualStyle
): number {
  if (typeof rowStyle?.barHeight === 'number' && Number.isFinite(rowStyle.barHeight)) {
    return Math.max(4, Math.min(rowHeight - 2, rowStyle.barHeight));
  }
  if (row.kind === 'group') {
    const groupH = gridOptions?.groupBarHeight ?? 12;
    return Math.max(4, Math.min(rowHeight - 4, groupH));
  }
  if (typeof gridOptions?.barHeightRatio === 'number' && Number.isFinite(gridOptions.barHeightRatio)) {
    const ratio = Math.max(0.3, Math.min(0.92, gridOptions.barHeightRatio));
    return Math.max(8, Math.round(rowHeight * ratio));
  }
  return Math.min(24, Math.max(14, rowHeight - 16));
}

/**
 * Pure geometry builder that converts Gantt state into flat GPU quads
 * rendered in a single WebGL draw call with 2D viewport culling (rows + columns).
 */
export function buildGanttQuads(state: GanttRenderState): GanttQuad[] {
  const width = Math.max(1, state.viewportWidth);
  const fullHeight = Math.max(1, state.rows.length * state.rowHeight);
  const scrollY = Math.max(0, state.scrollY ?? 0);
  const viewH = Math.max(1, state.viewportHeight ?? fullHeight);
  const { theme, rowHeight, gridOptions, rowStyles } = state;
  const quads: GanttQuad[] = [];

  if (state.rows.length === 0) return quads;

  const showRowDividers = gridOptions?.showRowDividers !== false;
  const showDayLines = gridOptions?.showDayLines !== false;
  const showWeekLines = gridOptions?.showWeekLines !== false;
  const weekInterval = Math.max(1, Math.round(gridOptions?.weekInterval ?? 5));
  const dayLineWidth = Math.max(0.5, gridOptions?.dayLineWidth ?? 1);
  const weekLineWidth = Math.max(0.5, gridOptions?.weekLineWidth ?? 1.5);
  const todayLineWidth = Math.max(0.5, gridOptions?.todayLineWidth ?? 2);
  const dependencyLineWidth = Math.max(0.5, gridOptions?.dependencyLineWidth ?? 1.5);
  const hideWebGLBars = Boolean(gridOptions?.hideWebGLBars);

  const startRow = Math.max(0, Math.floor(scrollY / rowHeight));
  const endRow = Math.min(state.rows.length - 1, Math.ceil((scrollY + viewH) / rowHeight));

  // 1. Visible row stripes, highlight tints, custom row backgrounds, hover & dividers
  for (let idx = startRow; idx <= endRow; idx += 1) {
    const row = state.rows[idx];
    const rowStyle = rowStyles?.[row.rowId];
    const y = idx * rowHeight - scrollY;

    if (rowStyle?.canvasRowBg) {
      quads.push({ x: 0, y, w: width, h: rowHeight, c: rowStyle.canvasRowBg });
    } else if (row.kind === 'group') {
      quads.push({ x: 0, y, w: width, h: rowHeight, c: theme.canvasGroupRow });
    } else if (row.highlight) {
      quads.push({ x: 0, y, w: width, h: rowHeight, c: theme.canvasHighlightRow });
    } else if (idx % 2 === 1) {
      quads.push({ x: 0, y, w: width, h: rowHeight, c: theme.canvasZebraRow });
    }

    if (row.rowId === state.hoveredRowId || row.rowId === state.activeRowId) {
      quads.push({ x: 0, y, w: width, h: rowHeight, c: theme.canvasHoverRow });
    }

    if (showRowDividers) {
      quads.push({ x: 0, y: y + rowHeight - 1, w: width, h: 1, c: theme.canvasDivider });
    }
  }

  // 2. Vertical day & week grid lines (culled to visible viewport window)
  if (showDayLines || showWeekLines) {
    const startDayVis = Math.max(0, Math.floor(state.scrollX / state.dayWidth));
    const endDayVis = Math.min(
      state.totalDays,
      Math.ceil((state.scrollX + width) / state.dayWidth) + 1
    );
    for (let d = startDayVis; d <= endDayVis; d += 1) {
      const isWeek = d % weekInterval === 0;
      if (isWeek && !showWeekLines) continue;
      if (!isWeek && !showDayLines) continue;
      const x = d * state.dayWidth - state.scrollX;
      quads.push({
        x,
        y: 0,
        w: isWeek ? weekLineWidth : dayLineWidth,
        h: viewH,
        c: isWeek ? theme.canvasGridWeek : theme.canvasGridDay,
      });
    }
  }

  // 3. Optional Today vertical marker line
  if (
    typeof state.todayDayIndex === 'number' &&
    state.todayDayIndex >= 0 &&
    state.todayDayIndex <= state.totalDays
  ) {
    const tx = state.todayDayIndex * state.dayWidth - state.scrollX;
    if (tx >= -todayLineWidth && tx <= width + todayLineWidth) {
      quads.push({ x: tx, y: 0, w: todayLineWidth, h: viewH, c: theme.canvasTodayLine });
    }
  }

  // 4. Optional finish-to-start dependency connectors (vertically culled)
  if (state.showDependencies !== false) {
    const taskMap = new Map<string, { row: GanttRow; idx: number }>();
    state.rows.forEach((row, idx) => {
      if (row.kind === 'task' && row.taskId) {
        taskMap.set(row.taskId, { row, idx });
      }
    });

    const depColor = theme.canvasDependency;
    const thickness = dependencyLineWidth;

    state.rows.forEach((row, toIdx) => {
      if (row.kind !== 'task' || !row.dependencies || row.dependencies.length === 0) return;
      const toX = row.startDay * state.dayWidth - state.scrollX;
      const toY = toIdx * rowHeight + rowHeight / 2 - scrollY;

      for (const predId of row.dependencies) {
        const pred = taskMap.get(predId);
        if (!pred) continue;
        const fromW = Math.max(10, pred.row.durationDays * state.dayWidth);
        const fromX = pred.row.startDay * state.dayWidth - state.scrollX + fromW;
        const fromY = pred.idx * rowHeight + rowHeight / 2 - scrollY;

        if (Math.max(fromY, toY) < -rowHeight || Math.min(fromY, toY) > viewH + rowHeight) continue;
        if (Math.max(fromX, toX) < -24 || Math.min(fromX, toX) > width + 24) continue;

        const stubX = fromX + 8;
        if (toX >= stubX) {
          quads.push({ x: fromX, y: fromY - thickness / 2, w: stubX - fromX, h: thickness, c: depColor });
          const minY = Math.min(fromY, toY);
          quads.push({ x: stubX - thickness / 2, y: minY, w: thickness, h: Math.abs(toY - fromY) + thickness / 2, c: depColor });
          quads.push({ x: stubX, y: toY - thickness / 2, w: Math.max(2, toX - stubX), h: thickness, c: depColor });
        } else {
          const midY = fromY < toY ? fromY + rowHeight / 2 : fromY - rowHeight / 2;
          const entryX = toX - 8;
          quads.push({ x: fromX, y: fromY - thickness / 2, w: 8, h: thickness, c: depColor });
          quads.push({ x: stubX - thickness / 2, y: Math.min(fromY, midY), w: thickness, h: Math.abs(midY - fromY), c: depColor });
          quads.push({ x: Math.min(stubX, entryX), y: midY - thickness / 2, w: Math.abs(stubX - entryX), h: thickness, c: depColor });
          quads.push({ x: entryX - thickness / 2, y: Math.min(midY, toY), w: thickness, h: Math.abs(toY - midY), c: depColor });
          quads.push({ x: entryX, y: toY - thickness / 2, w: 8, h: thickness, c: depColor });
        }
        quads.push({ x: toX - 4, y: toY - 3, w: 4, h: 6, c: depColor });
      }
    });
  }

  // 5. Visible group summary bracket bars & task bars
  if (!hideWebGLBars) {
    for (let idx = startRow; idx <= endRow; idx += 1) {
      const row = state.rows[idx];
      const rowStyle = rowStyles?.[row.rowId];
      if (rowStyle?.hideDefaultBar) continue;

      const x = row.startDay * state.dayWidth - state.scrollX;
      const w = Math.max(10, row.durationDays * state.dayWidth);
      if (x + w < -20 || x > width + 20) continue;

      const yCenter = idx * rowHeight + rowHeight / 2 - scrollY;
      const isHot = row.rowId === state.hoveredRowId || row.rowId === state.activeRowId;
      const barH = resolveGanttBarHeight(row, rowHeight, gridOptions, rowStyle);
      const barY = yCenter - barH / 2;

      if (row.kind === 'group') {
        const barColor = rowStyle?.barColor
          ? hexToRgba(rowStyle.barColor, isHot ? 0.98 : 0.9)
          : isHot
            ? theme.canvasGroupBarHot
            : theme.canvasGroupBar;
        quads.push({ x, y: barY, w, h: barH, c: barColor });
        quads.push({ x, y: barY + barH, w: 4, h: 5, c: barColor });
        quads.push({ x: x + w - 4, y: barY + barH, w: 4, h: 5, c: barColor });
        if (state.showProgress !== false && row.progress > 0) {
          const pW = Math.max(2, (w * row.progress) / 100);
          quads.push({ x, y: barY + barH - 3, w: pW, h: 3, c: rowStyle?.progressColor ?? theme.canvasGroupBarHot });
        }
      } else {
        const alpha = isHot ? 1 : 0.9;
        const barRgba: RGBA = rowStyle?.barColor
          ? hexToRgba(rowStyle.barColor, alpha)
          : [row.color[0], row.color[1], row.color[2], alpha];
        quads.push({ x, y: barY, w, h: barH, c: barRgba });

        if (state.showProgress !== false && row.progress > 0) {
          const pW = Math.max(2, (w * row.progress) / 100);
          quads.push({ x, y: barY + barH - 4, w: pW, h: 4, c: rowStyle?.progressColor ?? theme.canvasProgressFill });
        }

        if (isHot) {
          quads.push({ x: x + 2, y: barY + 4, w: 3, h: Math.max(4, barH - 8), c: theme.canvasResizeHandle });
          quads.push({ x: x + w - 5, y: barY + 4, w: 3, h: Math.max(4, barH - 8), c: theme.canvasResizeHandle });
        }
      }
    }
  }

  return quads;
}
