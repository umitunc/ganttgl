import { useCallback, useEffect, useRef, useState } from 'react';

interface UseGanttTreeResizeParams {
  containerWidth: number;
  controlledWidth?: number;
  defaultWidth?: number;
  minWidth: number;
  maxWidth: number;
  onWidthChange?: (width: number) => void;
}

/** Manages controlled or uncontrolled left-tree column resizing with pointer and keyboard support. */
export function useGanttTreeResize({
  containerWidth,
  controlledWidth,
  defaultWidth,
  minWidth,
  maxWidth,
  onWidthChange,
}: UseGanttTreeResizeParams) {
  const responsiveDefault = containerWidth < 640 ? 176 : 284;
  const effectiveMax = Math.max(minWidth, Math.min(maxWidth, containerWidth > 0 ? containerWidth - 160 : maxWidth));

  const clampWidth = useCallback(
    (value: number) => Math.max(minWidth, Math.min(effectiveMax, Math.round(value))),
    [effectiveMax, minWidth],
  );

  const [internalWidth, setInternalWidth] = useState<number>(() => defaultWidth ?? responsiveDefault);
  const [isResizing, setIsResizing] = useState(false);
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const resolvedTreeWidth = clampWidth(controlledWidth ?? internalWidth);

  const emitWidth = useCallback(
    (next: number) => {
      const clamped = clampWidth(next);
      if (controlledWidth === undefined) setInternalWidth(clamped);
      onWidthChange?.(clamped);
    },
    [clampWidth, controlledWidth, onWidthChange],
  );

  useEffect(() => {
    if (!isResizing) return;

    const handleMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      emitWidth(dragRef.current.startWidth + (e.clientX - dragRef.current.startX));
    };

    const handleEnd = () => {
      dragRef.current = null;
      setIsResizing(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [emitWidth, isResizing]);

  const startResize = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      dragRef.current = { startX: e.clientX, startWidth: resolvedTreeWidth };
      setIsResizing(true);
    },
    [resolvedTreeWidth],
  );

  const resetWidth = useCallback(() => {
    emitWidth(defaultWidth ?? responsiveDefault);
  }, [defaultWidth, emitWidth, responsiveDefault]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      const step = e.shiftKey ? 32 : 16;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        emitWidth(resolvedTreeWidth + step);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        emitWidth(resolvedTreeWidth - step);
      } else if (e.key === 'Home') {
        e.preventDefault();
        emitWidth(minWidth);
      } else if (e.key === 'End') {
        e.preventDefault();
        emitWidth(effectiveMax);
      }
    },
    [effectiveMax, emitWidth, minWidth, resolvedTreeWidth],
  );

  return {
    resolvedTreeWidth,
    effectiveMaxWidth: effectiveMax,
    isResizing,
    startResize,
    resetWidth,
    handleKeyDown,
  };
}
