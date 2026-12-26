import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DocsPortal } from '../src/DocsPortal';

describe('<DocsPortal />', () => {
  it('switches code block themes and renders colored syntax tokens in both dark and light modes', () => {
    const noop = vi.fn();
    const { rerender } = render(
      <DocsPortal
        isDark={true}
        lang="en"
        initialSection="quickstart"
        onSectionChange={noop}
        onOpenLanding={noop}
        onOpenStudio={noop}
        onToggleTheme={noop}
        onToggleLang={noop}
      />
    );

    const blocksDark = screen.getAllByTestId('docs-code-block');
    expect(blocksDark.length).toBeGreaterThanOrEqual(3);
    expect(blocksDark[0]).toHaveAttribute('data-theme', 'dark');
    expect(blocksDark[0]).toHaveStyle({ backgroundColor: 'rgb(11, 17, 32)' });

    const coloredSpans = blocksDark[1].querySelectorAll('span[style*="color"]');
    expect(coloredSpans.length).toBeGreaterThan(5);

    rerender(
      <DocsPortal
        isDark={false}
        lang="tr"
        initialSection="quickstart"
        onSectionChange={noop}
        onOpenLanding={noop}
        onOpenStudio={noop}
        onToggleTheme={noop}
        onToggleLang={noop}
      />
    );

    const blocksLight = screen.getAllByTestId('docs-code-block');
    expect(blocksLight[0]).toHaveAttribute('data-theme', 'light');
    expect(blocksLight[0]).toHaveStyle({ backgroundColor: 'rgb(248, 250, 252)' });
  });

  it('displays full parameter and GanttApi reference tables when navigating sections', () => {
    const onSectionChange = vi.fn();
    const noop = vi.fn();
    render(
      <DocsPortal
        isDark={false}
        lang="tr"
        initialSection="quickstart"
        onSectionChange={onSectionChange}
        onOpenLanding={noop}
        onOpenStudio={noop}
        onToggleTheme={noop}
        onToggleLang={noop}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /API Referansı/i }));
    expect(onSectionChange).toHaveBeenCalledWith('api-reference');
    expect(screen.getByText('GanttProps Parametreleri')).toBeInTheDocument();
    expect(screen.getByText('GanttApi Ref Metodları (15 Adet)')).toBeInTheDocument();
    expect(screen.getByText('exportCSV()')).toBeInTheDocument();
  });

  it('renders Data Sources & Backend Integration section with JSON, local state, and REST API tables', () => {
    const onSectionChange = vi.fn();
    const noop = vi.fn();
    render(
      <DocsPortal
        isDark={true}
        lang="tr"
        initialSection="quickstart"
        onSectionChange={onSectionChange}
        onOpenLanding={noop}
        onOpenStudio={noop}
        onToggleTheme={noop}
        onToggleLang={noop}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Veri Kaynakları & Backend/i }));
    expect(onSectionChange).toHaveBeenCalledWith('data-sources');
    expect(screen.getByText('GET /api/projects/:id/gantt')).toBeInTheDocument();
    expect(screen.getByText('schema.sql')).toBeInTheDocument();
    expect(screen.getByText('schedule.json')).toBeInTheDocument();
  });
});
