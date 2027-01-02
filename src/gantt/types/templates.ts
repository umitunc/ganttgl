import type { ReactNode } from 'react';
import type { GanttCalendarOptions, GanttGroup, GanttRow, GanttTask, RGBA } from './gantt';
import type { GanttLocale, GanttThemeTokens } from './theme';

export interface GanttGridOptions {
  /** Render vertical day grid lines. Defaults to true. */
  showDayLines?: boolean;
  /** Render thicker vertical week grid lines. Defaults to true. */
  showWeekLines?: boolean;
  /** Render horizontal row divider lines. Defaults to true. */
  showRowDividers?: boolean;
  /** Day interval for vertical week divider lines. Defaults to 5 (e.g. 7 for calendar mode). */
  weekInterval?: number;
  /** Width in pixels for day grid lines. Defaults to 1. */
  dayLineWidth?: number;
  /** Width in pixels for week grid lines. Defaults to 1.5. */
  weekLineWidth?: number;
  /** Width in pixels for Today vertical marker line. Defaults to 2. */
  todayLineWidth?: number;
  /** Stroke width in pixels for orthogonal dependency connectors. Defaults to 1.5. */
  dependencyLineWidth?: number;
  /** Task bar height as a fraction of rowHeight (clamped 0.3..0.92). */
  barHeightRatio?: number;
  /** Group summary bracket bar height in pixels. Defaults to 12. */
  groupBarHeight?: number;
  /** Hide default WebGL task/group bars so custom bar templates fully replace visuals. */
  hideWebGLBars?: boolean;
}

export interface GanttRowVisualStyle {
  /** CSS background override for the left tree row. */
  rowBackground?: string;
  /** WebGL lane background tint override for the timeline row. */
  canvasRowBg?: RGBA;
  /** Hex color override for the row's task or group bar. */
  barColor?: string;
  /** CSS borderLeft override for the left tree row. */
  borderLeft?: string;
  /** Per-row bar height override in pixels. */
  barHeight?: number;
  /** Per-row WebGL progress overlay color override. */
  progressColor?: RGBA;
  /** Hide the default WebGL bar for this specific row. */
  hideDefaultBar?: boolean;
}

export interface GanttRowStyleContext {
  group: GanttGroup;
  task?: GanttTask;
  isHovered: boolean;
  isActive: boolean;
  isCompleted: boolean;
  theme: GanttThemeTokens;
}

export interface GanttTaskRowParts {
  grip: ReactNode;
  avatar: ReactNode;
  badge: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  duration: ReactNode;
  progress: ReactNode;
}

export interface GanttGroupRowParts {
  grip: ReactNode;
  chevron: ReactNode;
  folder: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  duration: ReactNode;
  progress: ReactNode;
}

export interface GanttTreeHeaderSlotProps {
  title: string;
  width: number;
  height: number;
  groupCount: number;
  taskCount: number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
}

export interface GanttGroupRowSlotProps {
  group: GanttGroup;
  row: GanttRow;
  rowHeight: number;
  treeWidth: number;
  isCollapsed: boolean;
  isHovered: boolean;
  isDropTarget: boolean;
  editable: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  toggleCollapse: () => void;
  defaultContent: ReactNode;
  parts: GanttGroupRowParts;
}

export interface GanttTaskRowSlotProps {
  task: GanttTask;
  group: GanttGroup;
  row: GanttRow;
  taskIdx: number;
  rowHeight: number;
  treeWidth: number;
  startDate: Date;
  endDate: Date;
  isHovered: boolean;
  isCompleted: boolean;
  isDropTarget: boolean;
  editable: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  openInfo: (rect: DOMRect) => void;
  openEdit: (rect: DOMRect) => void;
  defaultContent: ReactNode;
  parts: GanttTaskRowParts;
}

export interface GanttTaskBarSlotProps {
  task: GanttTask;
  group: GanttGroup;
  row: GanttRow;
  taskIdx: number;
  x: number;
  y: number;
  width: number;
  height: number;
  startDate: Date;
  endDate: Date;
  isHovered: boolean;
  isActive: boolean;
  isCompleted: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  defaultLabel: string;
}

export interface GanttGroupBarSlotProps {
  group: GanttGroup;
  row: GanttRow;
  x: number;
  y: number;
  width: number;
  height: number;
  startDate: Date;
  endDate: Date;
  isHovered: boolean;
  isActive: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  defaultLabel: string;
}

export interface GanttTimelineRowSlotProps {
  row: GanttRow;
  group: GanttGroup;
  task?: GanttTask;
  rowIndex: number;
  top: number;
  height: number;
  scrollX: number;
  viewportWidth: number;
  dayWidth: number;
  totalDays: number;
  baseStartDate: Date;
  calendarOptions: GanttCalendarOptions;
  dayToX: (dayOffset: number) => number;
  theme: GanttThemeTokens;
  locale: GanttLocale;
}

export interface GanttRulerTickSlotProps {
  day: number;
  date: Date;
  left: number;
  width: number;
  isToday: boolean;
  theme: GanttThemeTokens;
  locale: GanttLocale;
  defaultContent: ReactNode;
}
