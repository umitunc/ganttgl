import { useEffect, useRef, useState } from 'react';
import type { GanttGroup, GanttPopoverState, GanttRow, GanttTask } from '../types/gantt';
import type { GanttGridOptions, GanttRowVisualStyle } from '../types/templates';
import type { GanttThemeTokens } from '../types/theme';
import {
  applyGanttDragDelta,
  getGanttDayFromOffsetX,
  hitTestGanttBar,
  makeGanttBarAnchorRect,
  type GanttDragSession,
} from '../core/HitTestEngine';
import { ensureGanttOffsets } from '../core/ScheduleEngine';
import { WebGLGanttRenderer } from '../renderer/WebGLGanttRenderer';

interface UseGanttCanvasControllerParams {
  groups: GanttGroup[];
  rows: GanttRow[];
  totalDays: number;
  dayWidth: number;
  rowHeight: number;
  scrollX: number;
  scrollY: number;
  viewportWidth: number;
  viewportHeight: number;
  editable: boolean;
  hoveredRow: GanttRow | null;
  theme: GanttThemeTokens;
  showProgress: boolean;
  showDependencies: boolean;
  todayDayIndex: number | null;
  gridOptions?: GanttGridOptions;
  rowStyles?: Record<string, GanttRowVisualStyle>;
  onChangeGroups: (next: GanttGroup[]) => void;
  onHoverRow: (row: GanttRow | null) => void;
  onTogglePinnedDay: (day: number) => void;
  onOpenPopover: (next: GanttPopoverState) => void;
  onPushHistory: (snapshot: GanttGroup[]) => void;
  onTaskClick?: (task: GanttTask, group: GanttGroup) => void;
  onTaskDoubleClick?: (task: GanttTask, group: GanttGroup) => void;
  onTaskMove?: (task: GanttTask, group: GanttGroup, startDayOffset: number) => void;
  onTaskResize?: (task: GanttTask, group: GanttGroup, startDayOffset: number, durationDays: number) => void;
  onGroupShift?: (group: GanttGroup, deltaDays: number) => void;
  onRendererReady?: (info: { isWebGL: boolean }) => void;
}

