import type {
  GanttDragMode,
  GanttGroup,
  GanttRow,
  PopoverAnchorRect,
} from '../types/gantt';
import { shiftGroupTasks } from './ScheduleEngine';

export interface GanttDragSession {
  mode: GanttDragMode;
  row: GanttRow;
  startClientX: number;
  origGroups: GanttGroup[];
  origStartDay: number;
  origDuration: number;
}

/** Hit-tests pointer coordinates against rendered Gantt bars and resize edges. */
export function hitTestGanttBar(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top'>,
  scrollX: number,
  dayWidth: number,
  rowHeight: number,
  rows: GanttRow[],
  scrollY = 0
): { row: GanttRow | null; edge: GanttDragMode | null } {
  const x = clientX - rect.left + scrollX;
  const y = clientY - rect.top + scrollY;
  const rowIdx = Math.floor(y / rowHeight);
  const row = rows[rowIdx] ?? null;
  if (!row) return { row: null, edge: null };

  const barLeft = row.startDay * dayWidth;
  const barRight = barLeft + Math.max(10, row.durationDays * dayWidth);
  if (x < barLeft - 6 || x > barRight + 6) return { row, edge: null };

  if (row.kind === 'group') return { row, edge: 'move-group' };
  if (x <= barLeft + 8) return { row, edge: 'resize-left' };
  if (x >= barRight - 8) return { row, edge: 'resize-right' };
  return { row, edge: 'move-task' };
}

/** Converts a horizontal pixel offset inside the timeline into a clamped 0-based day index. */
export function getGanttDayFromOffsetX(
  offsetX: number,
  dayWidth: number,
  totalDays: number
): number {
  return Math.max(0, Math.min(totalDays - 1, Math.floor(offsetX / dayWidth)));
}

/** Computes viewport-relative anchor coordinates for floating popovers attached to a bar. */
export function makeGanttBarAnchorRect(
  rect: Pick<DOMRect, 'left' | 'top' | 'right'>,
  row: GanttRow,
  rows: GanttRow[],
  dayWidth: number,
  rowHeight: number,
  scrollX: number,
  scrollY = 0
): PopoverAnchorRect {
  const rowIdx = rows.findIndex((r) => r.rowId === row.rowId);
  const barLeftScreen = rect.left + row.startDay * dayWidth - scrollX;
  const barRightScreen = barLeftScreen + Math.max(10, row.durationDays * dayWidth);
  const topScreen = rect.top + Math.max(0, rowIdx) * rowHeight - scrollY;
  return {
    top: topScreen,
    bottom: topScreen + rowHeight,
    left: Math.max(rect.left, barLeftScreen),
    right: Math.min(rect.right, barRightScreen),
  };
}

/** Applies a day delta from an active drag session onto its snapshot groups. */
export function applyGanttDragDelta(
  drag: GanttDragSession,
  deltaDays: number
): GanttGroup[] {
  if (drag.mode === 'move-group') {
    return shiftGroupTasks(drag.origGroups, drag.row.groupId, deltaDays);
  }

  return drag.origGroups.map((group) => {
    if (group.id !== drag.row.groupId) return group;
    return {
      ...group,
      items: group.items.map((item, idx) => {
        if (idx !== drag.row.taskIdx) return item;
        if (drag.mode === 'move-task') {
          return { ...item, startDayOffset: Math.max(0, drag.origStartDay + deltaDays) };
        }
        if (drag.mode === 'resize-right') {
          return { ...item, durationDays: Math.max(1, drag.origDuration + deltaDays) };
        }
        const maxShift = drag.origDuration - 1;
        const shift = Math.min(maxShift, Math.max(-drag.origStartDay, deltaDays));
        return {
          ...item,
          startDayOffset: drag.origStartDay + shift,
          durationDays: Math.max(1, drag.origDuration - shift),
        };
      }),
    };
  });
}
