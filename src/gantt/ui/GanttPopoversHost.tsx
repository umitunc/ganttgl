import type { ReactNode } from 'react';
import type { GanttCalendarOptions, GanttGroup, GanttPopoverSlotProps, GanttPopoverState, GanttTask } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays } from '../core/CalendarEngine';
import { GanttEditPopover } from './GanttEditPopover';
import { GanttInfoPopover } from './GanttInfoPopover';

interface GanttPopoversHostProps {
  popoverState: GanttPopoverState | null;
  groups: GanttGroup[];
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  editable: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  renderInfoPopover?: (props: GanttPopoverSlotProps) => ReactNode;
  renderEditPopover?: (props: GanttPopoverSlotProps) => ReactNode;
  onClose: () => void;
  onSwitchToEdit: () => void;
  onSaveTask: (groupId: string, taskIdx: number, updated: GanttTask) => void;
}

/** Hosts default or custom info/edit popovers for the active Gantt task selection. */
export function GanttPopoversHost({
  popoverState,
  groups,
  baseStartDate,
  calendarOptions,
  editable,
  theme,
  locale,
  renderInfoPopover,
  renderEditPopover,
  onClose,
  onSwitchToEdit,
  onSaveTask,
}: GanttPopoversHostProps) {
  if (!popoverState) return null;
  const targetGroup = groups.find((g) => g.id === popoverState.groupId);
  const targetTask = targetGroup ? targetGroup.items[popoverState.taskIdx] ?? null : null;
  if (!targetGroup || !targetTask) return null;

  const targetStart = targetTask.startDayOffset ?? popoverState.fallbackStartDay ?? 0;

  if (popoverState.mode === 'info') {
    if (renderInfoPopover) {
      return (
        <>
          {renderInfoPopover({
            group: targetGroup,
            task: targetTask,
            taskIdx: popoverState.taskIdx,
            startDate: addScheduleDays(baseStartDate, targetStart, calendarOptions),
            endDate: addScheduleDays(baseStartDate, targetStart + Math.max(1, targetTask.durationDays), calendarOptions),
            anchorRect: popoverState.anchorRect,
            editable,
            onClose,
            onRequestEdit: onSwitchToEdit,
            onSave: (updated) => onSaveTask(targetGroup.id, popoverState.taskIdx, updated),
          })}
        </>
      );
    }
    return (
      <GanttInfoPopover
        open
        anchorRect={popoverState.anchorRect}
        groupName={targetGroup.name}
        groupColor={targetGroup.color || theme.accent}
        task={targetTask}
        baseStartDate={baseStartDate}
        calendarOptions={calendarOptions}
        fallbackStartDay={popoverState.fallbackStartDay}
        editable={editable}
        theme={theme}
        locale={locale}
        onClose={onClose}
        onRequestEdit={onSwitchToEdit}
      />
    );
  }

  if (renderEditPopover) {
    return (
      <>
        {renderEditPopover({
          group: targetGroup,
          task: targetTask,
          taskIdx: popoverState.taskIdx,
          startDate: addScheduleDays(baseStartDate, targetStart, calendarOptions),
          endDate: addScheduleDays(baseStartDate, targetStart + Math.max(1, targetTask.durationDays), calendarOptions),
          anchorRect: popoverState.anchorRect,
          editable,
          onClose,
          onRequestEdit: () => {},
          onSave: (updated) => onSaveTask(targetGroup.id, popoverState.taskIdx, updated),
        })}
      </>
    );
  }

  return (
    <GanttEditPopover
      open
      anchorRect={popoverState.anchorRect}
      groupName={targetGroup.name}
      task={targetTask}
      baseStartDate={baseStartDate}
      calendarOptions={calendarOptions}
      fallbackStartDay={popoverState.fallbackStartDay}
      theme={theme}
      locale={locale}
      onClose={onClose}
      onSave={(updated) => onSaveTask(targetGroup.id, popoverState.taskIdx, updated)}
    />
  );
}
