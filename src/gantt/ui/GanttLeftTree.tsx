import { useState } from 'react';
import type { GanttGroup, GanttRow, GanttTreeDragSource } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { reorderGanttTree } from '../core/ScheduleEngine';
import { ChevronIcon, FolderIcon, GripIcon } from './GanttIcons';
import { GanttTreeAvatar } from './GanttTreeAvatar';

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

/** Sticky collapsible hierarchy tree supporting drag-and-drop, avatars, task sizes, and completion checks. */
export function GanttLeftTree({
  rows, groups, width, rowHeight, collapsed, hoveredRow, editable, headerTitle, theme, locale,
  onToggleGroup, onHoverRow, onInspectTask, onEditTask, onReorderGroups,
}: GanttLeftTreeProps) {
  const [dragSource, setDragSource] = useState<GanttTreeDragSource | null>(null);
  const [dropTargetRowId, setDropTargetRowId] = useState<string | null>(null);
  const isRoomy = rowHeight >= 48;
  const avatarDiameter = isRoomy ? 32 : 24;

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
        const isCompleted = !isGroup && row.progress >= 100;
        const isHighlight = !isGroup && Boolean(row.highlight);
        const isHovered = hoveredRow?.rowId === row.rowId;
        const isDropTarget = dropTargetRowId === row.rowId;
        const hasAssignee = !isGroup && Boolean(row.assignee || row.assigneeAvatarUrl);
        const pctLabel = locale.code === 'tr' ? `%${row.progress}` : `${row.progress}%`;

        const completedBg = theme.isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.06)';
        const completedHoverBg = theme.isDark ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.11)';

        const rowBg = isGroup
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
              borderLeft: isHighlight
                ? `3px solid ${theme.badgeHighlightFg}`
                : isCompleted
                  ? '3px solid #10b981'
                  : undefined,
              background: rowBg,
              cursor: 'pointer',
              fontSize: isGroup ? '12.5px' : '12px',
              color: theme.text,
              userSelect: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
              {editable && <GripIcon color={theme.textMuted} />}
              {isGroup ? (
                <>
                  <ChevronIcon isCollapsed={collapsed.has(row.groupId)} color={theme.textSecondary} />
                  <FolderIcon color={row.hexColor} />
                </>
              ) : hasAssignee || row.size ? (
                <GanttTreeAvatar
                  name={row.assignee}
                  avatarUrl={row.assigneeAvatarUrl}
                  size={row.size}
                  color={row.hexColor}
                  completed={isCompleted}
                  diameter={avatarDiameter}
                  theme={theme}
                />
              ) : isCompleted ? (
                <span
                  aria-label="Completed"
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    background: '#10b981',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2.2 6.4L4.8 9L9.8 3.2" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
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

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
                  <span
                    style={{
                      fontWeight: isGroup ? 700 : 600,
                      color: isGroup ? theme.text : isCompleted ? (theme.isDark ? '#6ee7b7' : '#047857') : theme.textSecondary,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.25,
                    }}
                  >
                    {row.title}
                  </span>
                  {!isGroup && row.badge && row.badge !== row.size && (
                    <span
                      style={{
                        fontSize: '8.5px',
                        fontWeight: 800,
                        letterSpacing: '0.03em',
                        padding: '1px 4px',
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
                </div>

                {isRoomy && (isGroup ? Boolean(row.subtitle) : Boolean(row.assignee)) && (
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 500,
                      color: theme.textMuted,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.2,
                    }}
                  >
                    {isGroup ? row.subtitle : row.assignee}
                  </span>
                )}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '2px',
                flexShrink: 0,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span style={{ fontSize: '10.5px', fontWeight: 600, color: theme.textMuted, lineHeight: 1.2 }}>
                {row.durationDays}{locale.dayUnit}
              </span>
              {isRoomy && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    lineHeight: 1.2,
                    color: isCompleted
                      ? '#10b981'
                      : isHighlight
                        ? theme.danger
                        : theme.textSecondary,
                  }}
                >
                  {isCompleted ? `✓ ${pctLabel}` : pctLabel}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
