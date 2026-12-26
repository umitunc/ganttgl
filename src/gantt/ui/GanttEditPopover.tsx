import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GanttCalendarOptions, GanttTask, PopoverAnchorRect } from '../types/gantt';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { addScheduleDays, formatShortDate } from '../core/CalendarEngine';
import { CloseIcon } from './GanttIcons';

interface GanttEditPopoverProps {
  open: boolean;
  anchorRect: PopoverAnchorRect | null;
  groupName: string;
  task: GanttTask | null;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  fallbackStartDay: number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onClose: () => void;
  onSave: (updated: GanttTask) => void;
}

/** Floating inline task editor popover opened on double-click or from info popover. */
export function GanttEditPopover({
  open, anchorRect, groupName, task, baseStartDate, calendarOptions,
  fallbackStartDay, theme, locale, onClose, onSave,
}: GanttEditPopoverProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [title, setTitle] = useState('');
  const [startDayOffset, setStartDayOffset] = useState(0);
  const [durationDays, setDurationDays] = useState(1);
  const [progress, setProgress] = useState(0);
  const [assignee, setAssignee] = useState('');
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [pos, setPos] = useState({ top: 12, left: 12 });

  useEffect(() => {
    if (!task || !open) return;
    setTitle(task.title);
    setStartDayOffset(task.startDayOffset ?? fallbackStartDay);
    setDurationDays(Math.max(1, task.durationDays));
    setProgress(Math.max(0, Math.min(100, Math.round(task.progress ?? 0))));
    setAssignee(task.assignee ?? '');
    setBadge(task.badge ?? '');
    setDescription(task.description ?? '');
  }, [task, open, fallbackStartDay]);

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
        top: Math.max(margin, Math.min(anchorRect.top - 14, window.innerHeight - r.height - margin)),
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [open, anchorRect]);

  if (!open || !task || !anchorRect) return null;

  const safeStart = Math.max(0, Math.round(Number.isFinite(startDayOffset) ? startDayOffset : 0));
  const safeDur = Math.max(1, Math.round(Number.isFinite(durationDays) ? durationDays : 1));
  const startText = formatShortDate(addScheduleDays(baseStartDate, safeStart, calendarOptions), locale.code);
  const endText = formatShortDate(addScheduleDays(baseStartDate, safeStart + safeDur, calendarOptions), locale.code);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    height: '34px',
    padding: '0 10px',
    borderRadius: '7px',
    border: `1px solid ${theme.borderStrong}`,
    background: theme.inputBg,
    color: theme.text,
    fontSize: '12.5px',
    fontFamily: theme.fontFamily,
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '11.5px',
    fontWeight: 600,
    color: theme.textSecondary,
    marginBottom: '4px',
    display: 'block',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave({
      ...task,
      title: trimmed,
      startDayOffset: safeStart,
      durationDays: safeDur,
      progress: Math.max(0, Math.min(100, Math.round(progress))),
      assignee: assignee.trim() || undefined,
      badge: badge.trim() || undefined,
      description: description.trim() || undefined,
    });
  };

  return (
    <form
      ref={ref as unknown as React.RefObject<HTMLFormElement>}
      className="ganttgl-scroller"
      role="dialog"
      aria-label={locale.editDialogTitle}
      onSubmit={handleSubmit}
      style={{
        position: 'fixed',
        top: `${pos.top}px`,
        left: `${pos.left}px`,
        width: '360px',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100vh - 24px)',
        overflowY: 'auto',
        zIndex: 95,
        background: theme.popoverBg,
        border: `1px solid ${theme.borderStrong}`,
        borderRadius: '12px',
        boxShadow: theme.shadow,
        padding: '15px',
        color: theme.text,
        fontFamily: theme.fontFamily,
        display: 'grid',
        gap: '10px',
        colorScheme: theme.isDark ? 'dark' : 'light',
        ['--gantt-sb-track' as string]: theme.scrollbarTrack,
        ['--gantt-sb-thumb' as string]: theme.scrollbarThumb,
        ['--gantt-sb-thumb-hover' as string]: theme.scrollbarThumbHover,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '13.5px', fontWeight: 700 }}>{locale.editDialogTitle}</div>
          <div style={{ fontSize: '11px', color: theme.textMuted }}>
            {groupName} · {startText} → {endText}
          </div>
        </div>
        <button
          type="button"
          aria-label={locale.closeLabel}
          onClick={onClose}
          style={{ border: 'none', background: 'transparent', color: theme.textMuted, cursor: 'pointer', padding: '2px', display: 'inline-flex' }}
        >
          <CloseIcon />
        </button>
      </div>

      <div>
        <label style={labelStyle}>{locale.taskTitleLabel}</label>
        <input style={inputStyle} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div>
          <label style={labelStyle}>{locale.startDayLabel} ({locale.dayLabel} {safeStart + 1})</label>
          <input
            type="number"
            min={0}
            style={inputStyle}
            value={startDayOffset}
            onChange={(e) => setStartDayOffset(Math.max(0, Number(e.target.value) || 0))}
          />
        </div>
        <div>
          <label style={labelStyle}>{locale.durationLabel} ({calendarOptions.workdaysOnly !== false ? locale.workdaysShort : locale.daysShort})</label>
          <input
            type="number"
            min={1}
            style={inputStyle}
            value={durationDays}
            onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value) || 1))}
          />
        </div>
      </div>

      <div>
        <label style={labelStyle}>{locale.progressLabel}: {progress}%</label>
        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          onChange={(e) => setProgress(Number(e.target.value))}
          style={{ width: '100%', accentColor: theme.accent }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div>
          <label style={labelStyle}>{locale.assigneeLabel}</label>
          <input style={inputStyle} value={assignee} onChange={(e) => setAssignee(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>{locale.badgeLabel}</label>
          <input style={inputStyle} value={badge} onChange={(e) => setBadge(e.target.value)} />
        </div>
      </div>

      <div>
        <label style={labelStyle}>{locale.descriptionLabel}</label>
        <input style={inputStyle} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '4px' }}>
        <button
          type="button"
          onClick={onClose}
          style={{
            height: '32px',
            padding: '0 12px',
            borderRadius: '7px',
            border: `1px solid ${theme.borderStrong}`,
            background: 'transparent',
            color: theme.textSecondary,
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {locale.cancelLabel}
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          style={{
            height: '32px',
            padding: '0 14px',
            borderRadius: '7px',
            border: 'none',
            background: theme.accent,
            color: theme.isDark ? '#082f49' : '#ffffff',
            fontSize: '12.5px',
            fontWeight: 700,
            cursor: title.trim() ? 'pointer' : 'not-allowed',
            opacity: title.trim() ? 1 : 0.5,
          }}
        >
          {locale.saveLabel}
        </button>
      </div>
    </form>
  );
}
