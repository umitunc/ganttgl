import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GanttCalendarOptions, GanttTask, PopoverAnchorRect } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';
import { CalendarIcon, ClockIcon, CloseIcon } from './GanttIcons';

interface GanttInfoPopoverProps {
  open: boolean;
  anchorRect: PopoverAnchorRect | null;
  groupName: string;
  groupColor: string;
  task: GanttTask | null;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  fallbackStartDay: number;
  editable: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onClose: () => void;
  onRequestEdit: () => void;
}

/** Lightweight floating read-only task detail popover shown on single-click. */
export function GanttInfoPopover({
  open, anchorRect, groupName, groupColor, task, baseStartDate, calendarOptions,
  fallbackStartDay, editable, theme, locale, onClose, onRequestEdit,
}: GanttInfoPopoverProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ top: 12, left: 12 });

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (!open || !anchorRect || !ref.current) return;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const margin = 12;
      setPos({
        left: Math.max(margin, Math.min(anchorRect.right + 10, window.innerWidth - r.width - margin)),
        top: Math.max(margin, Math.min(anchorRect.top - 10, window.innerHeight - r.height - margin)),
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [open, anchorRect]);

  if (!open || !task || !anchorRect) return null;

  const startDay = task.startDayOffset ?? fallbackStartDay;
  const duration = Math.max(1, task.durationDays);
  const progress = Math.max(0, Math.min(100, Math.round(task.progress ?? 0)));
  const startText = formatShortDate(addScheduleDays(baseStartDate, startDay, calendarOptions), locale.code);
  const endText = formatShortDate(addScheduleDays(baseStartDate, startDay + duration, calendarOptions), locale.code);

  return (
    <div
      ref={ref}
      className="ganttgl-scroller"
      role="dialog"
      aria-label={locale.infoDialogTitle}
      style={{
        position: 'fixed',
        top: `${pos.top}px`,
        left: `${pos.left}px`,
        width: '320px',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100vh - 24px)',
        overflowY: 'auto',
        zIndex: 90,
        background: theme.popoverBg,
        border: `1px solid ${theme.borderStrong}`,
        borderRadius: '12px',
        boxShadow: theme.shadow,
        padding: '14px',
        color: theme.text,
        fontFamily: theme.fontFamily,
        display: 'grid',
        gap: '10px',
        fontSize: '12.5px',
        colorScheme: theme.isDark ? 'dark' : 'light',
        ['--gantt-sb-track' as string]: theme.scrollbarTrack,
        ['--gantt-sb-thumb' as string]: theme.scrollbarThumb,
        ['--gantt-sb-thumb-hover' as string]: theme.scrollbarThumbHover,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 8px',
            borderRadius: '999px',
            background: theme.bgSubtle,
            border: `1px solid ${theme.border}`,
            fontSize: '11px',
            fontWeight: 600,
            color: theme.textSecondary,
          }}
        >
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: groupColor }} />
          {groupName}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={locale.closeLabel}
          style={{ border: 'none', background: 'transparent', color: theme.textMuted, cursor: 'pointer', padding: '2px', display: 'inline-flex' }}
        >
          <CloseIcon />
        </button>
      </div>

      <div>
        <div style={{ fontWeight: 700, fontSize: '14.5px', color: theme.text }}>{task.title}</div>
        {task.description && (
          <div style={{ marginTop: '4px', fontSize: '12px', color: theme.textSecondary, lineHeight: 1.5 }}>
            {task.description}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '12px', color: theme.textSecondary }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <CalendarIcon />
          {startText} → {endText} ({locale.dayLabel} {startDay + 1})
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <ClockIcon />
          {duration} {calendarOptions.workdaysOnly !== false ? locale.workdaysShort : locale.daysShort}
        </span>
      </div>

      <div style={{ display: 'grid', gap: '5px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: theme.textMuted }}>
          <span>{locale.progressLabel}</span>
          <strong style={{ color: theme.text }}>{progress}%</strong>
        </div>
        <div style={{ height: '6px', borderRadius: '999px', background: theme.bgSubtle, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: task.color || groupColor, borderRadius: '999px' }} />
        </div>
      </div>

      {(task.assignee || (task.tags && task.tags.length > 0)) && (
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          {task.assignee && (
            <span style={{ fontSize: '11px', fontWeight: 600, color: theme.accentText, background: theme.accentSoft, padding: '2px 8px', borderRadius: '999px' }}>
              {task.assignee}
            </span>
          )}
          {task.tags?.map((tag) => (
            <span key={tag} style={{ fontSize: '11px', color: theme.textSecondary, background: theme.bgSubtle, border: `1px solid ${theme.border}`, padding: '2px 7px', borderRadius: '999px' }}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      {editable && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px', borderTop: `1px solid ${theme.border}` }}>
          <span style={{ fontSize: '11px', color: theme.textMuted }}>{locale.doubleClickToEditHint}</span>
          <button
            type="button"
            onClick={onRequestEdit}
            style={{
              height: '28px',
              padding: '0 12px',
              borderRadius: '7px',
              border: 'none',
              background: theme.accent,
              color: theme.isDark ? '#082f49' : '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {locale.editLabel}
          </button>
        </div>
      )}
    </div>
  );
}
