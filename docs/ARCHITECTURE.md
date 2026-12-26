# GanttGL Architecture

GanttGL separates scheduling logic, geometry generation, rendering, and React presentation following SOLID principles. Every source file stays under 300 lines with zero runtime dependencies.

## Layers

1. **Core Engines (`src/gantt/core/`)**: Pure TypeScript modules with no React dependency:
   - `CalendarEngine`: Mon–Fri workday math, custom ISO holidays, day diffs, locale date formatting.
   - `ScheduleEngine`: offset normalization, sequential/parallel layout, group shifting, task replacement, pure tree drag-and-drop reorder, row flattening.
   - `HitTestEngine`: pointer hit-testing for move/resize edges, anchor rect computation, drag delta application.
   - `HistoryManager`: immutable 50-step undo/redo stacks.
   - `ExportEngine`: JSON and RFC-4180 CSV export.
2. **Dual-Bridge Theme & i18n (`src/gantt/theme/`, `src/gantt/i18n/`)**:
   - Single token object emits both DOM CSS colors and normalized WebGL `[r, g, b, a]` values.
3. **Batched Renderer (`src/gantt/renderer/`)**:
   - `buildGanttQuads()` produces flat axis-aligned quads with O(visible columns) grid culling.
   - `WebGLGanttRenderer` draws all quads in one `gl.drawArrays(gl.TRIANGLES, ...)` call and automatically falls back to Canvas 2D when WebGL is unavailable.
4. **Hooks & UI (`src/gantt/hooks/`, `src/gantt/ui/`)**:
   - React presentation shell, pointer-captured drag/resize controller, Space hand-pan, keyboard zoom, zero-dep popovers, and confirm modal.
