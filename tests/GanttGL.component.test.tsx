import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GanttGL, type GanttApi, type GanttGroup } from '../src/gantt';

const initialGroups: GanttGroup[] = [
  {
    id: 'g1',
    name: 'Living Room',
    items: [
      { id: 't1', title: 'Concept Design', startDayOffset: 0, durationDays: 3, progress: 100, assignee: 'Alex' },
      { id: 't2', title: 'Lighting Install', startDayOffset: 3, durationDays: 4, progress: 50, dependencies: ['t1'] },
    ],
  },
  {
    id: 'g2',
    name: 'Kitchen',
    items: [{ id: 't3', title: 'Cabinetry', startDayOffset: 7, durationDays: 5, progress: 25 }],
  },
];

describe('<GanttGL />', () => {
  it('renders groups, tasks, and duration badge in EN and TR locales', () => {
    const { rerender } = render(<GanttGL defaultGroups={initialGroups} locale="en" theme="apple-dark" />);
    expect(screen.getByText('Living Room')).toBeInTheDocument();
    expect(screen.getByText('Concept Design')).toBeInTheDocument();
    expect(screen.getByText(/Total Duration: 12 workdays/i)).toBeInTheDocument();

    rerender(<GanttGL defaultGroups={initialGroups} locale="tr" theme="apple-light" />);
    expect(screen.getByText(/Toplam Süre: 12 iş günü/i)).toBeInTheDocument();
  });

  it('toggles group collapse/expand on group row click', () => {
    render(<GanttGL defaultGroups={initialGroups} locale="en" />);
    expect(screen.getByText('Concept Design')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Living Room'));
    expect(screen.queryByText('Concept Design')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Living Room'));
    expect(screen.getByText('Concept Design')).toBeInTheDocument();
  });

  it('opens info popover on click and saves edits from edit popover', () => {
    const onChange = vi.fn();
    render(<GanttGL defaultGroups={initialGroups} onChange={onChange} locale="en" editable />);
    fireEvent.click(screen.getByText('Concept Design'));
    expect(screen.getByRole('dialog', { name: 'Task Details' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const editDialog = screen.getByRole('dialog', { name: 'Edit Task' });
    expect(editDialog).toBeInTheDocument();

    const titleInput = editDialog.querySelector('input[type="text"], input:not([type])') as HTMLInputElement;
    fireEvent.change(titleInput, { target: { value: 'Updated Concept' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][0][0].items[0].title).toBe('Updated Concept');
  });

  it('confirms and applies Parallel layout and supports Undo/Redo', () => {
    const onLayoutChange = vi.fn();
    render(<GanttGL defaultGroups={initialGroups} onLayoutChange={onLayoutChange} locale="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'Start Groups in Parallel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, Run in Parallel' }));
    expect(onLayoutChange).toHaveBeenCalledWith('parallel', expect.any(Array));
    expect(screen.getByText(/Total Duration: 7 workdays/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText(/Total Duration: 12 workdays/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Redo' }));
    expect(screen.getByText(/Total Duration: 7 workdays/i)).toBeInTheDocument();
  });

  it('supports zoom controls, view presets, and imperative GanttApi ref', () => {
    const ref = createRef<GanttApi>();
    render(<GanttGL ref={ref} defaultGroups={initialGroups} locale="en" />);
    fireEvent.click(screen.getByRole('button', { name: /Zoom In/i }));
    expect(screen.getByText('114%')).toBeInTheDocument();

    expect(ref.current?.getSummary().taskCount).toBe(3);
    expect(ref.current?.exportJSON()).toContain('Concept Design');
    expect(ref.current?.exportCSV()).toContain('Living Room');
  });

  it('uses a single unified scroll container with no nested overflow scrollbars', () => {
    const { container } = render(<GanttGL defaultGroups={initialGroups} height={320} locale="en" />);
    const scroller = screen.getByTestId('gantt-scroll-container');
    expect(scroller).toHaveStyle({ overflowY: 'auto', overflowX: 'auto' });

    const nestedOverflow = Array.from(scroller.querySelectorAll('div')).filter((el) => {
      const style = window.getComputedStyle(el);
      return style.overflowX === 'auto' || style.overflowY === 'auto' || style.overflow === 'auto';
    });
    expect(nestedOverflow).toHaveLength(0);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('applies theme-adaptive scrollbar classes, colorScheme, and style injection', () => {
    const { rerender } = render(<GanttGL defaultGroups={initialGroups} theme="apple-dark" height={300} locale="en" />);
    const scroller = screen.getByTestId('gantt-scroll-container');
    expect(scroller).toHaveClass('ganttgl-scroller');
    expect(scroller.style.colorScheme).toBe('dark');
    expect(document.getElementById('ganttgl-scrollbar-styles')).toBeInTheDocument();

    rerender(<GanttGL defaultGroups={initialGroups} theme="apple-light" height={300} locale="en" />);
    expect(scroller.style.colorScheme).toBe('light');
  });

  it('keeps toolbar strictly single-row and hides its scrollbar forcefully', () => {
    render(<GanttGL defaultGroups={initialGroups} locale="en" />);
    const toolbarScroll = screen.getByTestId('gantt-toolbar-scroll');
    expect(toolbarScroll).toHaveClass('ganttgl-toolbar-scroll');
    expect(toolbarScroll).toHaveStyle({ flexWrap: 'nowrap', overflowX: 'auto' });
    expect(toolbarScroll.style.scrollbarWidth).toBe('none');

    const styleEl = document.getElementById('ganttgl-scrollbar-styles');
    expect(styleEl?.textContent).toContain('scrollbar-width: none !important');
    expect(styleEl?.textContent).toContain('display: none !important');
  });

  it('shows hovered row details in floating footer pill instead of toolbar', () => {
    render(<GanttGL defaultGroups={initialGroups} locale="en" />);
    const toolbarScroll = screen.getByTestId('gantt-toolbar-scroll');
    const taskTitle = screen.getByText('Concept Design');

    expect(screen.queryByTestId('gantt-hover-pill')).not.toBeInTheDocument();

    fireEvent.mouseEnter(taskTitle);
    const pill = screen.getByTestId('gantt-hover-pill');
    expect(pill).toHaveTextContent('Concept Design');
    expect(pill).toHaveTextContent('3d');
    expect(toolbarScroll).not.toHaveTextContent('Concept Design');

    fireEvent.mouseLeave(taskTitle);
    expect(screen.queryByTestId('gantt-hover-pill')).not.toBeInTheDocument();
  });

  it('renders delicate circular nav arrow when toolbar overflows and scrolls on click', () => {
    render(<GanttGL defaultGroups={initialGroups} locale="en" />);
    const toolbarScroll = screen.getByTestId('gantt-toolbar-scroll');
    const scrollBySpy = vi.fn();
    Object.defineProperty(toolbarScroll, 'scrollBy', { value: scrollBySpy, configurable: true });
    Object.defineProperty(toolbarScroll, 'scrollWidth', { value: 900, configurable: true });
    Object.defineProperty(toolbarScroll, 'clientWidth', { value: 400, configurable: true });
    Object.defineProperty(toolbarScroll, 'scrollLeft', { value: 0, configurable: true });

    fireEvent.scroll(toolbarScroll);
    const rightBtn = screen.getByTestId('gantt-toolbar-nav-right');
    expect(rightBtn).toHaveStyle({ width: '22px', height: '22px', borderRadius: '9999px' });
    fireEvent.click(rightBtn);
    expect(scrollBySpy).toHaveBeenCalledWith({ left: 200, behavior: 'smooth' });
  });

  it('renders resizable tree divider supporting keyboard resize and toggle', () => {
    const onTreeWidthChange = vi.fn();
    const { rerender } = render(
      <GanttGL
        defaultGroups={initialGroups}
        defaultTreeWidth={280}
        onTreeWidthChange={onTreeWidthChange}
        locale="en"
      />,
    );
    const handle = screen.getByTestId('gantt-tree-resize-handle');
    expect(handle).toBeInTheDocument();
    expect(handle).toHaveAttribute('aria-valuenow', '280');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onTreeWidthChange).toHaveBeenCalledWith(296);

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onTreeWidthChange).toHaveBeenLastCalledWith(280);

    rerender(<GanttGL defaultGroups={initialGroups} resizableTree={false} locale="en" />);
    expect(screen.queryByTestId('gantt-tree-resize-handle')).not.toBeInTheDocument();
  });
});
