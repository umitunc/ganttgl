import type {
  GanttGroup,
  GanttRow,
  GanttTask,
  GanttTreeDragSource,
} from '../types/gantt';
import { GROUP_PALETTE, HIGHLIGHT_PALETTE, hexToRgba } from '../theme/palettes';
import type { GanttThemeTokens } from '../types/theme';

function clampProgress(value?: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Normalizes missing startDayOffset values sequentially and clamps durations >= 1. */
export function ensureGanttOffsets(groups: GanttGroup[]): GanttGroup[] {
  let cursor = 0;
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const dur = Math.max(1, Math.round(item.durationDays || 1));
      if (typeof item.startDayOffset === 'number' && Number.isFinite(item.startDayOffset)) {
        const start = Math.max(0, Math.round(item.startDayOffset));
        cursor = Math.max(cursor, start + dur);
        return { ...item, startDayOffset: start, durationDays: dur };
      }
      const start = cursor;
      cursor += dur;
      return { ...item, startDayOffset: start, durationDays: dur };
    }),
  }));
}

/** Arranges all groups and tasks strictly sequentially end-to-end starting at day 0. */
export function layoutGroupsSequential(groups: GanttGroup[]): GanttGroup[] {
  let cursor = 0;
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const dur = Math.max(1, Math.round(item.durationDays || 1));
      const start = cursor;
      cursor += dur;
      return { ...item, startDayOffset: start, durationDays: dur };
    }),
  }));
}

/** Aligns every group to day 0 so groups run in parallel while tasks stay sequential within each group. */
export function layoutGroupsParallel(groups: GanttGroup[]): GanttGroup[] {
  return groups.map((group) => {
    let groupCursor = 0;
    return {
      ...group,
      items: group.items.map((item) => {
        const dur = Math.max(1, Math.round(item.durationDays || 1));
        const start = groupCursor;
        groupCursor += dur;
        return { ...item, startDayOffset: start, durationDays: dur };
      }),
    };
  });
}

/** Shifts every task inside a group by deltaDays, clamped so no task goes below day 0. */
export function shiftGroupTasks(
  groups: GanttGroup[],
  groupId: string,
  deltaDays: number
): GanttGroup[] {
  const normalized = ensureGanttOffsets(groups);
  return normalized.map((group) => {
    if (group.id !== groupId || group.items.length === 0) return group;
    const minStart = Math.min(...group.items.map((it) => it.startDayOffset ?? 0));
    const clampedDelta = Math.max(-minStart, Math.round(deltaDays));
    if (clampedDelta === 0) return group;
    return {
      ...group,
      items: group.items.map((it) => ({
        ...it,
        startDayOffset: Math.max(0, (it.startDayOffset ?? 0) + clampedDelta),
      })),
    };
  });
}

/** Returns a new groups array with a single task replaced and offsets normalized. */
export function replaceGanttTask(
  groups: GanttGroup[],
  groupId: string,
  taskIdx: number,
  updated: GanttTask
): GanttGroup[] {
  return ensureGanttOffsets(groups).map((group) => {
    if (group.id !== groupId) return group;
    return {
      ...group,
      items: group.items.map((it, idx) => (idx === taskIdx ? updated : it)),
    };
  });
}

/** Pure tree drag-and-drop reorder supporting both group reordering and cross-group task moves. */
export function reorderGanttTree(
  groups: GanttGroup[],
  source: GanttTreeDragSource,
  target: GanttRow
): GanttGroup[] | null {
  if (source.kind === 'group') {
    if (target.kind !== 'group' || source.groupId === target.groupId) return null;
    const fromIdx = groups.findIndex((g) => g.id === source.groupId);
    const toIdx = groups.findIndex((g) => g.id === target.groupId);
    if (fromIdx < 0 || toIdx < 0) return null;
    const next = [...groups];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    return next;
  }

  if (source.taskIdx === undefined) return null;
  const sourceGroupIdx = groups.findIndex((g) => g.id === source.groupId);
  if (sourceGroupIdx < 0) return null;
  const movingTask = groups[sourceGroupIdx].items[source.taskIdx];
  if (!movingTask) return null;

  const targetGroupId = target.groupId;
  const targetIdx = target.kind === 'task' ? target.taskIdx : undefined;
  if (source.groupId === targetGroupId && targetIdx === source.taskIdx) return null;

  const srcTaskIdx = source.taskIdx;
  return groups.map((group) => {
    if (group.id === source.groupId && group.id === targetGroupId) {
      const items = [...group.items];
      const [removed] = items.splice(srcTaskIdx, 1);
      const insertAt = targetIdx !== undefined ? Math.min(items.length, targetIdx) : items.length;
      items.splice(insertAt, 0, removed);
      return { ...group, items };
    }
    if (group.id === source.groupId) {
      return { ...group, items: group.items.filter((_, idx) => idx !== srcTaskIdx) };
    }
    if (group.id === targetGroupId) {
      const items = [...group.items];
      const insertAt = targetIdx !== undefined ? Math.min(items.length, targetIdx) : items.length;
      items.splice(insertAt, 0, movingTask);
      return { ...group, items };
    }
    return group;
  });
}

