import { useState } from 'react';
import type { GanttGroup, GanttRow, GanttTreeDragSource } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { reorderGanttTree } from '../core/ScheduleEngine';
import { ChevronIcon, FolderIcon, GripIcon } from './GanttIcons';

interface GanttLeftTreeProps {
  rows: GanttRow[];
  groups: GanttGroup[];
  width: number;
  rowHeight: number;
  collapsed: Set<string>;
  hoveredRow: GanttRow | null;
  editable: boolean;
  headerTitle: string;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onToggleGroup: (groupId: string) => void;
  onHoverRow: (row: GanttRow | null) => void;
  onInspectTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onEditTask: (groupId: string, taskIdx: number, fallbackStartDay: number, anchorRect: DOMRect) => void;
  onReorderGroups: (nextGroups: GanttGroup[]) => void;
}

/** Sticky collapsible hierarchy tree supporting drag-and-drop group and task reordering. */
export function GanttLeftTree({
  rows, groups, width, rowHeight, collapsed, hoveredRow, editable, headerTitle, theme, locale,
  onToggleGroup, onHoverRow, onInspectTask, onEditTask, onReorderGroups,
}: GanttLeftTreeProps) {
  const [dragSource, setDragSource] = useState<GanttTreeDragSource | null>(null);
  const [dropTargetRowId, setDropTargetRowId] = useState<string | null>(null);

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
        {headerTitle}
      </div>

      {rows.map((row) => {
        const isGroup = row.kind === 'group';
        const isHighlight = !isGroup && Boolean(row.highlight);
        const isHovered = hoveredRow?.rowId === row.rowId;
        const isDropTarget = dropTargetRowId === row.rowId;

        const rowBg = isGroup
          ? theme.bgGroupRow
          : isHovered
            ? isHighlight
              ? theme.bgHighlightRowHover
              : theme.bgRowHover
            : isHighlight
              ? theme.bgHighlightRow
              : theme.bg;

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
            title={row.title}
            style={{
              height: `${rowHeight}px`,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              padding: isGroup ? '0 10px' : isHighlight ? '0 10px 0 15px' : '0 10px 0 18px',
              borderTop: isDropTarget ? `2px solid ${theme.accent}` : undefined,
              borderBottom: `1px solid ${theme.border}`,
              borderLeft: isHighlight ? `3px solid ${theme.badgeHighlightFg}` : undefined,
              background: rowBg,
              cursor: isGroup || editable ? 'pointer' : 'pointer',
              fontSize: isGroup ? '12.5px' : '12px',
              color: theme.text,
              userSelect: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              {editable && <GripIcon color={theme.textMuted} />}
              {isGroup ? (
                <>
                  <ChevronIcon isCollapsed={collapsed.has(row.groupId)} color={theme.textSecondary} />
                  <FolderIcon color={row.hexColor} />
                </>
              ) : (
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: row.hexColor,
                    flexShrink: 0,
                  }}
                />
              )}
              {!isGroup && row.badge && (
                <span
                  style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    letterSpacing: '0.03em',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    background: theme.badgeHighlightBg,
                    color: theme.badgeHighlightFg,
                    border: `1px solid ${theme.badgeHighlightBorder}`,
                    flexShrink: 0,
                  }}
                >
                  {row.badge}
                </span>
              )}
              <span
                style={{
                  fontWeight: isGroup ? 700 : 500,
                  color: isGroup ? theme.text : theme.textSecondary,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {row.title}
              </span>
            </div>

            <span
              style={{
                fontSize: '11px',
                color: theme.textMuted,
                flexShrink: 0,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {row.durationDays}{locale.dayUnit}
            </span>
          </div>
        );
      })}
    </div>
  );
}
