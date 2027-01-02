import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { GanttApi, GanttGroup, GanttPopoverState, GanttProps, GanttRow } from '../types/gantt';
import type { GanttRowVisualStyle } from '../types/templates';
import { addScheduleDays, diffScheduleDays } from '../core/CalendarEngine';
import { exportGanttToCSV, exportGanttToJSON } from '../core/ExportEngine';
import { createHistoryState, pushHistorySnapshot, redoHistorySnapshot, undoHistorySnapshot } from '../core/HistoryManager';
import { buildGanttRows, layoutGroupsParallel, layoutGroupsSequential, replaceGanttTask } from '../core/ScheduleEngine';
import { useGanttCanvasController } from '../hooks/useGanttCanvasController';
import { clampDayWidth, DEFAULT_DAY_WIDTH, useGanttKeyboardZoom, ZOOM_STEP } from '../hooks/useGanttKeyboardZoom';
import { useGanttTreeResize } from '../hooks/useGanttTreeResize';
import { resolveGanttLocale } from '../i18n/LocaleEngine';
import { ensureGanttScrollbarStyles, getGanttScrollbarStyle } from '../theme/scrollbarStyle';
import { resolveGanttTheme } from '../theme/ThemeEngine';
import { GanttHoverPill } from './GanttHoverPill';
import { GanttLeftTree } from './GanttLeftTree';
import { GanttPopoversHost } from './GanttPopoversHost';
import { GanttTimelineViewport } from './GanttTimelineViewport';
import { GanttToolbar } from './GanttToolbar';

const RULER_HEIGHT = 38;

/**
 * High-performance WebGL & Canvas Gantt Chart component for React.
 * Uses a single unified scroll container with 2D viewport-virtualized GPU rendering.
 */
