import { useState, type ReactNode } from 'react';
import type { GanttCalendarOptions, GanttGroup, GanttRow, GanttTreeDragSource } from '../types/gantt';
import type {
  GanttGroupRowSlotProps,
  GanttRowVisualStyle,
  GanttTaskRowSlotProps,
  GanttTreeHeaderSlotProps,
} from '../types/templates';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays } from '../core/CalendarEngine';
import { reorderGanttTree } from '../core/ScheduleEngine';
import { GanttTreeDefaultRowContent } from './GanttTreeDefaultRowContent';

interface GanttLeftTreeProps {
  rows: GanttRow[];
  groups: GanttGroup[];
  taskCount: number;
  width: number;
  rowHeight: number;
  collapsed: Set<string>;
  hoveredRow: GanttRow | null;
  editable: boolean;
  headerTitle: string;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  rowStyles?: Record<string, GanttRowVisualStyle>;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  renderTreeHeader?: (props: GanttTreeHeaderSlotProps) => ReactNode;
  renderGroupRow?: (props: GanttGroupRowSlotProps) => ReactNode;
  renderTaskRow?: (props: GanttTaskRowSlotProps) => ReactNode;
  onToggleGroup: (groupId: string) => void;
  onHoverRow: (row: GanttRow | null) => void;
  onInspectTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onEditTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onReorderGroups: (nextGroups: GanttGroup[]) => void;
}

