import type { ReactNode } from 'react';
import type { GanttLocale, GanttLocaleCode, GanttThemeName, GanttThemeTokens } from './theme';
import type {
  GanttGridOptions,
  GanttGroupBarSlotProps,
  GanttGroupRowSlotProps,
  GanttRowStyleContext,
  GanttRowVisualStyle,
  GanttRulerTickSlotProps,
  GanttTaskBarSlotProps,
  GanttTaskRowSlotProps,
  GanttTimelineRowSlotProps,
  GanttTreeHeaderSlotProps,
} from './templates';

export type RGBA = [number, number, number, number];

export interface GanttTask {
  id: string;
  title: string;
  startDayOffset?: number;
  durationDays: number;
  /** Completion percentage from 0 to 100. */
  progress?: number;
  /** Custom hex color (e.g. '#2563eb'). Overrides group color. */
  color?: string;
  /** Optional short badge shown next to the title in the tree (e.g. 'EXTRA', 'MVP'). */
  badge?: string;
  /** Highlights the task row with warm accent styling. */
  highlight?: boolean;
  /** Optional owner or assignee name. */
  assignee?: string;
  /** Optional avatar image URL for the assignee. */
  assigneeAvatarUrl?: string;
  /** Optional task / T-shirt size pill (e.g. 'XS', 'S', 'M', 'L'). */
  size?: string;
  /** Optional description or technical specification. */
  description?: string;
  /** Optional tags displayed in the info popover. */
  tags?: string[];
  /** Optional predecessor task IDs for finish-to-start dependency connectors. */
  dependencies?: string[];
  /** Arbitrary consumer metadata preserved untouched during updates. */
  meta?: Record<string, unknown>;
}

export interface GanttGroup {
  id: string;
  name: string;
  subtitle?: string;
  color?: string;
  collapsed?: boolean;
  items: GanttTask[];
  meta?: Record<string, unknown>;
}

export interface GanttRow {
  rowId: string;
  kind: 'group' | 'task';
  groupId: string;
  groupIdx: number;
  taskId?: string;
  taskIdx?: number;
  title: string;
  subtitle: string;
  startDay: number;
  durationDays: number;
  progress: number;
  color: RGBA;
  hexColor: string;
  highlight?: boolean;
  badge?: string;
  assignee?: string;
  assigneeAvatarUrl?: string;
  size?: string;
  dependencies?: string[];
}

export type GanttDragMode = 'move-task' | 'resize-left' | 'resize-right' | 'move-group';

