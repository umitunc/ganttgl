import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  buildGanttQuads,
  buildGanttRows,
  GanttGL,
  resolveGanttTheme,
  type GanttGroup,
} from '../src/gantt';

const groups: GanttGroup[] = [
  {
    id: 'g1',
    name: 'Core Sprint',
    items: [
      {
        id: 't1',
        title: 'API Gateway',
        startDayOffset: 0,
        durationDays: 4,
        progress: 100,
        assignee: 'Alex',
        size: 'M',
      },
      {
        id: 't2',
        title: 'UI Shell',
        startDayOffset: 4,
        durationDays: 5,
        progress: 50,
        highlight: true,
        dependencies: ['t1'],
      },
    ],
  },
];

describe('Template slots & grid customization', () => {
  it('renders custom left tree header, group row, and task row templates with defaultContent', () => {
    render(
      <GanttGL
        defaultGroups={groups}
        treeWidth={320}
        locale="en"
        renderTreeHeader={({ title, taskCount }) => (
          <div data-testid="custom-header">{title} ({taskCount})</div>
        )}
        renderGroupRow={({ group, defaultContent }) => (
          <div data-testid={`custom-group-${group.id}`} style={{ display: 'flex', width: '100%' }}>
            <span>GRP:</span>
            {defaultContent}
          </div>
        )}
        renderTaskRow={({ task, isCompleted, defaultContent }) => (
          <div data-testid={`custom-task-${task.id}`} style={{ display: 'flex', width: '100%' }}>
            <span>{isCompleted ? 'DONE:' : 'OPEN:'}</span>
            {defaultContent}
          </div>
        )}
      />,
    );

    expect(screen.getByTestId('custom-header')).toHaveTextContent('Group / Task (2)');
    expect(screen.getByTestId('custom-group-g1')).toHaveTextContent('GRP:');
    expect(screen.getByTestId('custom-group-g1')).toHaveTextContent('Core Sprint');
    expect(screen.getByTestId('custom-task-t1')).toHaveTextContent('DONE:');
    expect(screen.getByTestId('custom-task-t1')).toHaveTextContent('API Gateway');
    expect(screen.getByTestId('custom-task-t2')).toHaveTextContent('OPEN:');
    expect(screen.getByTestId('custom-task-t2')).toHaveTextContent('UI Shell');
  });

  it('renders custom task bar, group bar, timeline lane, and ruler tick templates', () => {
    render(
      <GanttGL
        defaultGroups={groups}
        locale="en"
        renderTaskBar={({ task, defaultLabel }) => (
          <div data-testid={`bar-${task.id}`}>{task.title}:{defaultLabel}</div>
        )}
        renderGroupBar={({ group, defaultLabel }) => (
          <div data-testid={`gbar-${group.id}`}>{group.name}:{defaultLabel}</div>
        )}
        renderTimelineRow={({ row }) => (
          <div data-testid={`lane-${row.rowId}`} />
        )}
        renderRulerTick={({ day, defaultContent }) => (
          <div data-testid={`tick-${day}`}>{defaultContent}</div>
        )}
      />,
    );

    expect(screen.getByTestId('gbar-g1')).toHaveTextContent('Core Sprint:75%');
    expect(screen.getByTestId('bar-t1')).toHaveTextContent('API Gateway:100%');
    expect(screen.getByTestId('bar-t2')).toHaveTextContent('UI Shell:50%');
    expect(screen.getByTestId('lane-grp:g1')).toBeInTheDocument();
    expect(screen.getByTestId('lane-tsk:g1:t1')).toBeInTheDocument();
    expect(screen.getByTestId('tick-0')).toBeInTheDocument();
  });

  it('respects gridOptions and rowStyles in buildGanttQuads()', () => {
    const theme = resolveGanttTheme('apple-dark');
    const { rows, totalDays } = buildGanttRows(groups, new Set(), theme);

    const baseline = buildGanttQuads({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 40,
      scrollX: 0,
      viewportWidth: 600,
      hoveredRowId: null,
      activeRowId: null,
      theme,
    });

    const stripped = buildGanttQuads({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 40,
      scrollX: 0,
      viewportWidth: 600,
      hoveredRowId: null,
      activeRowId: null,
      theme,
      showDependencies: false,
      gridOptions: {
        showDayLines: false,
        showWeekLines: false,
        showRowDividers: false,
        hideWebGLBars: true,
      },
    });

    // Only group row + zebra stripe + highlight row backgrounds remain
    expect(stripped.length).toBeLessThan(baseline.length);
    expect(stripped).toHaveLength(3);

    const customStyled = buildGanttQuads({
      rows,
      totalDays,
      dayWidth: 28,
      rowHeight: 40,
      scrollX: 0,
      viewportWidth: 600,
      hoveredRowId: null,
      activeRowId: null,
      theme,
      showDependencies: false,
      gridOptions: {
        showDayLines: false,
        showWeekLines: true,
        weekInterval: 7,
        showRowDividers: false,
      },
      rowStyles: {
        'tsk:g1:t1': {
          canvasRowBg: [0.1, 0.2, 0.3, 0.4],
          hideDefaultBar: true,
        },
        'tsk:g1:t2': {
          barColor: '#ff0000',
        },
      },
    });

    expect(customStyled.some((q) => q.c[0] === 0.1 && q.c[1] === 0.2 && q.c[2] === 0.3 && q.c[3] === 0.4)).toBe(true);
    expect(customStyled.some((q) => q.c[0] === 1 && q.c[1] === 0 && q.c[2] === 0)).toBe(true);
  });

  it('supports unstyledTreeHeader, unstyledTreeRows, and granular row parts for raw TSX templates', () => {
    render(
      <GanttGL
        defaultGroups={groups}
        locale="en"
        rowHeight={60}
        treeWidth={320}
        unstyledTreeHeader
        unstyledTreeRows
        renderTreeHeader={({ taskCount, height }) => (
          <div data-testid="raw-header">Raw({taskCount})@{height}</div>
        )}
        renderGroupRow={({ group, rowHeight, isDropTarget }) => (
          <div data-testid={`raw-group-${group.id}`}>
            {group.name}:{rowHeight}:{String(isDropTarget)}
          </div>
        )}
        renderTaskRow={({ task, parts, rowHeight }) => (
          <div data-testid={`raw-task-${task.id}`}>
            {parts.avatar}
            <span>{task.title}@{rowHeight}</span>
            {parts.duration}
          </div>
        )}
      />,
    );

    const headerShell = screen.getByTestId('gantt-tree-header');
    expect(headerShell.style.textTransform).toBe('');
    expect(headerShell.style.padding).toBe('');
    expect(screen.getByTestId('raw-header')).toHaveTextContent('Raw(2)@38');

    const taskShell = screen.getByTestId('gantt-tree-row-tsk:g1:t1');
    expect(taskShell.style.padding).toBe('');
    expect(taskShell.style.display).toBe('');
    expect(screen.getByTestId('raw-task-t1')).toHaveTextContent('API Gateway@60');
    expect(screen.getByTestId('raw-group-g1')).toHaveTextContent('Core Sprint:60:false');
  });
});
