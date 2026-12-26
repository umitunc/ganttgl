import { useEffect, useRef, useState } from 'react';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { CheckIcon, ChevronIcon, DayViewIcon, EyeIcon, WeekViewIcon, WideViewIcon } from './GanttIcons';

interface GanttViewDropdownProps {
  dayWidth: number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onChangeDayWidth: (nextWidth: number) => void;
}

/** Compact view preset dropdown for Gantt timeline zoom presets. */
export function GanttViewDropdown({ dayWidth, theme, locale, onChangeDayWidth }: GanttViewDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const options = [
    { dayWidth: 36, label: locale.viewDay, icon: <DayViewIcon /> },
    { dayWidth: 22, label: locale.viewWeek, icon: <WeekViewIcon /> },
    { dayWidth: 12, label: locale.viewOverview, icon: <WideViewIcon /> },
  ];

  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const active = options.find((opt) => opt.dayWidth === dayWidth);

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        style={{
          height: '30px',
          padding: '0 10px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          borderRadius: '7px',
          border: `1px solid ${theme.borderStrong}`,
          background: theme.bgElevated,
          color: theme.text,
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
      >
        {active ? active.icon : <EyeIcon />}
        <span>{active ? `${locale.viewLabel}: ${active.label}` : locale.viewLabel}</span>
        <ChevronIcon isCollapsed={!open} color={theme.textMuted} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={locale.viewLabel}
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 6px)',
            minWidth: '170px',
            background: theme.popoverBg,
            border: `1px solid ${theme.borderStrong}`,
            borderRadius: '10px',
            boxShadow: theme.shadow,
            padding: '5px',
            zIndex: 50,
            display: 'grid',
            gap: '2px',
          }}
        >
          {options.map((opt) => {
            const selected = opt.dayWidth === dayWidth;
            return (
              <button
                key={opt.dayWidth}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onChangeDayWidth(opt.dayWidth);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  background: selected ? theme.accentSoft : 'transparent',
                  color: selected ? theme.accentText : theme.text,
                  fontWeight: selected ? 600 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  {opt.icon}
                  <span>{opt.label}</span>
                </span>
                {selected && <CheckIcon />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