/** Sticky collapsible hierarchy tree supporting drag-and-drop, avatars, task sizes, completion checks, and custom slots. */
export function GanttLeftTree({
  rows, groups, taskCount, width, rowHeight, collapsed, hoveredRow, editable, headerTitle,
  baseStartDate, calendarOptions, rowStyles, theme, locale,
  renderTreeHeader, renderGroupRow, renderTaskRow,
  onToggleGroup, onHoverRow, onInspectTask, onEditTask, onReorderGroups,
}: GanttLeftTreeProps) {
  const [dragSource, setDragSource] = useState<GanttTreeDragSource | null>(null);
  const [dropTargetRowId, setDropTargetRowId] = useState<string | null>(null);
  const isRoomy = rowHeight >= 48;
  const avatarDiameter = isRoomy ? 32 : 24;
  const groupMap = new Map(groups.map((g) => [g.id, g]));

  return (
    <div
      style={{
        position: 'sticky',
        left: 0,
        zIndex: 25,
        width: `${width}px`,
        flexShrink: 0,
        borderRight: `1px solid ${theme.border}`,
        background: theme.bg,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          height: '38px',
          position: 'sticky',
          top: 0,
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.04em',
          color: theme.textMuted,
          background: theme.bgRuler,
          borderBottom: `1px solid ${theme.border}`,
          textTransform: 'uppercase',
          boxSizing: 'border-box',
        }}
      >
        {renderTreeHeader
          ? renderTreeHeader({ title: headerTitle, width, groupCount: groups.length, taskCount, theme, locale })
          : headerTitle}
      </div>

      {rows.map((row) => {
        const isGroup = row.kind === 'group';
        const isCompleted = !isGroup && row.progress >= 100;
        const isHighlight = !isGroup && Boolean(row.highlight);
        const isHovered = hoveredRow?.rowId === row.rowId;
        const isCollapsed = collapsed.has(row.groupId);
        const isDropTarget = dropTargetRowId === row.rowId;
        const rowStyle = rowStyles?.[row.rowId];

        const completedBg = theme.isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.06)';
        const completedHoverBg = theme.isDark ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.11)';

        const defaultRowBg = isGroup
          ? theme.bgGroupRow
          : isHovered
            ? isHighlight
              ? theme.bgHighlightRowHover
              : isCompleted
                ? completedHoverBg
                : theme.bgRowHover
            : isHighlight
              ? theme.bgHighlightRow
              : isCompleted
                ? completedBg
                : theme.bg;

        const defaultContent = (
          <GanttTreeDefaultRowContent
            row={row}
            isGroup={isGroup}
            isCompleted={isCompleted}
            isHighlight={isHighlight}
            isCollapsed={isCollapsed}
            isRoomy={isRoomy}
            avatarDiameter={avatarDiameter}
            editable={editable}
            theme={theme}
            locale={locale}
          />
        );

        const group = groupMap.get(row.groupId);
        const task = !isGroup && group && row.taskIdx !== undefined ? group.items[row.taskIdx] : undefined;

        let content: ReactNode = defaultContent;
        if (isGroup && renderGroupRow && group) {
          content = renderGroupRow({
            group,
            row,
            isCollapsed,
            isHovered,
            editable,
            theme,
            locale,
            toggleCollapse: () => onToggleGroup(row.groupId),
            defaultContent,
          });
        } else if (!isGroup && renderTaskRow && group && task && row.taskIdx !== undefined) {
          const startDate = addScheduleDays(baseStartDate, row.startDay, calendarOptions);
          const endDate = addScheduleDays(baseStartDate, row.startDay + row.durationDays, calendarOptions);
          content = renderTaskRow({
            task,
            group,
            row,
            taskIdx: row.taskIdx,
            startDate,
            endDate,
            isHovered,
            isCompleted,
            editable,
            theme,
            locale,
            openInfo: (rect) => onInspectTask(row.groupId, row.taskIdx!, row.startDay, rect),
            openEdit: (rect) => onEditTask(row.groupId, row.taskIdx!, row.startDay, rect),
            defaultContent,
          });
        }

        const defaultBorderLeft = isHighlight
          ? `3px solid ${theme.badgeHighlightFg}`
          : isCompleted
            ? '3px solid #10b981'
            : undefined;

        return (
          <div
            key={row.rowId}
            draggable={editable}
            onMouseEnter={() => onHoverRow(row)}
            onMouseLeave={() => onHoverRow(null)}
            onDragStart={(e) => {
              if (!editable) return;
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', row.rowId);
              if (isGroup) setDragSource({ kind: 'group', groupId: row.groupId });
              else if (row.taskIdx !== undefined) setDragSource({ kind: 'task', groupId: row.groupId, taskIdx: row.taskIdx });
            }}
            onDragOver={(e) => {
              if (!editable || !dragSource) return;
              if (dragSource.kind === 'group' && !isGroup) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (dropTargetRowId !== row.rowId) setDropTargetRowId(row.rowId);
            }}
            onDragLeave={() => {
              if (dropTargetRowId === row.rowId) setDropTargetRowId(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDropTargetRowId(null);
              if (!editable || !dragSource) return;
              const next = reorderGanttTree(groups, dragSource, row);
              setDragSource(null);
              if (next) onReorderGroups(next);
            }}
            onDragEnd={() => {
              setDragSource(null);
              setDropTargetRowId(null);
            }}
            onClick={(e) => {
              if (isGroup) onToggleGroup(row.groupId);
              else if (row.taskIdx !== undefined) {
                onInspectTask(row.groupId, row.taskIdx, row.startDay, e.currentTarget.getBoundingClientRect());
              }
            }}
            onDoubleClick={(e) => {
              if (!isGroup && editable && row.taskIdx !== undefined) {
                onEditTask(row.groupId, row.taskIdx, row.startDay, e.currentTarget.getBoundingClientRect());
              }
            }}
            title={row.assignee ? `${row.title} — ${row.assignee}` : row.title}
            style={{
              height: `${rowHeight}px`,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: isGroup ? '0 10px' : isHighlight ? '0 10px 0 12px' : '0 10px 0 14px',
              borderTop: isDropTarget ? `2px solid ${theme.accent}` : undefined,
              borderBottom: `1px solid ${theme.border}`,
              borderLeft: rowStyle?.borderLeft ?? defaultBorderLeft,
              background: rowStyle?.rowBackground ?? defaultRowBg,
              cursor: 'pointer',
              fontSize: isGroup ? '12.5px' : '12px',
              color: theme.text,
              userSelect: 'none',
            }}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
