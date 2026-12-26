import { describe, expect, it } from 'vitest';
import {
  applyGanttDragDelta,
  getGanttDayFromOffsetX,
  hitTestGanttBar,
  makeGanttBarAnchorRect,
} from '../src/gantt/core/HitTestEngine';
import { buildGanttRows, ensureGanttOffsets } from '../src/gantt/core/ScheduleEngine';

const groups = ensureGanttOffsets([
  {
    id: 'g1',
    name: 'Phase 1',
    items: [{ id: 't1', title: 'Task 1', startDayOffset: 2, durationDays: 5 }],
  },
]);

describe('HitTestEngine', () => {
  const { rows } = buildGanttRows(groups, new Set());
  const rect = { left: 100, top: 50, right: 900 };
  const dayWidth = 28;
  const rowHeight = 38;

  it('detects group move, task move, left resize, right resize, and miss', () => {
    expect(hitTestGanttBar(100 + 3 * 28, 50 + 10, rect, 0, dayWidth, rowHeight, rows).edge).toBe('move-group');
    expect(hitTestGanttBar(100 + 2 * 28 + 2, 50 + 50, rect, 0, dayWidth, rowHeight, rows).edge).toBe('resize-left');
    expect(hitTestGanttBar(100 + 7 * 28 - 2, 50 + 50, rect, 0, dayWidth, rowHeight, rows).edge).toBe('resize-right');
    expect(hitTestGanttBar(100 + 4 * 28, 50 + 50, rect, 0, dayWidth, rowHeight, rows).edge).toBe('move-task');
    expect(hitTestGanttBar(100 + 15 * 28, 50 + 50, rect, 0, dayWidth, rowHeight, rows).edge).toBeNull();
  });

  it('clamps day offset conversion inside bounds', () => {
    expect(getGanttDayFromOffsetX(-20, 28, 10)).toBe(0);
    expect(getGanttDayFromOffsetX(5000, 28, 10)).toBe(9);
    expect(getGanttDayFromOffsetX(60, 28, 10)).toBe(2);
  });

  it('applies move and resize drag deltas safely with min duration 1', () => {
    const taskRow = rows[1];
    const moved = applyGanttDragDelta(
      { mode: 'move-task', row: taskRow, startClientX: 0, origGroups: groups, origStartDay: 2, origDuration: 5 },
      -5
    );
    expect(moved[0].items[0].startDayOffset).toBe(0);

    const shrunkRight = applyGanttDragDelta(
      { mode: 'resize-right', row: taskRow, startClientX: 0, origGroups: groups, origStartDay: 2, origDuration: 5 },
      -10
    );
    expect(shrunkRight[0].items[0].durationDays).toBe(1);

    const shrunkLeft = applyGanttDragDelta(
      { mode: 'resize-left', row: taskRow, startClientX: 0, origGroups: groups, origStartDay: 2, origDuration: 5 },
      10
    );
    expect(shrunkLeft[0].items[0].startDayOffset).toBe(6);
    expect(shrunkLeft[0].items[0].durationDays).toBe(1);
  });

  it('computes viewport-clamped anchor rects and accounts for scrollY', () => {
    const anchor = makeGanttBarAnchorRect(rect, rows[1], rows, dayWidth, rowHeight, 0);
    expect(anchor.top).toBe(50 + rowHeight);
    expect(anchor.bottom).toBe(50 + rowHeight * 2);
    expect(anchor.left).toBe(100 + 2 * dayWidth);

    const hitScrolled = hitTestGanttBar(100 + 4 * 28, 50 + 12, rect, 0, dayWidth, rowHeight, rows, rowHeight);
    expect(hitScrolled.row?.taskId).toBe('t1');
    const anchorScrolled = makeGanttBarAnchorRect(rect, rows[1], rows, dayWidth, rowHeight, 0, rowHeight);
    expect(anchorScrolled.top).toBe(50);
  });
});
