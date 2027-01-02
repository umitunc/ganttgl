import { useState, type CSSProperties, type ReactNode } from 'react';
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
import { buildTreeRowParts, GanttTreeDefaultRowContent } from './GanttTreeDefaultRowContent';

const HEADER_HEIGHT = 38;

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
  unstyledTreeRows?: boolean;
  unstyledTreeHeader?: boolean;
  resizable?: boolean;
  minWidth?: number;
  maxWidth?: number;
  isResizing?: boolean;
  onStartResize?: (e: React.PointerEvent<HTMLElement>) => void;
  onResetResize?: () => void;
  onResizeKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
  onToggleGroup: (groupId: string) => void;
  onHoverRow: (row: GanttRow | null) => void;
  onInspectTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onEditTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onReorderGroups: (nextGroups: GanttGroup[]) => void;
}

/** Sticky collapsible hierarchy tree supporting default styled rows and blank-canvas TSX templates. */
export function GanttLeftTree({
  rows, groups, taskCount, width, rowHeight, collapsed, hoveredRow, editable, headerTitle,
  baseStartDate, calendarOptions, rowStyles, theme, locale,
  renderTreeHeader, renderGroupRow, renderTaskRow, unstyledTreeRows = false, unstyledTreeHeader = false,
  resizable = false, minWidth = 140, maxWidth = 520, isResizing = false,
  onStartResize, onResetResize, onResizeKeyDown,
  onToggleGroup, onHoverRow, onInspectTask, onEditTask, onReorderGroups,
}: GanttLeftTreeProps) {
  const [dragSource, setDragSource] = useState<GanttTreeDragSource | null>(null);
  const [dropTargetRowId, setDropTargetRowId] = useState<string | null>(null);
  const [resizeHovered, setResizeHovered] = useState(false);
  const isRoomy = rowHeight >= 48;
  const avatarDiameter = isRoomy ? 32 : 24;
  const groupMap = new Map(groups.map((g) => [g.id, g]));

  const headerStyle: CSSProperties = unstyledTreeHeader
    ? {
        height: `${HEADER_HEIGHT}px`, position: 'sticky', top: 0, zIndex: 30,
        background: theme.bgRuler, borderBottom: `1px solid ${theme.border}`,
        boxSizing: 'border-box', overflow: 'hidden',
      }
    : {
        height: `${HEADER_HEIGHT}px`, position: 'sticky', top: 0, zIndex: 30,
        display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: '11px',
        fontWeight: 700, letterSpacing: '0.04em', color: theme.textMuted,
        background: theme.bgRuler, borderBottom: `1px solid ${theme.border}`,
        textTransform: 'uppercase', boxSizing: 'border-box',
      };

  return (
    <div
      style={{
        position: 'sticky', left: 0, zIndex: 25, width: `${width}px`,
        flexShrink: 0, borderRight: `1px solid ${theme.border}`, background: theme.bg, boxSizing: 'border-box',
      }}
    >
      <div style={headerStyle} data-testid="gantt-tree-header">
        {renderTreeHeader
          ? renderTreeHeader({
              title: headerTitle, width, height: HEADER_HEIGHT,
              groupCount: groups.length, taskCount, theme, locale,
            })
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
            ? isHighlight ? theme.bgHighlightRowHover : isCompleted ? completedHoverBg : theme.bgRowHover
            : isHighlight ? theme.bgHighlightRow : isCompleted ? completedBg : theme.bg;

        const partsInput = {
          row, isGroup, isCompleted, isHighlight, isCollapsed, isRoomy,
          avatarDiameter, editable, theme, locale,
        };
        const defaultContent = <GanttTreeDefaultRowContent {...partsInput} />;
        const group = groupMap.get(row.groupId);
        const task = !isGroup && group && row.taskIdx !== undefined ? group.items[row.taskIdx] : undefined;

        let content: ReactNode = defaultContent;
        if (isGroup && renderGroupRow && group) {
          const { groupParts } = buildTreeRowParts(partsInput);
          content = renderGroupRow({
            group, row, rowHeight, treeWidth: width, isCollapsed, isHovered, isDropTarget,
            editable, theme, locale, toggleCollapse: () => onToggleGroup(row.groupId),
            defaultContent, parts: groupParts,
          });
        } else if (!isGroup && renderTaskRow && group && task && row.taskIdx !== undefined) {
          const { taskParts } = buildTreeRowParts(partsInput);
          const startDate = addScheduleDays(baseStartDate, row.startDay, calendarOptions);
          const endDate = addScheduleDays(baseStartDate, row.startDay + row.durationDays, calendarOptions);
          content = renderTaskRow({
            task, group, row, taskIdx: row.taskIdx, rowHeight, treeWidth: width,
            startDate, endDate, isHovered, isCompleted, isDropTarget, editable, theme, locale,
            openInfo: (rect) => onInspectTask(row.groupId, row.taskIdx!, row.startDay, rect),
            openEdit: (rect) => onEditTask(row.groupId, row.taskIdx!, row.startDay, rect),
            defaultContent, parts: taskParts,
          });
        }

        const defaultBorderLeft = isHighlight
          ? `3px solid ${theme.badgeHighlightFg}`
          : isCompleted ? '3px solid #10b981' : undefined;

        const wrapperStyle: CSSProperties = unstyledTreeRows
          ? {
              height: `${rowHeight}px`, width: '100%', boxSizing: 'border-box',
              borderTop: isDropTarget ? `2px solid ${theme.accent}` : undefined,
              background: rowStyle?.rowBackground, borderLeft: rowStyle?.borderLeft,
              overflow: 'hidden',
            }
          : {
              height: `${rowHeight}px`, boxSizing: 'border-box', display: 'flex',
              alignItems: 'center', justifyContent: 'space-between', gap: '8px',
              padding: isGroup ? '0 10px' : isHighlight ? '0 10px 0 12px' : '0 10px 0 14px',
              borderTop: isDropTarget ? `2px solid ${theme.accent}` : undefined,
              borderBottom: `1px solid ${theme.border}`,
              borderLeft: rowStyle?.borderLeft ?? defaultBorderLeft,
              background: rowStyle?.rowBackground ?? defaultRowBg,
              cursor: 'pointer', fontSize: isGroup ? '12.5px' : '12px',
              color: theme.text, userSelect: 'none',
            };

        return (
          <div
            key={row.rowId}
            data-testid={`gantt-tree-row-${row.rowId}`}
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
            onDragLeave={() => { if (dropTargetRowId === row.rowId) setDropTargetRowId(null); }}
            onDrop={(e) => {
              e.preventDefault();
              setDropTargetRowId(null);
              if (!editable || !dragSource) return;
              const next = reorderGanttTree(groups, dragSource, row);
              setDragSource(null);
              if (next) onReorderGroups(next);
            }}
            onDragEnd={() => { setDragSource(null); setDropTargetRowId(null); }}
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
            style={wrapperStyle}
          >
            {content}
          </div>
        );
      })}

      {resizable && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Resize task column"
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          aria-valuenow={width}
          data-testid="gantt-tree-resize-handle"
          title="Drag to resize column (double-click to reset)"
          onPointerDown={onStartResize}
          onDoubleClick={(e) => {
            e.stopPropagation();
            onResetResize?.();
          }}
          onKeyDown={onResizeKeyDown}
          onMouseEnter={() => setResizeHovered(true)}
          onMouseLeave={() => setResizeHovered(false)}
          onFocus={() => setResizeHovered(true)}
          onBlur={() => setResizeHovered(false)}
          style={{
            position: 'absolute',
            top: 0,
            right: '-4px',
            bottom: 0,
            width: '8px',
            zIndex: 35,
            cursor: 'col-resize',
            touchAction: 'none',
            outline: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '2px',
              height: '100%',
              background: isResizing || resizeHovered ? theme.accent : 'transparent',
              transition: 'background-color 140ms ease',
            }}
          />
        </div>
      )}
    </div>
  );
}