export interface PopoverAnchorRect {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface GanttPopoverState {
  mode: 'info' | 'edit';
  groupId: string;
  taskIdx: number;
  fallbackStartDay: number;
  anchorRect: PopoverAnchorRect;
}

export interface GanttScheduleSummary {
  groupCount: number;
  taskCount: number;
  scheduleSpanDays: number;
  startDate: Date;
  estimatedEndDate: Date;
  averageProgress: number;
}

export interface GanttCalendarOptions {
  workdaysOnly?: boolean;
  holidays?: string[];
}

export interface GanttTreeDragSource {
  kind: 'group' | 'task';
  groupId: string;
  taskIdx?: number;
}

export interface GanttApi {
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  setDayWidth: (width: number) => void;
  scrollToDay: (day: number) => void;
  scrollToToday: () => void;
  expandAll: () => void;
  collapseAll: () => void;
  layoutParallel: () => void;
  layoutSequential: () => void;
  undo: () => void;
  redo: () => void;
  getSummary: () => GanttScheduleSummary;
  exportJSON: () => string;
  exportCSV: () => string;
}

export interface GanttPopoverSlotProps {
  group: GanttGroup;
  task: GanttTask;
  taskIdx: number;
  startDate: Date;
  endDate: Date;
  anchorRect: PopoverAnchorRect;
  editable: boolean;
  onClose: () => void;
  onRequestEdit: () => void;
  onSave: (updated: GanttTask) => void;
}

export interface GanttProps {
  /** Controlled groups data source. */
  groups?: GanttGroup[];
  /** Initial groups data source for uncontrolled mode. */
  defaultGroups?: GanttGroup[];
  /** Called whenever groups are mutated via drag, resize, reorder, layout, edit, or undo/redo. */
  onChange?: (next: GanttGroup[]) => void;
  /** Project base start date. Defaults to today + leadDays. */
  startDate?: Date;
  /** Offset days added to today when startDate is omitted. */
  leadDays?: number;
  /** Skip Saturday/Sunday and optional holidays when computing dates. Defaults to true. */
  workdaysOnly?: boolean;
  /** Optional ISO holiday date strings ('YYYY-MM-DD') skipped in workdaysOnly mode. */
  holidays?: string[];
  /** Enable interactive dragging, resizing, reordering, layout actions, and editing. Defaults to true. */
  editable?: boolean;
  /** Built-in theme preset or partial token override. Defaults to 'apple-dark'. */
  theme?: GanttThemeName | Partial<GanttThemeTokens>;
  /** Built-in locale code ('en' | 'tr') or partial locale override. Defaults to 'en'. */
  locale?: GanttLocaleCode | Partial<GanttLocale>;
  /** Controlled horizontal width in pixels per day. */
  dayWidth?: number;
  /** Initial day width when uncontrolled. Defaults to 28. */
  defaultDayWidth?: number;
  /** Row height in pixels. Defaults to 38. */
  rowHeight?: number;
  /** Override left tree column width in pixels (controlled). */
  treeWidth?: number;
  /** Initial uncontrolled left tree column width in pixels. */
  defaultTreeWidth?: number;
  /** Allow dragging the right edge of the left tree column to resize it. Defaults to true. */
  resizableTree?: boolean;
  /** Minimum left tree width in pixels when resizable. Defaults to 140. */
  minTreeWidth?: number;
  /** Maximum left tree width in pixels when resizable. Defaults to 520. */
  maxTreeWidth?: number;
  /** Fired when the user resizes the left tree column. */
  onTreeWidthChange?: (width: number) => void;
  /** Customize grid lines, dividers, week interval, line widths, and bar geometry. */
  gridOptions?: GanttGridOptions;
  /** Optional per-row visual style hook for tree rows and WebGL timeline lanes/bars. */
  getRowStyle?: (row: GanttRow, ctx: GanttRowStyleContext) => GanttRowVisualStyle | undefined;
  /** Optional CSS height for the split viewport body (enables vertical scrolling). */
  height?: number | string;
  /** Show top toolbar. Defaults to true. */
  showToolbar?: boolean;
  /** Show bottom interaction hint bar. Defaults to true. */
  showHintBar?: boolean;
  /** Render progress overlay bars inside task bars. Defaults to true. */
  showProgress?: boolean;
  /** Render finish-to-start dependency connectors between tasks. Defaults to true. */
  showDependencies?: boolean;
  /** Render vertical marker line at today's day index when in range. Defaults to true. */
  showTodayMarker?: boolean;
  /** Override left tree header label. */
  groupColumnTitle?: string;
  /** Additional CSS class on root wrapper. */
  className?: string;
  /** Fired when a task is single-clicked. */
  onTaskClick?: (task: GanttTask, group: GanttGroup) => void;
  /** Fired when a task is double-clicked. */
  onTaskDoubleClick?: (task: GanttTask, group: GanttGroup) => void;
  /** Fired after a task bar is dragged horizontally. */
  onTaskMove?: (task: GanttTask, group: GanttGroup, startDayOffset: number) => void;
  /** Fired after a task bar is resized from either edge. */
  onTaskResize?: (task: GanttTask, group: GanttGroup, startDayOffset: number, durationDays: number) => void;
  /** Fired after an entire group bar is shifted horizontally. */
  onGroupShift?: (group: GanttGroup, deltaDays: number) => void;
  /** Fired after tree drag-and-drop reorder. */
  onReorder?: (nextGroups: GanttGroup[]) => void;
  /** Fired after parallel or sequential auto-layout. */
  onLayoutChange?: (mode: 'parallel' | 'sequential', nextGroups: GanttGroup[]) => void;
  /** Fired when zoom dayWidth changes. */
  onZoomChange?: (dayWidth: number) => void;
  /** Fired when a day guide is pinned or unpinned. */
  onDayPin?: (day: number | null) => void;
  /** Fired when undo executes. */
  onUndo?: (groups: GanttGroup[]) => void;
  /** Fired when redo executes. */
  onRedo?: (groups: GanttGroup[]) => void;
  /** Fired once when the renderer backend is initialized. */
  onRendererReady?: (info: { isWebGL: boolean }) => void;
  /** Custom read-only info popover renderer. */
  renderInfoPopover?: (props: GanttPopoverSlotProps) => ReactNode;
  /** Custom task editor popover renderer. */
  renderEditPopover?: (props: GanttPopoverSlotProps) => ReactNode;
  /** Extra controls injected into the right side of the toolbar. */
  renderToolbarExtra?: () => ReactNode;
  /** Custom sticky left tree header renderer. */
  renderTreeHeader?: (props: GanttTreeHeaderSlotProps) => ReactNode;
  /** Custom left tree group row renderer (receives defaultContent and granular parts). */
  renderGroupRow?: (props: GanttGroupRowSlotProps) => ReactNode;
  /** Custom left tree task row renderer (receives defaultContent and granular parts). */
  renderTaskRow?: (props: GanttTaskRowSlotProps) => ReactNode;
  /** Strip default padding, flex, border, and background from left tree row shells for raw TSX templates. */
  unstyledTreeRows?: boolean;
  /** Strip default padding, uppercase, and typography from left tree header shell for raw TSX templates. */
  unstyledTreeHeader?: boolean;
  /** Custom timeline task bar overlay renderer. */
  renderTaskBar?: (props: GanttTaskBarSlotProps) => ReactNode;
  /** Custom timeline group summary bar overlay renderer. */
  renderGroupBar?: (props: GanttGroupBarSlotProps) => ReactNode;
  /** Custom full-width timeline lane overlay renderer (e.g. milestones, baselines, SLAs). */
  renderTimelineRow?: (props: GanttTimelineRowSlotProps) => ReactNode;
  /** Custom date ruler tick renderer. */
  renderRulerTick?: (props: GanttRulerTickSlotProps) => ReactNode;
}
