# GanttGL API Reference

## `<GanttGL />` Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `groups` | `GanttGroup[]` | `undefined` | Controlled data source |
| `defaultGroups` | `GanttGroup[]` | `[]` | Uncontrolled initial data source |
| `onChange` | `(next: GanttGroup[]) => void` | `undefined` | Emitted on any schedule mutation |
| `startDate` | `Date` | today + `leadDays` | Timeline start date |
| `leadDays` | `number` | `0` | Offset days when `startDate` omitted |
| `workdaysOnly` | `boolean` | `true` | Skip Saturday & Sunday |
| `holidays` | `string[]` | `undefined` | ISO `'YYYY-MM-DD'` dates to skip |
| `editable` | `boolean` | `true` | Enables drag, resize, reorder, layout, edit |
| `theme` | `GanttThemeName \| Partial<GanttThemeTokens>` | `'apple-dark'` | Built-in preset or token overrides |
| `locale` | `'en' \| 'tr' \| Partial<GanttLocale>` | `'en'` | Language preset or overrides |
| `dayWidth` / `defaultDayWidth` | `number` | `28` | Horizontal pixels per day (8–64) |
| `rowHeight` | `number` | `38` | Row height in pixels |
| `treeWidth` | `number` | auto | Controlled left tree column width in pixels |
| `defaultTreeWidth` | `number` | auto | Initial uncontrolled left tree column width in pixels |
| `resizableTree` | `boolean` | `true` | Allow dragging the left tree divider to resize (supports keyboard arrows & double-click reset) |
| `minTreeWidth` / `maxTreeWidth` | `number` | `140` / `520` | Bounds for resizable left tree column in pixels |
| `onTreeWidthChange` | `(width: number) => void` | `undefined` | Fired when the user resizes the left tree column |
| `gridOptions` | `GanttGridOptions` | `undefined` | Customize grid lines, week interval, line widths, and bar sizing |
| `getRowStyle` | `(row, ctx) => GanttRowVisualStyle \| undefined` | `undefined` | Per-row CSS & WebGL lane/bar style hook |
| `height` | `number \| string` | `undefined` | Optional max viewport height (vertical scroll) |
| `showToolbar` | `boolean` | `true` | Toggle top toolbar |
| `showHintBar` | `boolean` | `true` | Toggle bottom hint line |
| `showProgress` | `boolean` | `true` | Toggle progress bar overlay |
| `showDependencies` | `boolean` | `true` | Toggle dependency connector lines |
| `showTodayMarker` | `boolean` | `true` | Toggle Today vertical marker |

## Imperative `GanttApi` Ref Methods

`zoomIn()`, `zoomOut()`, `resetZoom()`, `setDayWidth(w)`, `scrollToDay(day)`, `scrollToToday()`, `expandAll()`, `collapseAll()`, `layoutParallel()`, `layoutSequential()`, `undo()`, `redo()`, `getSummary()`, `exportJSON()`, `exportCSV()`.

## Event Callbacks

`onTaskClick`, `onTaskDoubleClick`, `onTaskMove`, `onTaskResize`, `onGroupShift`, `onReorder`, `onLayoutChange`, `onZoomChange`, `onDayPin`, `onUndo`, `onRedo`, `onRendererReady`.

## Custom Templates & Render Slots

- **Popovers & Toolbar:** `renderInfoPopover`, `renderEditPopover`, `renderToolbarExtra`
- **Left Tree:** `renderTreeHeader`, `renderGroupRow` (includes `defaultContent` & granular `parts`), `renderTaskRow` (includes `defaultContent` & granular `parts`), `unstyledTreeHeader`, `unstyledTreeRows`
- **Timeline Canvas Overlay:** `renderTaskBar`, `renderGroupBar`, `renderTimelineRow` (provides `dayToX(dayOffset)` for milestones/SLAs/baselines), `renderRulerTick`

## `GanttGridOptions`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `showDayLines` | `boolean` | `true` | Toggle vertical day grid lines |
| `showWeekLines` | `boolean` | `true` | Toggle thicker vertical week lines |
| `showRowDividers` | `boolean` | `true` | Toggle horizontal row dividers |
| `weekInterval` | `number` | `5` | Days between week divider lines (`7` for 7-day calendar) |
| `dayLineWidth` | `number` | `1` | Day grid line width in px |
| `weekLineWidth` | `number` | `1.5` | Week divider line width in px |
| `todayLineWidth` | `number` | `2` | Today vertical marker line width in px |
| `dependencyLineWidth` | `number` | `1.5` | Finish-to-start connector stroke width in px |
| `barHeightRatio` | `number` | auto | Task bar height fraction of `rowHeight` (`0.3..0.92`) |
| `groupBarHeight` | `number` | `12` | Group summary bracket bar height in px |
| `hideWebGLBars` | `boolean` | `false` | Hide default WebGL bars when using custom `renderTaskBar` / `renderGroupBar` templates |

## `getRowStyle` Return Shape (`GanttRowVisualStyle`)

`rowBackground`, `canvasRowBg` (WebGL RGBA), `barColor` (hex), `borderLeft`, `barHeight` (px), `progressColor` (WebGL RGBA), `hideDefaultBar` (boolean).
