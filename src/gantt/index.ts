export { GANTTGL_VERSION } from './version';
export { GanttGL } from './ui/GanttGL';
export { WebGLGanttRenderer } from './renderer/WebGLGanttRenderer';
export { buildGanttQuads } from './renderer/quadBuilder';
export type { GanttQuad, GanttRenderState } from './renderer/quadBuilder';

export {
  addScheduleDays,
  diffScheduleDays,
  formatShortDate,
  formatFullDate,
  formatIsoDate,
} from './core/CalendarEngine';

export {
  ensureGanttOffsets,
  layoutGroupsSequential,
  layoutGroupsParallel,
  shiftGroupTasks,
  replaceGanttTask,
  reorderGanttTree,
  buildGanttRows,
} from './core/ScheduleEngine';

export {
  hitTestGanttBar,
  getGanttDayFromOffsetX,
  makeGanttBarAnchorRect,
  applyGanttDragDelta,
} from './core/HitTestEngine';

export {
  createHistoryState,
  pushHistorySnapshot,
  undoHistorySnapshot,
  redoHistorySnapshot,
} from './core/HistoryManager';

export { exportGanttToJSON, exportGanttToCSV } from './core/ExportEngine';

export { resolveGanttTheme, GANTT_THEME_PRESETS } from './theme/ThemeEngine';
export { GROUP_PALETTE, HIGHLIGHT_PALETTE, hexToRgba } from './theme/palettes';

export { resolveGanttLocale, detectBrowserLocale, GANTT_LOCALES } from './i18n/LocaleEngine';
export { EN_LOCALE } from './i18n/en';
export { TR_LOCALE } from './i18n/tr';

export type {
  RGBA,
  GanttTask,
  GanttGroup,
  GanttRow,
  GanttDragMode,
  PopoverAnchorRect,
  GanttPopoverState,
  GanttScheduleSummary,
  GanttCalendarOptions,
  GanttTreeDragSource,
  GanttApi,
  GanttPopoverSlotProps,
  GanttProps,
} from './types/gantt';

export type {
  GanttThemeName,
  GanttThemeTokens,
  GanttLocaleCode,
  GanttLocale,
} from './types/theme';

export type {
  GanttGridOptions,
  GanttRowVisualStyle,
  GanttRowStyleContext,
  GanttTaskRowParts,
  GanttGroupRowParts,
  GanttTreeHeaderSlotProps,
  GanttGroupRowSlotProps,
  GanttTaskRowSlotProps,
  GanttTaskBarSlotProps,
  GanttGroupBarSlotProps,
  GanttTimelineRowSlotProps,
  GanttRulerTickSlotProps,
} from './types/templates';
