import { describe, expect, it } from 'vitest';
import type { GanttGroup } from '../src/gantt/types/gantt';
import {
  buildGanttRows,
  ensureGanttOffsets,
  layoutGroupsParallel,
  layoutGroupsSequential,
  reorderGanttTree,
  replaceGanttTask,
  shiftGroupTasks,
} from '../src/gantt/core/ScheduleEngine';

const sampleGroups = (): GanttGroup[] => [
  {
    id: 'g1',
    name: 'Group 1',
    items: [
      { id: 't1', title: 'Task 1', durationDays: 3, progress: 100 },
      { id: 't2', title: 'Task 2', durationDays: 4, progress: 50 },
    ],
  },
  {
    id: 'g2',
    name: 'Group 2',
    items: [{ id: 't3', title: 'Task 3', durationDays: 5, progress: 0 }],
  },
];

describe('ScheduleEngine', () => {
  it('normalizes missing offsets sequentially and clamps duration >= 1', () => {
    const res = ensureGanttOffsets([
      { id: 'g1', name: 'G1', items: [{ id: 'a', title: 'A', durationDays: 0 }] },
      { id: 'g2', name: 'G2', items: [{ id: 'b', title: 'B', durationDays: 3 }] },
    ]);
    expect(res[0].items[0].startDayOffset).toBe(0);
    expect(res[0].items[0].durationDays).toBe(1);
    expect(res[1].items[0].startDayOffset).toBe(1);
  });

  it('lays out groups in parallel starting at day 0', () => {
    const parallel = layoutGroupsParallel(sampleGroups());
    expect(parallel[0].items[0].startDayOffset).toBe(0);
    expect(parallel[0].items[1].startDayOffset).toBe(3);
    expect(parallel[1].items[0].startDayOffset).toBe(0);
  });

  it('lays out groups sequentially end-to-end', () => {
    const seq = layoutGroupsSequential(sampleGroups());
    expect(seq[0].items[0].startDayOffset).toBe(0);
    expect(seq[0].items[1].startDayOffset).toBe(3);
    expect(seq[1].items[0].startDayOffset).toBe(7);
  });

  it('shifts group tasks and clamps at day 0', () => {
    const seq = layoutGroupsSequential(sampleGroups());
    const shifted = shiftGroupTasks(seq, 'g2', -10);
    expect(shifted[1].items[0].startDayOffset).toBe(0);
    const forward = shiftGroupTasks(seq, 'g1', 2);
    expect(forward[0].items[0].startDayOffset).toBe(2);
    expect(forward[0].items[1].startDayOffset).toBe(5);
  });

  it('replaces a single task cleanly', () => {
    const updated = replaceGanttTask(sampleGroups(), 'g1', 1, {
      id: 't2',
      title: 'Updated Task',
      startDayOffset: 4,
      durationDays: 6,
      progress: 80,
    });
    expect(updated[0].items[1].title).toBe('Updated Task');
    expect(updated[0].items[1].durationDays).toBe(6);
  });

  it('reorders groups and moves tasks across groups', () => {
    const groups = sampleGroups();
    const { rows } = buildGanttRows(groups, new Set());
    const g2Row = rows.find((r) => r.kind === 'group' && r.groupId === 'g2')!;
    const reordered = reorderGanttTree(groups, { kind: 'group', groupId: 'g1' }, g2Row);
    expect(reordered?.[0].id).toBe('g2');

    const crossMoved = reorderGanttTree(groups, { kind: 'task', groupId: 'g1', taskIdx: 0 }, g2Row);
    expect(crossMoved?.[0].items).toHaveLength(1);
    expect(crossMoved?.[1].items).toHaveLength(2);
  });

  it('hides tasks for collapsed groups while preserving total taskCount and span', () => {
    const built = buildGanttRows(sampleGroups(), new Set(['g1']));
    expect(built.rows).toHaveLength(3); // g1, g2, t3
    expect(built.taskCount).toBe(3);
    expect(built.scheduleSpanDays).toBe(12);
    expect(built.averageProgress).toBe(50);
  });
});
