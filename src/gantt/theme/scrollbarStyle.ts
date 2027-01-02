import type { CSSProperties } from 'react';
import type { GanttThemeTokens } from '../types/theme';

const STYLE_ELEMENT_ID = 'ganttgl-scrollbar-styles';

const SCROLLBAR_CSS = `
.ganttgl-scroller {
  scrollbar-width: thin;
  scrollbar-color: var(--gantt-sb-thumb, rgba(148, 163, 184, 0.34)) var(--gantt-sb-track, transparent);
}
.ganttgl-scroller::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
.ganttgl-scroller::-webkit-scrollbar-track {
  background: var(--gantt-sb-track, transparent);
}
.ganttgl-scroller::-webkit-scrollbar-thumb {
  background-color: var(--gantt-sb-thumb, rgba(148, 163, 184, 0.34));
  border-radius: 999px;
  border: 2px solid var(--gantt-sb-track, transparent);
  background-clip: content-box;
}
.ganttgl-scroller::-webkit-scrollbar-thumb:hover {
  background-color: var(--gantt-sb-thumb-hover, rgba(56, 189, 248, 0.58));
}
.ganttgl-scroller::-webkit-scrollbar-corner {
  background: var(--gantt-sb-track, transparent);
}
.ganttgl-toolbar-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.ganttgl-toolbar-scroll::-webkit-scrollbar {
  display: none;
}
`;

/** Idempotently injects scoped, theme-variable-driven scrollbar styles into document.head. */
export function ensureGanttScrollbarStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ELEMENT_ID;
  styleEl.textContent = SCROLLBAR_CSS;
  document.head.appendChild(styleEl);
}

/** Returns inline colorScheme and CSS variables syncing scrollbars with the active theme. */
export function getGanttScrollbarStyle(theme: GanttThemeTokens): CSSProperties {
  return {
    colorScheme: theme.isDark ? 'dark' : 'light',
    ['--gantt-sb-track' as string]: theme.scrollbarTrack,
    ['--gantt-sb-thumb' as string]: theme.scrollbarThumb,
    ['--gantt-sb-thumb-hover' as string]: theme.scrollbarThumbHover,
  };
}
