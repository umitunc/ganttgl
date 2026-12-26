# GanttGL Implementation Plan

1. **Scaffold & Build Pipeline**: Dual Vite build (SPA portal + ES/CJS library with `.d.ts` declarations), strict TypeScript, Vitest, Oxlint.
2. **Domain-Agnostic Core**: Generalize `WebGLGanttRenderer`, `ScheduleEngine`, `CalendarEngine`, `HitTestEngine`, `HistoryManager`, and `ExportEngine`.
3. **Dual-Bridge Styling & i18n**: Synchronized DOM + Canvas theme tokens (`apple-dark`, `apple-light`, `dark`, `light`) and `en`/`tr` locales.
4. **Zero-Dependency UI**: Replace external UI primitives with crisp inline SVGs, floating popovers, and accessible confirm dialog.
5. **CLI Tooling**: `npx ganttgl init`, `create`, `demo`, `doctor`.
6. **Public Portal**: Landing page, Live Studio (including 500-task stress test), and interactive bilingual Docs Portal at `https://ganttgl.truncgil.com`.
7. **Quality Gate & Publishing**: Unit + renderer + component tests, `commands\run-all-tests.bat`, `commands\publish.bat`, npm public publish, GitHub Release, and HestiaCP HTTPS/HSTS deployment.
