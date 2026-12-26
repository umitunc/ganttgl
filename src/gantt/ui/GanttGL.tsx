import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { GanttApi, GanttGroup, GanttPopoverState, GanttProps, GanttRow } from '../types/gantt';
import { addScheduleDays, diffScheduleDays } from '../core/CalendarEngine';
import { exportGanttToCSV, exportGanttToJSON } from '../core/ExportEngine';
import { createHistoryState, pushHistorySnapshot, redoHistorySnapshot, undoHistorySnapshot } from '../core/HistoryManager';
import { buildGanttRows, layoutGroupsParallel, layoutGroupsSequential, replaceGanttTask } from '../core/ScheduleEngine';
import { useGanttCanvasController } from '../hooks/useGanttCanvasController';
import { clampDayWidth, DEFAULT_DAY_WIDTH, useGanttKeyboardZoom, ZOOM_STEP } from '../hooks/useGanttKeyboardZoom';
import { resolveGanttLocale } from '../i18n/LocaleEngine';
import { resolveGanttTheme } from '../theme/ThemeEngine';
import { GanttEditPopover } from './GanttEditPopover';
import { GanttInfoPopover } from './GanttInfoPopover';
import { GanttLeftTree } from './GanttLeftTree';
import { GanttTimelineViewport } from './GanttTimelineViewport';
import { GanttToolbar } from './GanttToolbar';

/**
 * High-performance WebGL & Canvas Gantt Chart component for React.
 * Supports controlled & uncontrolled modes, batched GPU rendering,
 * drag/resize, tree reordering, workday calendars, dual-bridge themes, and i18n.
 */
