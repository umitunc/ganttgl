import type { GanttCalendarOptions, GanttGroup } from '../types/gantt';
import { addScheduleDays, formatIsoDate } from './CalendarEngine';
import { ensureGanttOffsets } from './ScheduleEngine';

function escapeCsvCell(raw: string): string {
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/** Serializes normalized Gantt groups and tasks to formatted JSON. */
export function exportGanttToJSON(
  groups: GanttGroup[],
  startDate: Date,
  options?: GanttCalendarOptions
): string {
  const normalized = ensureGanttOffsets(groups);
  const payload = {
    startDate: formatIsoDate(startDate),
    workdaysOnly: options?.workdaysOnly !== false,
    groups: normalized.map((group) => ({
      ...group,
      items: group.items.map((item) => {
        const start = item.startDayOffset ?? 0;
        const dur = Math.max(1, item.durationDays);
        return {
          ...item,
          startDate: formatIsoDate(addScheduleDays(startDate, start, options)),
          endDate: formatIsoDate(addScheduleDays(startDate, start + dur, options)),
        };
      }),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/** Serializes normalized Gantt tasks into RFC-4180 CSV rows. */
export function exportGanttToCSV(
  groups: GanttGroup[],
  startDate: Date,
  options?: GanttCalendarOptions
): string {
  const normalized = ensureGanttOffsets(groups);
  const headers = [
    'Group ID',
    'Group Name',
    'Task ID',
    'Task Title',
    'Start Offset',
    'Duration Days',
    'Start Date',
    'End Date',
    'Progress',
    'Assignee',
    'Dependencies',
  ];
  const lines = [headers.join(',')];

  for (const group of normalized) {
    for (const item of group.items) {
      const start = item.startDayOffset ?? 0;
      const dur = Math.max(1, item.durationDays);
      const row = [
        group.id,
        group.name,
        item.id,
        item.title,
        String(start),
        String(dur),
        formatIsoDate(addScheduleDays(startDate, start, options)),
        formatIsoDate(addScheduleDays(startDate, start + dur, options)),
        String(item.progress ?? 0),
        item.assignee ?? '',
        (item.dependencies ?? []).join(';'),
      ];
      lines.push(row.map(escapeCsvCell).join(','));
    }
  }

  return lines.join('\n');
}