export interface BuildRowsResult {
  rows: GanttRow[];
  totalDays: number;
  scheduleSpanDays: number;
  averageProgress: number;
  taskCount: number;
}

/** Flattens nested Gantt groups and tasks into virtualizable rows with computed bounds. */
export function buildGanttRows(
  groups: GanttGroup[],
  collapsedGroupIds: Set<string>,
  theme?: GanttThemeTokens,
  daysLabel = 'd'
): BuildRowsResult {
  const normalized = ensureGanttOffsets(groups);
  const rows: GanttRow[] = [];
  let maxEnd = 10;
  let scheduleMaxEnd = 0;
  let totalProgress = 0;
  let taskCount = 0;

  normalized.forEach((group, groupIdx) => {
    const fallbackPalette = GROUP_PALETTE[groupIdx % GROUP_PALETTE.length];
    const groupHex = group.color || fallbackPalette.hex;
    const groupStart =
      group.items.length > 0 ? Math.min(...group.items.map((it) => it.startDayOffset ?? 0)) : 0;
    const groupEnd =
      group.items.length > 0
        ? Math.max(
            ...group.items.map((it) => (it.startDayOffset ?? 0) + Math.max(1, it.durationDays || 1))
          )
        : groupStart + 1;

    const groupDuration = Math.max(1, groupEnd - groupStart);
    const groupProgress =
      group.items.length > 0
        ? Math.round(
            group.items.reduce((sum, it) => sum + clampProgress(it.progress), 0) /
              group.items.length
          )
        : 0;

    maxEnd = Math.max(maxEnd, groupEnd);
    scheduleMaxEnd = Math.max(scheduleMaxEnd, groupEnd);

    rows.push({
      rowId: `grp:${group.id}`,
      kind: 'group',
      groupId: group.id,
      groupIdx,
      title: group.name,
      subtitle: group.subtitle || `${groupDuration}${daysLabel}`,
      startDay: groupStart,
      durationDays: groupDuration,
      progress: groupProgress,
      color: theme ? theme.canvasGroupBar : [0.118, 0.161, 0.231, 0.92],
      hexColor: groupHex,
    });

    if (!collapsedGroupIds.has(group.id)) {
      group.items.forEach((item, taskIdx) => {
        const start = item.startDayOffset ?? 0;
        const dur = Math.max(1, Math.round(item.durationDays || 1));
        const progress = clampProgress(item.progress);
        const isHighlight = Boolean(item.highlight);
        const taskHex = item.color || (isHighlight ? HIGHLIGHT_PALETTE.hex : groupHex);
        const taskRgba = item.color
          ? hexToRgba(item.color, 1)
          : isHighlight
            ? HIGHLIGHT_PALETTE.rgba
            : group.color
              ? hexToRgba(group.color, 1)
              : fallbackPalette.rgba;

        maxEnd = Math.max(maxEnd, start + dur);
        taskCount += 1;
        totalProgress += progress;

        rows.push({
          rowId: `tsk:${group.id}:${item.id}`,
          kind: 'task',
          groupId: group.id,
          groupIdx,
          taskId: item.id,
          taskIdx,
          title: item.title || `Task #${taskIdx + 1}`,
          subtitle: `${dur}${daysLabel}`,
          startDay: start,
          durationDays: dur,
          progress,
          color: taskRgba,
          hexColor: taskHex,
          highlight: isHighlight || undefined,
          badge: item.badge,
          assignee: item.assignee,
          assigneeAvatarUrl: item.assigneeAvatarUrl,
          size: item.size,
          dependencies: item.dependencies,
        });
      });
    } else {
      group.items.forEach((item) => {
        taskCount += 1;
        totalProgress += clampProgress(item.progress);
      });
    }
  });

  return {
    rows,
    totalDays: Math.max(15, maxEnd + 5),
    scheduleSpanDays: Math.max(1, scheduleMaxEnd),
    averageProgress: taskCount > 0 ? Math.round(totalProgress / taskCount) : 0,
    taskCount,
  };
}