export const GanttGL = forwardRef<GanttApi, GanttProps>(function GanttGL(props, ref) {
  const {
    groups: controlledGroups, defaultGroups = [], onChange,
    startDate, leadDays = 0, workdaysOnly = true, holidays,
    editable = true, theme: themeInput = 'apple-dark', locale: localeInput = 'en',
    dayWidth: controlledDayWidth, defaultDayWidth = DEFAULT_DAY_WIDTH,
    rowHeight = 38, height, showToolbar = true, showHintBar = true,
    showProgress = true, showDependencies = true, showTodayMarker = true,
    groupColumnTitle, className,
    onTaskClick, onTaskDoubleClick, onTaskMove, onTaskResize, onGroupShift,
    onReorder, onLayoutChange, onZoomChange, onDayPin, onUndo, onRedo, onRendererReady,
    renderInfoPopover, renderEditPopover, renderToolbarExtra,
  } = props;

  const isControlledGroups = controlledGroups !== undefined;
  const [internalGroups, setInternalGroups] = useState<GanttGroup[]>(defaultGroups);
  const groups = isControlledGroups ? controlledGroups : internalGroups;

  const [internalDayWidth, setInternalDayWidth] = useState<number>(defaultDayWidth);
  const dayWidth = controlledDayWidth ?? internalDayWidth;

  const [scrollX, setScrollX] = useState(0);
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(groups.filter((g) => g.collapsed).map((g) => g.id))
  );
  const [hoveredRow, setHoveredRow] = useState<GanttRow | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [pinnedDay, setPinnedDay] = useState<number | null>(null);
  const [popoverState, setPopoverState] = useState<GanttPopoverState | null>(null);
  const [history, setHistory] = useState(() => createHistoryState<GanttGroup[]>());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);

  const theme = useMemo(() => resolveGanttTheme(themeInput), [themeInput]);
  const locale = useMemo(() => resolveGanttLocale(localeInput), [localeInput]);
  const calendarOptions = useMemo(() => ({ workdaysOnly, holidays }), [workdaysOnly, holidays]);

  const baseStartDate = useMemo(
    () => startDate ?? addScheduleDays(new Date(), leadDays, calendarOptions),
    [startDate, leadDays, calendarOptions]
  );

  const todayDayIndex = useMemo(
    () => (showTodayMarker ? diffScheduleDays(baseStartDate, new Date(), calendarOptions) : null),
    [showTodayMarker, baseStartDate, calendarOptions]
  );

  const { rows, totalDays, scheduleSpanDays, averageProgress, taskCount } = useMemo(
    () => buildGanttRows(groups, collapsed, theme, locale.dayUnit),
    [groups, collapsed, theme, locale.dayUnit]
  );

  const estimatedEndDate = useMemo(
    () => addScheduleDays(baseStartDate, scheduleSpanDays, calendarOptions),
    [baseStartDate, scheduleSpanDays, calendarOptions]
  );

  const emitGroups = useCallback(
    (next: GanttGroup[]) => {
      if (!isControlledGroups) setInternalGroups(next);
      onChange?.(next);
    },
    [isControlledGroups, onChange]
  );

  const updateDayWidth = useCallback(
    (nextWidth: number) => {
      const clamped = clampDayWidth(nextWidth);
      if (controlledDayWidth === undefined) setInternalDayWidth(clamped);
      onZoomChange?.(clamped);
    },
    [controlledDayWidth, onZoomChange]
  );

  const pushHistory = useCallback((snapshot: GanttGroup[]) => {
    setHistory((prev) => pushHistorySnapshot(prev, snapshot));
  }, []);

  const handleUndo = useCallback(() => {
    if (!editable) return;
    const res = undoHistorySnapshot(history, groups);
    if (!res) return;
    setHistory(res.state);
    emitGroups(res.value);
    onUndo?.(res.value);
  }, [editable, history, groups, emitGroups, onUndo]);

  const handleRedo = useCallback(() => {
    if (!editable) return;
    const res = redoHistorySnapshot(history, groups);
    if (!res) return;
    setHistory(res.state);
    emitGroups(res.value);
    onRedo?.(res.value);
  }, [editable, history, groups, emitGroups, onRedo]);

  const handleLayout = useCallback(
    (mode: 'parallel' | 'sequential') => {
      pushHistory(groups);
      const next = mode === 'parallel' ? layoutGroupsParallel(groups) : layoutGroupsSequential(groups);
      emitGroups(next);
      onLayoutChange?.(mode, next);
    },
    [groups, pushHistory, emitGroups, onLayoutChange]
  );

  const togglePinnedDay = useCallback(
    (day: number) => {
      setPinnedDay((prev) => {
        const next = prev === day ? null : day;
        onDayPin?.(next);
        return next;
      });
    },
    [onDayPin]
  );

  const toggleGroup = useCallback((groupId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  useGanttKeyboardZoom({ containerRef: rootRef, dayWidth, editable, onChangeDayWidth: updateDayWidth, onUndo: handleUndo, onRedo: handleRedo });

  useImperativeHandle(ref, () => ({
    zoomIn: () => updateDayWidth(dayWidth + ZOOM_STEP),
    zoomOut: () => updateDayWidth(dayWidth - ZOOM_STEP),
    resetZoom: () => updateDayWidth(DEFAULT_DAY_WIDTH),
    setDayWidth: (w: number) => updateDayWidth(w),
    scrollToDay: (day: number) => {
      if (scrollWrapRef.current) scrollWrapRef.current.scrollLeft = Math.max(0, day * dayWidth - 40);
    },
    scrollToToday: () => {
      if (scrollWrapRef.current && todayDayIndex !== null) {
        scrollWrapRef.current.scrollLeft = Math.max(0, todayDayIndex * dayWidth - 60);
      }
    },
    expandAll: () => setCollapsed(new Set()),
    collapseAll: () => setCollapsed(new Set(groups.map((g) => g.id))),
    layoutParallel: () => handleLayout('parallel'),
    layoutSequential: () => handleLayout('sequential'),
    undo: handleUndo,
    redo: handleRedo,
    getSummary: () => ({ groupCount: groups.length, taskCount, scheduleSpanDays, startDate: baseStartDate, estimatedEndDate, averageProgress }),
    exportJSON: () => exportGanttToJSON(groups, baseStartDate, calendarOptions),
    exportCSV: () => exportGanttToCSV(groups, baseStartDate, calendarOptions),
  }), [dayWidth, groups, taskCount, scheduleSpanDays, baseStartDate, estimatedEndDate, averageProgress, calendarOptions, todayDayIndex, updateDayWidth, handleLayout, handleUndo, handleRedo]);

  const canvasCtrl = useGanttCanvasController({
    groups, rows, totalDays, dayWidth, rowHeight, scrollX, editable, hoveredRow,
    theme, showProgress, showDependencies, todayDayIndex,
    onChangeGroups: emitGroups, onHoverRow: setHoveredRow, onTogglePinnedDay: togglePinnedDay,
    onOpenPopover: setPopoverState, onPushHistory: pushHistory,
    onTaskClick, onTaskDoubleClick, onTaskMove, onTaskResize, onGroupShift, onRendererReady,
  });

  const targetGroup = popoverState ? groups.find((g) => g.id === popoverState.groupId) : undefined;
  const targetTask = popoverState && targetGroup ? targetGroup.items[popoverState.taskIdx] ?? null : null;
  const targetStart = targetTask ? targetTask.startDayOffset ?? popoverState?.fallbackStartDay ?? 0 : 0;

  return (
    <div ref={rootRef} className={className} style={{ display: 'grid', gap: '10px', fontFamily: theme.fontFamily, color: theme.text }}>
      {showToolbar && (
        <GanttToolbar
          scheduleSpanDays={scheduleSpanDays} baseStartDate={baseStartDate} estimatedEndDate={estimatedEndDate}
          calendarOptions={calendarOptions} hoveredRow={hoveredRow} editable={editable}
          canUndo={history.past.length > 0} canRedo={history.future.length > 0} dayWidth={dayWidth}
          theme={theme} locale={locale} renderToolbarExtra={renderToolbarExtra}
          onChangeDayWidth={updateDayWidth} onUndo={handleUndo} onRedo={handleRedo}
          onLayoutParallel={() => handleLayout('parallel')} onLayoutSequential={() => handleLayout('sequential')}
        />
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'clamp(148px, 30%, 260px) minmax(0, 1fr)',
          border: `1px solid ${theme.border}`,
          borderRadius: '10px',
          overflow: 'auto',
          maxHeight: height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined,
          background: theme.bg,
        }}
      >
        <GanttLeftTree
          rows={rows} groups={groups} rowHeight={rowHeight} collapsed={collapsed} hoveredRow={hoveredRow}
          editable={editable} headerTitle={groupColumnTitle ?? locale.groupColumnTitle} theme={theme} locale={locale}
          onToggleGroup={toggleGroup} onHoverRow={setHoveredRow}
          onInspectTask={(groupId, taskIdx, fallbackStartDay, rect) => {
            const grp = groups.find((g) => g.id === groupId);
            const tsk = grp?.items[taskIdx];
            if (grp && tsk) onTaskClick?.(tsk, grp);
            setPopoverState({ mode: 'info', groupId, taskIdx, fallbackStartDay, anchorRect: { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left } });
          }}
          onEditTask={(groupId, taskIdx, fallbackStartDay, rect) => {
            const grp = groups.find((g) => g.id === groupId);
            const tsk = grp?.items[taskIdx];
            if (grp && tsk) onTaskDoubleClick?.(tsk, grp);
            setPopoverState({ mode: 'edit', groupId, taskIdx, fallbackStartDay, anchorRect: { top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left } });
          }}
          onReorderGroups={(next) => {
            pushHistory(groups);
            emitGroups(next);
            onReorder?.(next);
          }}
        />

        <GanttTimelineViewport
          scrollWrapRef={scrollWrapRef} canvasRef={canvasCtrl.canvasRef}
          totalDays={totalDays} dayWidth={dayWidth} rowHeight={rowHeight} rowCount={rows.length}
          baseStartDate={baseStartDate} calendarOptions={calendarOptions}
          hoveredDay={hoveredDay} pinnedDay={pinnedDay} todayDayIndex={todayDayIndex}
          isDragging={canvasCtrl.isDragging} cursorStyle={canvasCtrl.cursorStyle} theme={theme} locale={locale}
          onScrollX={setScrollX} onHoverDay={setHoveredDay} onTogglePinnedDay={togglePinnedDay}
          onPointerDown={canvasCtrl.handlePointerDown} onPointerMove={canvasCtrl.handlePointerMove}
          onPointerUp={canvasCtrl.handlePointerUp} onDoubleClick={canvasCtrl.handleDoubleClick}
          onPointerLeave={canvasCtrl.handlePointerLeave}
        />
      </div>

      {showHintBar && (
        <div style={{ fontSize: '12px', color: theme.textMuted, lineHeight: 1.5 }}>
          {editable ? locale.hintEditable : locale.hintReadonly}
        </div>
      )}

      {popoverState?.mode === 'info' && targetGroup && targetTask && (renderInfoPopover ? renderInfoPopover({
        group: targetGroup, task: targetTask, taskIdx: popoverState.taskIdx,
        startDate: addScheduleDays(baseStartDate, targetStart, calendarOptions),
        endDate: addScheduleDays(baseStartDate, targetStart + Math.max(1, targetTask.durationDays), calendarOptions),
        anchorRect: popoverState.anchorRect, editable,
        onClose: () => setPopoverState(null),
        onRequestEdit: () => setPopoverState((prev) => (prev ? { ...prev, mode: 'edit' } : null)),
        onSave: (updated) => { pushHistory(groups); emitGroups(replaceGanttTask(groups, targetGroup.id, popoverState.taskIdx, updated)); setPopoverState(null); },
      }) : (
        <GanttInfoPopover
          open anchorRect={popoverState.anchorRect} groupName={targetGroup.name} groupColor={targetGroup.color || theme.accent}
          task={targetTask} baseStartDate={baseStartDate} calendarOptions={calendarOptions} fallbackStartDay={popoverState.fallbackStartDay}
          editable={editable} theme={theme} locale={locale} onClose={() => setPopoverState(null)}
          onRequestEdit={() => setPopoverState((prev) => (prev ? { ...prev, mode: 'edit' } : null))}
        />
      ))}

      {popoverState?.mode === 'edit' && targetGroup && targetTask && (renderEditPopover ? renderEditPopover({
        group: targetGroup, task: targetTask, taskIdx: popoverState.taskIdx,
        startDate: addScheduleDays(baseStartDate, targetStart, calendarOptions),
        endDate: addScheduleDays(baseStartDate, targetStart + Math.max(1, targetTask.durationDays), calendarOptions),
        anchorRect: popoverState.anchorRect, editable,
        onClose: () => setPopoverState(null),
        onRequestEdit: () => {},
        onSave: (updated) => { pushHistory(groups); emitGroups(replaceGanttTask(groups, targetGroup.id, popoverState.taskIdx, updated)); setPopoverState(null); },
      }) : (
        <GanttEditPopover
          open anchorRect={popoverState.anchorRect} groupName={targetGroup.name} task={targetTask}
          baseStartDate={baseStartDate} calendarOptions={calendarOptions} fallbackStartDay={popoverState.fallbackStartDay}
          theme={theme} locale={locale} onClose={() => setPopoverState(null)}
          onSave={(updated) => { pushHistory(groups); emitGroups(replaceGanttTask(groups, targetGroup.id, popoverState.taskIdx, updated)); setPopoverState(null); }}
        />
      ))}
    </div>
  );
});
