import { describe, expect, it, vi } from 'vitest';
import { buildGanttRows } from '../src/gantt/core/ScheduleEngine';
import { buildGanttQuads } from '../src/gantt/renderer/quadBuilder';
import { WebGLGanttRenderer } from '../src/gantt/renderer/WebGLGanttRenderer';
import { resolveGanttTheme } from '../src/gantt/theme/ThemeEngine';

const sampleGroups = [
  {
    id: 'g1',
    name: 'Phase 1',
    items: [
      { id: 't1', title: 'Task 1', startDayOffset: 0, durationDays: 4, progress: 50 },
      { id: 't2', title: 'Task 2', startDayOffset: 5, durationDays: 3, progress: 100, highlight: true, dependencies: ['t1'] },
    ],
  },
];

describe('WebGLGanttRenderer & buildGanttQuads', () => {
  it('emits batched quads for rows, culled grid, today line, dependencies, bars, and hover handles', () => {
    const theme = resolveGanttTheme('apple-dark');
    const { rows, totalDays } = buildGanttRows(sampleGroups, new Set(), theme);
    const quadsWithoutExtras = buildGanttQuads({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 38,
      scrollX: 0,
      viewportWidth: 600,
      hoveredRowId: null,
      activeRowId: null,
      theme,
      showProgress: false,
      showDependencies: false,
      todayDayIndex: null,
    });

    const quadsWithExtras = buildGanttQuads({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 38,
      scrollX: 0,
      viewportWidth: 600,
      hoveredRowId: rows[1].rowId,
      activeRowId: null,
      theme,
      showProgress: true,
      showDependencies: true,
      todayDayIndex: 2,
    });

    expect(quadsWithExtras.length).toBeGreaterThan(quadsWithoutExtras.length);
  });

  it('falls back gracefully to Canvas 2D when WebGL is unavailable and disposes cleanly', () => {
    const fillRect = vi.fn();
    const save = vi.fn();
    const scale = vi.fn();
    const restore = vi.fn();
    const fakeCanvas = {
      clientWidth: 400,
      width: 0,
      height: 0,
      getContext: (type: string) => {
        if (type === '2d') {
          return { fillStyle: '', fillRect, save, scale, restore };
        }
        return null;
      },
    } as unknown as HTMLCanvasElement;

    const renderer = new WebGLGanttRenderer(fakeCanvas);
    expect(renderer.isWebGL).toBe(false);

    const theme = resolveGanttTheme('apple-light');
    const { rows, totalDays } = buildGanttRows(sampleGroups, new Set(), theme);
    const count = renderer.render({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 38,
      scrollX: 0,
      hoveredRowId: null,
      activeRowId: null,
      theme,
    });
    expect(count).toBeGreaterThan(0);
    expect(fillRect).toHaveBeenCalled();
    renderer.dispose();
  });
});
