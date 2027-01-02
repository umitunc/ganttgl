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
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
  scrollbar-color: transparent transparent !important;
}
.ganttgl-toolbar-scroll::-webkit-scrollbar,
.ganttgl-toolbar-scroll::-webkit-scrollbar-track,
.ganttgl-toolbar-scroll::-webkit-scrollbar-thumb,
.ganttgl-toolbar-scroll::-webkit-scrollbar-button {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  background: transparent !important;
}
.ganttgl-toolbar-nav-btn {
  transition: opacity 140ms ease, transform 140ms ease, border-color 140ms ease, color 140ms ease;
}
.ganttgl-toolbar-nav-btn:hover {
  transform: scale(1.06);
  opacity: 1;
}
.ganttgl-toolbar-nav-btn:active {
  transform: scale(0.95);
}
.ganttgl-toolbar-nav-btn:focus-visible {
  outline: 2px solid var(--gantt-accent, #38bdf8);
  outline-offset: 2px;
}
@keyframes ganttgl-hover-pill-in {
  from {
    opacity: 0;
    transform: translate(-50%, 4px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}
.ganttgl-hover-pill {
  animation: ganttgl-hover-pill-in 140ms ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .ganttgl-toolbar-nav-btn {
    transition: none;
  }
  .ganttgl-hover-pill {
    animation: none;
  }
}
`;

/** Idempotently injects scoped, theme-variable-driven scrollbar styles into document.head. */
export function ensureGanttScrollbarStyles(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(STYLE_ELEMENT_ID);
  if (existing) {
    if (existing.textContent !== SCROLLBAR_CSS) {
      existing.textContent = SCROLLBAR_CSS;
    }
    return;
  }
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
