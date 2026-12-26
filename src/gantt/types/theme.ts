import type { RGBA } from './gantt';

export type GanttThemeName = 'dark' | 'light' | 'apple-dark' | 'apple-light';

export type GanttLocaleCode = 'en' | 'tr';

export interface GanttThemeTokens {
  name: GanttThemeName;
  isDark: boolean;
  // DOM tokens
  bg: string;
  bgElevated: string;
  bgSubtle: string;
  bgGroupRow: string;
  bgHighlightRow: string;
  bgHighlightRowHover: string;
  bgRowHover: string;
  bgToolbar: string;
  bgRuler: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  badgeHighlightBg: string;
  badgeHighlightFg: string;
  badgeHighlightBorder: string;
  danger: string;
  shadow: string;
  popoverBg: string;
  inputBg: string;
  scrollbarTrack: string;
  scrollbarThumb: string;
  scrollbarThumbHover: string;
  fontFamily: string;
  // Canvas / WebGL normalized RGBA tokens
  canvasClear: RGBA;
  canvasGroupRow: RGBA;
  canvasZebraRow: RGBA;
  canvasHighlightRow: RGBA;
  canvasHoverRow: RGBA;
  canvasDivider: RGBA;
  canvasGridDay: RGBA;
  canvasGridWeek: RGBA;
  canvasGroupBar: RGBA;
  canvasGroupBarHot: RGBA;
  canvasTodayLine: RGBA;
  canvasDependency: RGBA;
  canvasProgressFill: RGBA;
  canvasResizeHandle: RGBA;
}

export interface GanttLocale {
  code: GanttLocaleCode;
  groupColumnTitle: string;
  totalDurationLabel: string;
  workdaysShort: string;
  daysShort: string;
  dayUnit: string;
  dayLabel: string;
  undoLabel: string;
  redoLabel: string;
  parallelLayoutLabel: string;
  sequentialLayoutLabel: string;
  zoomOutLabel: string;
  zoomInLabel: string;
  resetZoomLabel: string;
  viewLabel: string;
  viewDay: string;
  viewWeek: string;
  viewOverview: string;
  confirmParallelTitle: string;
  confirmParallelBody: string;
  confirmParallelAction: string;
  confirmSequentialTitle: string;
  confirmSequentialBody: string;
  confirmSequentialAction: string;
  cancelLabel: string;
  saveLabel: string;
  editLabel: string;
  closeLabel: string;
  infoDialogTitle: string;
  editDialogTitle: string;
  taskTitleLabel: string;
  startDayLabel: string;
  durationLabel: string;
  progressLabel: string;
  assigneeLabel: string;
  badgeLabel: string;
  descriptionLabel: string;
  doubleClickToEditHint: string;
  hintEditable: string;
  hintReadonly: string;
  tasksSuffix: string;
  todayLabel: string;
}