/** Manages WebGL Gantt renderer lifecycle, ResizeObserver, and 2D-virtualized bar interactions. */
export function useGanttCanvasController(params: UseGanttCanvasControllerParams) {
  const {
    groups, rows, totalDays, dayWidth, rowHeight, scrollX, scrollY, viewportWidth, viewportHeight,
    editable, hoveredRow, theme, showProgress, showDependencies, todayDayIndex, gridOptions, rowStyles,
    onChangeGroups, onHoverRow, onTogglePinnedDay, onOpenPopover, onPushHistory,
    onTaskClick, onTaskDoubleClick, onTaskMove, onTaskResize, onGroupShift, onRendererReady,
  } = params;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<WebGLGanttRenderer | null>(null);
  const [cursorStyle, setCursorStyle] = useState<string>('default');
  const [drag, setDrag] = useState<GanttDragSession | null>(null);
  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new WebGLGanttRenderer(canvas);
    rendererRef.current = renderer;
    onRendererReady?.({ isWebGL: renderer.isWebGL });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => setResizeTick((t) => t + 1));
      ro.observe(canvas);
    }
    return () => {
      ro?.disconnect();
      renderer.dispose();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const raf = requestAnimationFrame(() => {
      renderer.render({
        rows,
        totalDays,
        dayWidth,
        rowHeight,
        scrollX,
        scrollY,
        viewportWidth,
        viewportHeight,
        hoveredRowId: hoveredRow?.rowId ?? null,
        activeRowId: drag?.row.rowId ?? null,
        theme,
        showProgress,
        showDependencies,
        todayDayIndex,
        gridOptions,
        rowStyles,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [rows, totalDays, dayWidth, rowHeight, scrollX, scrollY, viewportWidth, viewportHeight, hoveredRow, drag, theme, showProgress, showDependencies, todayDayIndex, gridOptions, rowStyles, resizeTick]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const { row, edge } = hitTestGanttBar(e.clientX, e.clientY, rect, scrollX, dayWidth, rowHeight, rows, scrollY);

    if (!editable || !row || !edge) {
      if (row && edge && row.kind === 'task' && row.taskIdx !== undefined) {
        const grp = groups.find((g) => g.id === row.groupId);
        const tsk = grp?.items[row.taskIdx];
        if (grp && tsk) onTaskClick?.(tsk, grp);
        onOpenPopover({
          mode: 'info',
          groupId: row.groupId,
          taskIdx: row.taskIdx,
          fallbackStartDay: row.startDay,
          anchorRect: makeGanttBarAnchorRect(rect, row, rows, dayWidth, rowHeight, scrollX, scrollY),
        });
        return;
      }
      onTogglePinnedDay(getGanttDayFromOffsetX(e.clientX - rect.left + scrollX, dayWidth, totalDays));
      return;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDrag({
      mode: edge,
      row,
      startClientX: e.clientX,
      origGroups: ensureGanttOffsets(groups),
      origStartDay: row.startDay,
      origDuration: row.durationDays,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drag) {
      const deltaDays = Math.round((e.clientX - drag.startClientX) / dayWidth);
      onChangeGroups(applyGanttDragDelta(drag, deltaDays));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const { row, edge } = hitTestGanttBar(e.clientX, e.clientY, rect, scrollX, dayWidth, rowHeight, rows, scrollY);
    onHoverRow(row);
    if (!editable || !edge) setCursorStyle('default');
    else if (edge === 'resize-left' || edge === 'resize-right') setCursorStyle('ew-resize');
    else setCursorStyle('grab');
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag) return;
    const moved = Math.abs(e.clientX - drag.startClientX) >= 4;
    const deltaDays = Math.round((e.clientX - drag.startClientX) / dayWidth);
    const changed = JSON.stringify(drag.origGroups) !== JSON.stringify(groups);

    if (changed) {
      onPushHistory(drag.origGroups);
      const grp = groups.find((g) => g.id === drag.row.groupId);
      if (grp) {
        if (drag.mode === 'move-group') onGroupShift?.(grp, deltaDays);
        else if (drag.row.taskIdx !== undefined && grp.items[drag.row.taskIdx]) {
          const tsk = grp.items[drag.row.taskIdx];
          if (drag.mode === 'move-task') onTaskMove?.(tsk, grp, tsk.startDayOffset ?? 0);
          else onTaskResize?.(tsk, grp, tsk.startDayOffset ?? 0, tsk.durationDays);
        }
      }
    } else if (!moved && drag.row.kind === 'task' && drag.row.taskIdx !== undefined) {
      const grp = groups.find((g) => g.id === drag.row.groupId);
      const tsk = grp?.items[drag.row.taskIdx];
      if (grp && tsk) onTaskClick?.(tsk, grp);
      const rect = e.currentTarget.getBoundingClientRect();
      onOpenPopover({
        mode: 'info',
        groupId: drag.row.groupId,
        taskIdx: drag.row.taskIdx,
        fallbackStartDay: drag.row.startDay,
        anchorRect: makeGanttBarAnchorRect(rect, drag.row, rows, dayWidth, rowHeight, scrollX, scrollY),
      });
    }
    setDrag(null);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!editable) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { row, edge } = hitTestGanttBar(e.clientX, e.clientY, rect, scrollX, dayWidth, rowHeight, rows, scrollY);
    if (!row || !edge || row.kind !== 'task' || row.taskIdx === undefined) return;
    const grp = groups.find((g) => g.id === row.groupId);
    const tsk = grp?.items[row.taskIdx];
    if (grp && tsk) onTaskDoubleClick?.(tsk, grp);
    onOpenPopover({
      mode: 'edit',
      groupId: row.groupId,
      taskIdx: row.taskIdx,
      fallbackStartDay: row.startDay,
      anchorRect: makeGanttBarAnchorRect(rect, row, rows, dayWidth, rowHeight, scrollX, scrollY),
    });
  };

  const handlePointerLeave = () => {
    if (!drag) onHoverRow(null);
  };

  return {
    canvasRef,
    isDragging: Boolean(drag),
    cursorStyle,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleDoubleClick,
    handlePointerLeave,
  };
}
