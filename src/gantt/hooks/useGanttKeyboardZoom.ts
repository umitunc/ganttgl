import { useEffect, type RefObject } from 'react';

export const MIN_DAY_WIDTH = 8;
export const MAX_DAY_WIDTH = 64;
export const DEFAULT_DAY_WIDTH = 28;
export const ZOOM_STEP = 4;

export function clampDayWidth(w: number): number {
  return Math.min(MAX_DAY_WIDTH, Math.max(MIN_DAY_WIDTH, Math.round(w)));
}

interface UseGanttKeyboardZoomParams {
  containerRef: RefObject<HTMLDivElement | null>;
  dayWidth: number;
  editable: boolean;
  onChangeDayWidth: (next: number) => void;
  onUndo: () => void;
  onRedo: () => void;
}

function isEditableInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

/** Handles Ctrl/Cmd+Wheel zoom and Ctrl/Cmd + (+/-/0/Z/Y) keyboard shortcuts. */
export function useGanttKeyboardZoom({
  containerRef,
  dayWidth,
  editable,
  onChangeDayWidth,
  onUndo,
  onRedo,
}: UseGanttKeyboardZoomParams) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      onChangeDayWidth(clampDayWidth(dayWidth + delta));
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [containerRef, dayWidth, onChangeDayWidth]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (isEditableInput(e.target)) return;

      const root = containerRef.current;
      if (root && e.target instanceof Node && !root.contains(e.target) && document.activeElement !== document.body) {
        return;
      }

      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        onChangeDayWidth(clampDayWidth(dayWidth + ZOOM_STEP));
      } else if (e.key === '-' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        onChangeDayWidth(clampDayWidth(dayWidth - ZOOM_STEP));
      } else if (e.key === '0' || e.code === 'Numpad0') {
        e.preventDefault();
        onChangeDayWidth(DEFAULT_DAY_WIDTH);
      } else if (editable && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          onRedo();
        } else {
          e.preventDefault();
          onUndo();
        }
      } else if (editable && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        onRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [containerRef, dayWidth, editable, onChangeDayWidth, onUndo, onRedo]);
}