export const GanttGL = forwardRef<GanttApi, GanttProps>(function GanttGL(props, ref) {
  const {
    groups: controlledGroups, defaultGroups = [], onChange,
    startDate, leadDays = 0, workdaysOnly = true, holidays,
    editable = true, theme: themeInput = 'apple-dark', locale: localeInput = 'en',
    dayWidth: controlledDayWidth, defaultDayWidth = DEFAULT_DAY_WIDTH,
    rowHeight = 38, treeWidth: controlledTreeWidth, defaultTreeWidth,
    resizableTree = true, minTreeWidth = 140, maxTreeWidth = 520, onTreeWidthChange,
    gridOptions, getRowStyle, height,
    showToolbar = true, showHintBar = true,
    showProgress = true, showDependencies = true, showTodayMarker = true,
    groupColumnTitle, className,
    onTaskClick, onTaskDoubleClick, onTaskMove, onTaskResize, onGroupShift,
    onReorder, onLayoutChange, onZoomChange, onDayPin, onUndo, onRedo, onRendererReady,
    renderInfoPopover, renderEditPopover, renderToolbarExtra,
    renderTreeHeader, renderGroupRow, renderTaskRow, unstyledTreeRows, unstyledTreeHeader,
    renderTaskBar, renderGroupBar, renderTimelineRow, renderRulerTick,
  } = props;

  const isControlledGroups = controlledGroups !== undefined;
  const [internalGroups, setInternalGroups] = useState<GanttGroup[]>(defaultGroups);
  const groups = isControlledGroups ? controlledGroups : internalGroups;

  const [internalDayWidth, setInternalDayWidth] = useState<number>(defaultDayWidth);
  const dayWidth = controlledDayWidth ?? internalDayWidth;

  const [scrollPos, setScrollPos] = useState({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ w: 960, h: 480 });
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

  useEffect(() => { ensureGanttScrollbarStyles(); }, []);

  useEffect(() => {
    const el = scrollWrapRef.current;
    if (!el) return;
    const sync = () => setContainerSize({ w: el.clientWidth || 960, h: el.clientHeight || 480 });
    sync();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const totalRowsHeight = Math.max(rowHeight, rows.length * rowHeight);
  const {
    resolvedTreeWidth: treeWidth,
    effectiveMaxWidth: effectiveMaxTreeWidth,
    isResizing: isResizingTree,
    startResize: startTreeResize,
    resetWidth: resetTreeWidth,
    handleKeyDown: handleTreeResizeKeyDown,
  } = useGanttTreeResize({
    containerWidth: containerSize.w,
    controlledWidth: controlledTreeWidth,
    defaultWidth: defaultTreeWidth,
    minWidth: minTreeWidth,
    maxWidth: maxTreeWidth,
    onWidthChange: onTreeWidthChange,
  });
  const timelineViewportW = Math.max(1, containerSize.w - treeWidth);
  const timelineViewportH = height !== undefined ? Math.max(rowHeight, containerSize.h - RULER_HEIGHT) : totalRowsHeight;

  const rowStyles = useMemo(() => {
    if (!getRowStyle) return undefined;
    const groupMap = new Map(groups.map((g) => [g.id, g]));
    const map: Record<string, GanttRowVisualStyle> = {};
    for (const row of rows) {
      const group = groupMap.get(row.groupId);
      if (!group) continue;
      const task = row.kind === 'task' && row.taskIdx !== undefined ? group.items[row.taskIdx] : undefined;
      const computed = getRowStyle(row, {
        group,
        task,
        isHovered: hoveredRow?.rowId === row.rowId,
        isActive: false,
        isCompleted: row.kind === 'task' && row.progress >= 100,
        theme,
      });
      if (computed) map[row.rowId] = computed;
    }
    return map;
  }, [getRowStyle, groups, rows, hoveredRow, theme]);

  const estimatedEndDate = useMemo(
    () => addScheduleDays(baseStartDate, scheduleSpanDays, calendarOptions),
    [baseStartDate, scheduleSpanDays, calendarOptions]
  );

  const emitGroups = useCallback((next: GanttGroup[]) => {
    if (!isControlledGroups) setInternalGroups(next);
    onChange?.(next);
  }, [isControlledGroups, onChange]);

  const updateDayWidth = useCallback((nextWidth: number) => {
    const clamped = clampDayWidth(nextWidth);
    if (controlledDayWidth === undefined) setInternalDayWidth(clamped);
    onZoomChange?.(clamped);
  }, [controlledDayWidth, onZoomChange]);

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

  const handleLayout = useCallback((mode: 'parallel' | 'sequential') => {
    pushHistory(groups);
    const next = mode === 'parallel' ? layoutGroupsParallel(groups) : layoutGroupsSequential(groups);
    emitGroups(next);
    onLayoutChange?.(mode, next);
  }, [groups, pushHistory, emitGroups, onLayoutChange]);

  const togglePinnedDay = useCallback((day: number) => {
    setPinnedDay((prev) => {
      const next = prev === day ? null : day;
      onDayPin?.(next);
      return next;
    });
  }, [onDayPin]);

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
    groups, rows, totalDays, dayWidth, rowHeight,
    scrollX: scrollPos.x, scrollY: height !== undefined ? scrollPos.y : 0,
    viewportWidth: timelineViewportW, viewportHeight: Math.min(totalRowsHeight, timelineViewportH),
    editable, hoveredRow, theme, showProgress, showDependencies, todayDayIndex, gridOptions, rowStyles,
    onChangeGroups: emitGroups, onHoverRow: setHoveredRow, onTogglePinnedDay: togglePinnedDay,
    onOpenPopover: setPopoverState, onPushHistory: pushHistory,
    onTaskClick, onTaskDoubleClick, onTaskMove, onTaskResize, onGroupShift, onRendererReady,
  });

  const resolvedHeight = height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined;

  return (
    <div ref={rootRef} className={className} style={{ display: 'grid', gap: '10px', minWidth: 0, fontFamily: theme.fontFamily, color: theme.text }}>
      {showToolbar && (
        <GanttToolbar
          scheduleSpanDays={scheduleSpanDays} baseStartDate={baseStartDate} estimatedEndDate={estimatedEndDate}
          calendarOptions={calendarOptions} editable={editable}
          canUndo={history.past.length > 0} canRedo={history.future.length > 0} dayWidth={dayWidth}
          theme={theme} locale={locale} renderToolbarExtra={renderToolbarExtra}
          onChangeDayWidth={updateDayWidth} onUndo={handleUndo} onRedo={handleRedo}
          onLayoutParallel={() => handleLayout('parallel')} onLayoutSequential={() => handleLayout('sequential')}
        />
      )}

      <div style={{ position: 'relative', minWidth: 0 }}>
        <div
          ref={scrollWrapRef}
          className="ganttgl-scroller"
          data-testid="gantt-scroll-container"
          onScroll={(e) => setScrollPos({ x: e.currentTarget.scrollLeft, y: e.currentTarget.scrollTop })}
          style={{
            border: `1px solid ${theme.border}`, borderRadius: '10px',
            overflowX: 'auto', overflowY: resolvedHeight ? 'auto' : 'hidden',
            height: resolvedHeight, maxHeight: resolvedHeight,
            background: theme.bg, position: 'relative', ...getGanttScrollbarStyle(theme),
          }}
        >
        <div style={{ display: 'flex', alignItems: 'flex-start', width: `${treeWidth + totalDays * dayWidth}px`, minWidth: '100%' }}>
          <GanttLeftTree
            rows={rows} groups={groups} taskCount={taskCount} width={treeWidth} rowHeight={rowHeight} collapsed={collapsed} hoveredRow={hoveredRow}
            editable={editable} headerTitle={groupColumnTitle ?? locale.groupColumnTitle}
            baseStartDate={baseStartDate} calendarOptions={calendarOptions} rowStyles={rowStyles} theme={theme} locale={locale}
            renderTreeHeader={renderTreeHeader} renderGroupRow={renderGroupRow} renderTaskRow={renderTaskRow}
            unstyledTreeRows={unstyledTreeRows} unstyledTreeHeader={unstyledTreeHeader}
            resizable={resizableTree} minWidth={minTreeWidth} maxWidth={effectiveMaxTreeWidth}
            isResizing={isResizingTree} onStartResize={startTreeResize}
            onResetResize={resetTreeWidth} onResizeKeyDown={handleTreeResizeKeyDown}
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
            onReorderGroups={(next) => { pushHistory(groups); emitGroups(next); onReorder?.(next); }}
          />

          <GanttTimelineViewport
            scrollWrapRef={scrollWrapRef} canvasRef={canvasCtrl.canvasRef}
            rows={rows} groups={groups} scrollX={scrollPos.x} scrollY={height !== undefined ? scrollPos.y : 0} showProgress={showProgress}
            hoveredRowId={hoveredRow?.rowId ?? null} activeRowId={null} gridOptions={gridOptions} rowStyles={rowStyles}
            treeWidth={treeWidth} viewportWidth={timelineViewportW} viewportHeight={timelineViewportH}
            totalDays={totalDays} dayWidth={dayWidth} rowHeight={rowHeight} rowCount={rows.length}
            baseStartDate={baseStartDate} calendarOptions={calendarOptions}
            hoveredDay={hoveredDay} pinnedDay={pinnedDay} todayDayIndex={todayDayIndex}
            isDragging={canvasCtrl.isDragging} cursorStyle={canvasCtrl.cursorStyle} theme={theme} locale={locale}
            renderTaskBar={renderTaskBar} renderGroupBar={renderGroupBar} renderTimelineRow={renderTimelineRow} renderRulerTick={renderRulerTick}
            onHoverDay={setHoveredDay} onTogglePinnedDay={togglePinnedDay}
            onPointerDown={canvasCtrl.handlePointerDown} onPointerMove={canvasCtrl.handlePointerMove}
            onPointerUp={canvasCtrl.handlePointerUp} onDoubleClick={canvasCtrl.handleDoubleClick}
            onPointerLeave={canvasCtrl.handlePointerLeave}
          />
        </div>
        </div>
        <GanttHoverPill
          hoveredRow={hoveredRow}
          baseStartDate={baseStartDate}
          calendarOptions={calendarOptions}
          theme={theme}
          locale={locale}
        />
      </div>

      {showHintBar && (
        <div style={{ fontSize: '12px', color: theme.textMuted, lineHeight: 1.5 }}>
          {editable ? locale.hintEditable : locale.hintReadonly}
        </div>
      )}

      <GanttPopoversHost
        popoverState={popoverState}
        groups={groups}
        baseStartDate={baseStartDate}
        calendarOptions={calendarOptions}
        editable={editable}
        theme={theme}
        locale={locale}
        renderInfoPopover={renderInfoPopover}
        renderEditPopover={renderEditPopover}
        onClose={() => setPopoverState(null)}
        onSwitchToEdit={() => setPopoverState((prev) => (prev ? { ...prev, mode: 'edit' } : null))}
        onSaveTask={(groupId, taskIdx, updated) => {
          pushHistory(groups);
          emitGroups(replaceGanttTask(groups, groupId, taskIdx, updated));
          setPopoverState(null);
        }}
      />
    </div>
  );
});
