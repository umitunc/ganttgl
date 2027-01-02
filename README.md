<div align="center">

<a href="https://ganttgl.truncgil.com">
  <img src="https://raw.githubusercontent.com/umitunc/ganttgl/main/public/logo.svg" alt="GanttGL Logo" width="104" height="104" />
</a>

# GanttGL v1.3.0

### **High-Performance WebGL & Canvas Gantt Chart for React**

Single-draw-call batched GPU rendering, interactive drag & resize, tree drag-and-drop reordering, workday calendars with custom holidays, finish-to-start dependency connectors, dual-bridge dark/light themes, and EN/TR localization.  
**Zero runtime dependencies. 100% Free under the MIT License.**

[![Version](https://img.shields.io/badge/version-1.3.0-0284c7.svg?style=flat-square&logo=npm)](https://www.npmjs.com/package/ganttgl)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10b981.svg?style=flat-square)](#)
[![React](https://img.shields.io/badge/React-18_%7C_19-61dafb.svg?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![WebGL](https://img.shields.io/badge/Engine-Batched_WebGL-863bff.svg?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

<p align="center">
  <a href="https://ganttgl.truncgil.com/demo"><strong>Live Studio (500-Task Stress Test)</strong></a> ·
  <a href="https://ganttgl.truncgil.com/documentation"><strong>Interactive Docs Portal</strong></a> ·
  <a href="https://ganttgl.truncgil.com"><strong>Product Landing Page</strong></a> ·
  <a href="https://www.npmjs.com/package/ganttgl"><strong>NPM Package</strong></a> ·
  <a href="docs/ARCHITECTURE.md"><strong>Architecture</strong></a>
</p>

</div>

---

## Quick Start

### 1. Install

```bash
npm install ganttgl
# or pnpm add ganttgl / yarn add ganttgl / bun add ganttgl

# Scaffold a ready-to-use <GanttGLBoard /> component into an existing React app:
npx ganttgl init

# Or create a complete standalone Vite + React + TypeScript + GanttGL app:
npx ganttgl create my-gantt-app
```

### 2. Minimal Usage

```tsx
import { GanttGL, type GanttGroup } from 'ganttgl';

const groups: GanttGroup[] = [
  {
    id: 'discovery',
    name: 'Phase 1 · Discovery',
    color: '#2563eb',
    items: [
      {
        id: 't1',
        title: 'Stakeholder Interviews',
        startDayOffset: 0,
        durationDays: 3,
        progress: 100,
        assignee: 'Alex',
      },
      {
        id: 't2',
        title: 'Architecture RFC',
        startDayOffset: 3,
        durationDays: 4,
        progress: 75,
        assignee: 'Maya',
        dependencies: ['t1'],
      },
    ],
  },
];

export default function App() {
  return (
    <GanttGL
      defaultGroups={groups}
      theme="apple-dark"
      locale="en"
      workdaysOnly
      showProgress
      showDependencies
      showTodayMarker
      editable
    />
  );
}
```

---

## Key Features

- **Single-Draw-Call Batched WebGL Renderer**: Row stripes, highlight tints, culled vertical day/week grid lines, Today marker, orthogonal finish-to-start dependency connectors, group summary brackets, task bars, progress overlays, and resize handles are flattened into one GPU buffer and rendered in a single `gl.drawArrays` call. Transparent **Canvas 2D fallback** when WebGL is unavailable.
- **Full Interactive Scheduling**:
  - Drag task bars horizontally to reschedule (`startDayOffset`)
  - Drag left/right bar edges to resize (`durationDays >= 1`)
  - Drag group summary bracket bars to shift all child tasks together (clamped at Day 0)
  - Drag-and-drop left tree rows to reorder groups or move tasks across groups
  - Single-click for floating read-only info popover, double-click for inline edit popover
- **Navigation & History**:
  - Figma/Miro-style **Space** (or middle mouse) hand-panning
  - `Ctrl/Cmd + Wheel`, `Ctrl + +/-/0` zoom controls, plus Day/Week/Overview presets
  - 50-step non-destructive **Undo / Redo** (`Ctrl+Z`, `Ctrl+Y`, `Ctrl+Shift+Z`)
  - One-click **Parallel** & **Sequential** auto-layout with built-in accessible confirm dialog
- **Workday Calendar & Holidays**: Mon–Fri skipping by default with optional ISO holiday strings (`holidays={['2026-01-01']}`), or 7-day calendar mode (`workdaysOnly={false}`).
- **Dual-Bridge Theme Engine & i18n**: Synchronized DOM + WebGL RGBA tokens (`apple-dark`, `apple-light`, `dark`, `light`) plus partial token overrides and built-in **English (`en`)** and **Turkish (`tr`)** locales.
- **Full Template & Timeline Line Customization**: Wrap or replace left tree headers/group rows/task rows (`renderTreeHeader`, `renderGroupRow`, `renderTaskRow`), customize timeline bars/lanes/ruler ticks (`renderTaskBar`, `renderGroupBar`, `renderTimelineRow`, `renderRulerTick`), style individual rows via `getRowStyle`, and configure WebGL grid lines & bar geometry via `gridOptions` (`weekInterval`, line widths, dividers, `hideWebGLBars`).
- **Imperative `GanttApi` Ref & Export**: Programmatic zoom, scroll, expand/collapse, auto-layout, undo/redo, summary stats, `exportJSON()`, and `exportCSV()`.

---

## Architecture (SOLID)

```mermaid
flowchart TD
    A["React Presentation Layer (GanttGL)"] --> B["Core Engines (Calendar, Schedule, HitTest, History, Export)"]
    A --> C["Dual-Bridge ThemeEngine & LocaleEngine"]
    A --> D["Hooks (CanvasController, KeyboardZoom, SpaceHandPan)"]
    D --> E["buildGanttQuads() Geometry Batcher"]
    E --> F["WebGLGanttRenderer (Single Draw Call)"]
    F --> G["Automatic Canvas 2D Fallback"]
```

- **Zero runtime dependencies**: Only `react >= 18` and `react-dom >= 18` peer dependencies.
- **Strict modularity**: Every source file under `src/` is kept **<= 300 lines**.

---

## Comparison

| Feature | GanttGL v1.3.0 | Commercial Suites | Standard DOM Libraries |
| :--- | :---: | :---: | :---: |
| **License** | **Free (MIT)** | Commercial ($900+/yr) | MIT |
| **Render Layer** | **Batched WebGL + 2D Fallback** | DOM / SVG | DOM / SVG |
| **Runtime Dependencies** | **0** | Multiple | 3–10+ |
| **Drag, Resize & Tree Reorder** | **Built-in** | Built-in | Partial |
| **Workdays & Holidays** | **Built-in** | Built-in | Manual |
| **Dependencies & Today Line** | **Built-in** | Built-in | Partial |
| **Dual-Bridge Themes + EN/TR** | **Built-in** | Extra setup | Manual |

---

## Keyboard & Mouse Shortcuts

| Action | Shortcut |
| :--- | :--- |
| Pan timeline (hand tool) | Hold `Space` + drag, or Middle Mouse + drag |
| Zoom in / out | `Ctrl/Cmd + Wheel`, `Ctrl + +`, `Ctrl + -` |
| Reset zoom (28px/day) | `Ctrl/Cmd + 0` |
| Undo / Redo | `Ctrl/Cmd + Z` / `Ctrl/Cmd + Y` (`Ctrl+Shift+Z`) |
| Inspect task | Single-click bar or tree row |
| Edit task | Double-click bar or tree row |
| Pin / unpin day guide | Click ruler or empty grid area |

---

## Documentation

- [Documentation Index](docs/INDEX.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Backend & Data Source Integration Guide](docs/BACKEND_INTEGRATION_GUIDE.md)
- [API Reference](docs/API_REFERENCE.md)
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Usage Guide (EN)](docs/en/USAGE.md)
- [Kullanım Kılavuzu (TR)](docs/tr/USAGE.md)

---

## Local Development

```bash
npm install
npm run dev
npm test
npm run build
npx ganttgl doctor
```

---

## License

[MIT License](LICENSE) — Built by [Trunçgil Teknoloji](https://www.truncgil.com) · [ganttgl.truncgil.com](https://ganttgl.truncgil.com)
