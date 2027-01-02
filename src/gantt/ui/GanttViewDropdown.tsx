import { useEffect, useRef, useState } from 'react';
import type { GanttLocale, GanttThemeTokens } from '../types/theme';
import { CheckIcon, ChevronIcon, DayViewIcon, EyeIcon, WeekViewIcon, WideViewIcon } from './GanttIcons';

interface GanttViewDropdownProps {
  dayWidth: number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  onChangeDayWidth: (nextWidth: number) => void;
}

/** Compact view preset dropdown positioned fixed so scroll containers never clip it. */
export function GanttViewDropdown({ dayWidth, theme, locale, onChangeDayWidth }: GanttViewDropdownProps) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const options = [
    { dayWidth: 36, label: locale.viewDay, icon: <DayViewIcon /> },
    { dayWidth: 22, label: locale.viewWeek, icon: <WeekViewIcon /> },
    { dayWidth: 12, label: locale.viewOverview, icon: <WideViewIcon /> },
  ];

  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current && !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleViewportChange = () => setOpen(false);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open]);

  const active = options.find((opt) => opt.dayWidth === dayWidth);

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const vw = typeof window !== 'undefined' ? window.innerWidth || 1024 : 1024;
      setMenuPos({
        top: rect.bottom + 6,
        left: Math.max(8, Math.min(vw - 180, rect.right - 170)),
      });
    } else {
      setMenuPos({ top: 48, left: 8 });
    }
    setOpen(true);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block', flexShrink: 0 }}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleToggle}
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

      {open && menuPos && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={locale.viewLabel}
          style={{
            position: 'fixed',
            top: `${menuPos.top}px`,
            left: `${menuPos.left}px`,
            minWidth: '170px',
            background: theme.popoverBg,
            border: `1px solid ${theme.borderStrong}`,
            borderRadius: '10px',
            boxShadow: theme.shadow,
            padding: '5px',
            zIndex: 1000,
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
