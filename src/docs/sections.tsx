import React from 'react';
import { GanttGL } from '../../gantt';
import { getArchitectureDemo, getSaasRoadmapDemo } from '../../studio/demoDatasets';
import { CodeBlock } from './components/CodeBlock';
import { LiveDemoBox } from './components/LiveDemoBox';

export interface DocSectionDef {
  id: string;
  labelEn: string;
  labelTr: string;
  titleEn: string;
  titleTr: string;
  subtitleEn: string;
  subtitleTr: string;
  render: (ctx: { isDark: boolean; lang: 'en' | 'tr' }) => React.ReactNode;
}

const pStyle: React.CSSProperties = { fontSize: '14.5px', lineHeight: 1.7, margin: '0 0 12px', opacity: 0.9 };
const ulStyle: React.CSSProperties = { fontSize: '14px', lineHeight: 1.8, margin: '0 0 14px', paddingLeft: '20px' };

export const DOC_SECTIONS: DocSectionDef[] = [
  {
    id: 'quickstart',
    labelEn: 'Quick Start',
    labelTr: 'Hızlı Başlangıç',
    titleEn: 'Quick Start & Installation',
    titleTr: 'Kurulum & Hızlı Başlangıç',
    subtitleEn: 'Install GanttGL with zero runtime dependencies and render a WebGL Gantt Chart in 30 seconds.',
    subtitleTr: 'Sıfır çalışma zamanı bağımlılığı ile GanttGL kurun ve 30 saniyede WebGL Gantt çizelgesi oluşturun.',
    render: ({ isDark, lang }) => {
      const isTR = lang === 'tr';
      return (
        <div>
          <p style={pStyle}>{isTR ? 'NPM, PNPM, Yarn veya Bun ile paketi kurun veya npx CLI ile hazır bileşen oluşturun:' : 'Install via your package manager or scaffold a starter component with the built-in CLI:'}</p>
          <CodeBlock isDark={isDark} title="Terminal" code={`npm install ganttgl\n# Or generate src/components/GanttGLBoard.tsx:\nnpx ganttgl init\n# Or create a standalone Vite + React app:\nnpx ganttgl create my-gantt-app`} />
          <CodeBlock isDark={isDark} title="App.tsx" code={`import { GanttGL, type GanttGroup } from 'ganttgl';\n\nconst groups: GanttGroup[] = [\n  {\n    id: 'phase-1',\n    name: 'Design & Architecture',\n    items: [\n      { id: 't1', title: 'Discovery', startDayOffset: 0, durationDays: 3, progress: 100 },\n      { id: 't2', title: 'Spec RFC', startDayOffset: 3, durationDays: 4, progress: 70, dependencies: ['t1'] },\n    ],\n  },\n];\n\nexport default function App() {\n  return <GanttGL defaultGroups={groups} theme="${isDark ? 'apple-dark' : 'apple-light'}" locale="${lang}" workdaysOnly />;\n}`} />
          <LiveDemoBox title={isTR ? 'Canlı Önizleme' : 'Live Preview'} isDark={isDark}>
            <GanttGL defaultGroups={getSaasRoadmapDemo(lang)} theme={isDark ? 'apple-dark' : 'apple-light'} locale={lang} showHintBar={false} />
          </LiveDemoBox>
        </div>
      );
    },
  },
  {
    id: 'data-model',
    labelEn: 'Data Model',
    labelTr: 'Veri Modeli',
    titleEn: 'Groups, Tasks & Dependencies',
    titleTr: 'Gruplar, Görevler & Bağımlılıklar',
    subtitleEn: 'GanttGL uses a clean, domain-agnostic tree of GanttGroup and GanttTask objects.',
    subtitleTr: 'GanttGL, alandan bağımsız sade GanttGroup ve GanttTask nesne ağacını kullanır.',
    render: ({ isDark, lang }) => {
      const isTR = lang === 'tr';
      return (
        <div>
          <p style={pStyle}>{isTR ? 'Controlled (groups + onChange) veya uncontrolled (defaultGroups) modda kullanabilirsiniz.' : 'Use controlled (groups + onChange) or uncontrolled (defaultGroups) state seamlessly.'}</p>
          <CodeBlock isDark={isDark} title="types/gantt.ts" code={`interface GanttTask {\n  id: string;\n  title: string;\n  startDayOffset?: number; // Auto-sequenced when omitted\n  durationDays: number;    // Clamped >= 1\n  progress?: number;       // 0..100\n  color?: string;          // Custom hex color override\n  badge?: string;          // Short pill label (e.g. 'EXTRA', 'VIP')\n  highlight?: boolean;     // Warm accent row highlight\n  assignee?: string;\n  description?: string;\n  tags?: string[];\n  dependencies?: string[]; // Finish-to-start predecessor task IDs\n}\n\ninterface GanttGroup {\n  id: string;\n  name: string;\n  color?: string;\n  collapsed?: boolean;\n  items: GanttTask[];\n}`} />
          <p style={pStyle}>{isTR ? 'Bağımlılıklar otomatik olarak tek WebGL draw call içinde dik açılı bağlantı okları olarak çizilir.' : 'Predecessor IDs in dependencies[] automatically render orthogonal finish-to-start connectors in the same WebGL pass.'}</p>
        </div>
      );
    },
  },
  {
    id: 'webgl-renderer',
    labelEn: 'WebGL Renderer',
    labelTr: 'WebGL Motoru',
    titleEn: 'Batched WebGL & Canvas 2D Fallback',
    titleTr: 'Toplu WebGL & Canvas 2D Fallback',
    subtitleEn: 'All grid lines, row stripes, group brackets, progress fills, and dependencies render in one GPU call.',
    subtitleTr: 'Tüm ızgara çizgileri, satırlar, grup çubukları, ilerleme barları ve bağımlılık okları tek GPU çağrısında çizilir.',
    render: ({ isDark, lang }) => {
      const isTR = lang === 'tr';
      return (
        <div>
          <ul style={ulStyle}>
            <li><strong>Single Draw Call:</strong> `buildGanttQuads()` emits flat axis-aligned quads drawn via a single `gl.drawArrays(gl.TRIANGLES, ...)` call.</li>
            <li><strong>O(visible columns) Culling:</strong> Only visible day/week grid lines inside `[scrollX .. scrollX + viewportWidth]` are emitted.</li>
            <li><strong>Automatic Canvas 2D Fallback:</strong> When WebGL2/WebGL1 is unavailable (e.g. headless browsers or restricted GPUs), `WebGLGanttRenderer` transparently renders the exact same quad buffer on Canvas 2D.</li>
            <li><strong>HiDPI Aware:</strong> DPR clamped up to `2x` for crisp Retina rendering without excessive GPU fillrate cost.</li>
          </ul>
          <CodeBlock isDark={isDark} title="Direct Renderer Inspection" code={`import { WebGLGanttRenderer, buildGanttQuads, resolveGanttTheme } from 'ganttgl';\n\nconst renderer = new WebGLGanttRenderer(canvasElement);\nconsole.log('GPU active:', renderer.isWebGL);\nconst quadCount = renderer.render({ rows, totalDays: 40, dayWidth: 28, rowHeight: 38, scrollX: 0, hoveredRowId: null, activeRowId: null, theme: resolveGanttTheme('apple-dark') });\nrenderer.dispose();`} />
          <p style={pStyle}>{isTR ? '500 görevlik canlı stres testini denemek için Canlı Stüdyo sayfasını ziyaret edin.' : 'Try the 500-Task Stress Test inside the Live Studio to see batched WebGL rendering in action.'}</p>
        </div>
      );
    },
  },
  {
    id: 'interactions',
    labelEn: 'Interactions & Shortcuts',
    labelTr: 'Etkileşimler & Kısayollar',
    titleEn: 'Drag, Resize, Reorder & Shortcuts',
    titleTr: 'Sürükle, Boyutlandır & Kısayollar',
    subtitleEn: 'Desktop-class scheduling gestures and keyboard shortcuts built in with zero external libraries.',
    subtitleTr: 'Sıfır dış kütüphane ile masaüstü kalitesinde zamanlama jestleri ve klavye kısayolları.',
    render: ({ isDark, lang }) => {
      const isTR = lang === 'tr';
      return (
        <div>
          <ul style={ulStyle}>
            <li><strong>Drag Task Bar:</strong> Horizontal move updates `startDayOffset` with pointer capture.</li>
            <li><strong>Resize Bar Edges:</strong> Drag left or right 8px edges to adjust duration (minimum 1 day).</li>
            <li><strong>Shift Entire Group:</strong> Drag a group summary bracket bar to shift all child tasks together (clamped at Day 0).</li>
            <li><strong>Tree Drag &amp; Drop:</strong> Reorder groups or drag tasks across groups in the left tree panel.</li>
            <li><strong>Space Hand-Pan / Middle Mouse:</strong> Figma-style panning across the scrollable timeline.</li>
            <li><strong>Zoom Shortcuts:</strong> `Ctrl/Cmd + Wheel`, `Ctrl + +`, `Ctrl + -`, `Ctrl + 0` (reset to 28px/day).</li>
            <li><strong>History:</strong> `Ctrl/Cmd + Z` (Undo) and `Ctrl/Cmd + Y` / `Ctrl + Shift + Z` (Redo), up to 50 steps.</li>
          </ul>
          <LiveDemoBox title={isTR ? 'Sürükle & Düzenle Deneyin' : 'Try Dragging & Double-Clicking'} isDark={isDark}>
            <GanttGL defaultGroups={getArchitectureDemo(lang)} theme={isDark ? 'apple-dark' : 'apple-light'} locale={lang} editable showHintBar={false} />
          </LiveDemoBox>
        </div>
      );
    },
  },
  {
    id: 'theming-i18n',
    labelEn: 'Themes & i18n',
    labelTr: 'Temalar & Dil (TR/EN)',
    titleEn: 'Dual-Bridge Theme Engine & Localization',
    titleTr: 'Çift Köprülü Tema Motoru & Çoklu Dil',
    subtitleEn: 'Canvas cannot read CSS variables, so GanttGL syncs DOM and WebGL RGBA tokens from one object.',
    subtitleTr: 'Canvas CSS değişkenlerini okuyamaz; bu nedenle GanttGL DOM ve WebGL RGBA tokenlarını tek nesnede senkronlar.',
    render: ({ isDark, lang }) => (
      <div>
        <CodeBlock isDark={isDark} title="Custom Theme & Locale Overrides" code={`<GanttGL\n  defaultGroups={groups}\n  theme={{\n    name: '${isDark ? 'apple-dark' : 'apple-light'}',\n    accent: '#10b981',\n    canvasTodayLine: [0.06, 0.72, 0.51, 0.9],\n  }}\n  locale={{\n    code: '${lang}',\n    groupColumnTitle: 'Workstream / Task',\n    todayLabel: 'NOW',\n  }}\n/>`} />
        <p style={pStyle}>Built-in theme presets: <code>apple-dark</code>, <code>apple-light</code>, <code>dark</code>, <code>light</code>. Built-in locales: <code>en</code>, <code>tr</code>.</p>
      </div>
    ),
  },
  {
    id: 'api-reference',
    labelEn: 'API Reference',
    labelTr: 'API Referansı',
    titleEn: 'Props & Imperative GanttApi Ref',
    titleTr: 'Props & GanttApi Ref Metodları',
    subtitleEn: 'Control zoom, scrolling, expand/collapse, auto-layout, and JSON/CSV export programmatically.',
    subtitleTr: 'Zoom, kaydırma, daralt/genişlet, otomatik yerleşim ve JSON/CSV dışa aktarmayı programatik kontrol edin.',
    render: ({ isDark }) => (
      <div>
        <CodeBlock isDark={isDark} title="Imperative Ref Example" code={`import { useRef } from 'react';\nimport { GanttGL, type GanttApi } from 'ganttgl';\n\nconst apiRef = useRef<GanttApi>(null);\n\n// Available methods:\napiRef.current?.zoomIn();\napiRef.current?.zoomOut();\napiRef.current?.resetZoom();\napiRef.current?.scrollToToday();\napiRef.current?.expandAll();\napiRef.current?.collapseAll();\napiRef.current?.layoutParallel();\napiRef.current?.layoutSequential();\napiRef.current?.undo();\napiRef.current?.redo();\nconst summary = apiRef.current?.getSummary();\nconst json = apiRef.current?.exportJSON();\nconst csv = apiRef.current?.exportCSV();\n\n<GanttGL ref={apiRef} defaultGroups={groups} />`} />
        <p style={pStyle}>Key event callbacks: <code>onChange</code>, <code>onTaskClick</code>, <code>onTaskDoubleClick</code>, <code>onTaskMove</code>, <code>onTaskResize</code>, <code>onGroupShift</code>, <code>onReorder</code>, <code>onLayoutChange</code>, <code>onZoomChange</code>, <code>onDayPin</code>, <code>onUndo</code>, <code>onRedo</code>, <code>onRendererReady</code>.</p>
      </div>
    ),
  },
];
