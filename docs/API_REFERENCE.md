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

## Custom Slots

`renderInfoPopover`, `renderEditPopover`, `renderToolbarExtra`.
