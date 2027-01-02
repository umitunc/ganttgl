import type { GanttRow } from '../types/gantt';
import type { GanttGroupRowParts, GanttTaskRowParts } from '../types/templates';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { ChevronIcon, FolderIcon, GripIcon } from './GanttIcons';
import { GanttTreeAvatar } from './GanttTreeAvatar';

export interface TreeRowPartsInput {
  row: GanttRow;
  isGroup: boolean;
  isCompleted: boolean;
  isHighlight: boolean;
  isCollapsed: boolean;
  isRoomy: boolean;
  avatarDiameter: number;
  editable: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
}

/** Builds granular reusable primitives for both default rows and low-level custom TSX templates. */
export function buildTreeRowParts({
  row,
  isGroup,
  isCompleted,
  isHighlight,
  isCollapsed,
  isRoomy,
  avatarDiameter,
  editable,
  theme,
  locale,
}: TreeRowPartsInput): { groupParts: GanttGroupRowParts; taskParts: GanttTaskRowParts } {
  const hasAssignee = !isGroup && Boolean(row.assignee || row.assigneeAvatarUrl);
  const pctLabel = locale.code === 'tr' ? `%${row.progress}` : `${row.progress}%`;

  const grip = editable ? <GripIcon color={theme.textMuted} /> : null;
  const chevron = <ChevronIcon isCollapsed={isCollapsed} color={theme.textSecondary} />;
  const folder = <FolderIcon color={row.hexColor} />;

  const avatar = hasAssignee || row.size ? (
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
  );

  const badge = !isGroup && row.badge && row.badge !== row.size ? (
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
  ) : null;

  const title = (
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
  );

  const subtitleText = isGroup ? row.subtitle : row.assignee;
  const subtitle = isRoomy && Boolean(subtitleText) ? (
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
      {subtitleText}
    </span>
  ) : null;

  const duration = (
    <span style={{ fontSize: '10.5px', fontWeight: 600, color: theme.textMuted, lineHeight: 1.2 }}>
      {row.durationDays}{locale.dayUnit}
    </span>
  );

  const progress = isRoomy ? (
    <span
      style={{
        fontSize: '10px',
        fontWeight: 700,
        lineHeight: 1.2,
        color: isCompleted ? '#10b981' : isHighlight ? theme.danger : theme.textSecondary,
      }}
    >
      {isCompleted ? `✓ ${pctLabel}` : pctLabel}
    </span>
  ) : null;

  return {
    groupParts: { grip, chevron, folder, title, subtitle, duration, progress },
    taskParts: { grip, avatar, badge, title, subtitle, duration, progress },
  };
}

/** Default inner content rendered inside each left tree row (also passed to custom row slots). */
export function GanttTreeDefaultRowContent(props: TreeRowPartsInput) {
  const { groupParts, taskParts } = buildTreeRowParts(props);
  const { isGroup } = props;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
        {isGroup ? (
          <>
            {groupParts.grip}
            {groupParts.chevron}
            {groupParts.folder}
          </>
        ) : (
          <>
            {taskParts.grip}
            {taskParts.avatar}
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            {isGroup ? groupParts.title : taskParts.title}
            {!isGroup && taskParts.badge}
          </div>
          {isGroup ? groupParts.subtitle : taskParts.subtitle}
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
        {isGroup ? groupParts.duration : taskParts.duration}
        {isGroup ? groupParts.progress : taskParts.progress}
      </div>
    </>
  );
}
