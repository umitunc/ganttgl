import { useEffect, useRef, useState, type RefObject } from 'react';

interface PanSession {
  startX: number;
  startY: number;
  startScrollLeft: number;
  startScrollTop: number;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
    return true;
  }
  return target.isContentEditable;
}

/**
 * Enables Figma/Miro-style Space-bar (or middle-mouse) hand-panning
 * on a scrollable Gantt viewport container.
 */
export function useSpaceHandPan(scrollContainerRef: RefObject<HTMLDivElement | null>) {
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const sessionRef = useRef<PanSession | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || isInteractiveTarget(e.target)) return;
      e.preventDefault();
      if (!e.repeat) setIsSpacePressed(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      setIsSpacePressed(false);
      if (!sessionRef.current) setIsPanning(false);
    };
    const handleBlur = () => {
      setIsSpacePressed(false);
      sessionRef.current = null;
      setIsPanning(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const handlePanPointerDown = (e: React.PointerEvent<HTMLElement>): boolean => {
    if (!isSpacePressed && e.button !== 1) return false;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    sessionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: scrollContainerRef.current?.scrollLeft ?? 0,
      startScrollTop: scrollContainerRef.current?.scrollTop ?? 0,
    };
    setIsPanning(true);
    return true;
  };

  const handlePanPointerMove = (e: React.PointerEvent<HTMLElement>): boolean => {
    const session = sessionRef.current;
    if (!session) return false;
    const dx = e.clientX - session.startX;
    const dy = e.clientY - session.startY;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = session.startScrollLeft - dx;
      scrollContainerRef.current.scrollTop = session.startScrollTop - dy;
    }
    return true;
  };

  const handlePanPointerUp = (e: React.PointerEvent<HTMLElement>): boolean => {
    if (!sessionRef.current) return false;
    sessionRef.current = null;
    setIsPanning(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    return true;
  };

  return {
    isSpacePressed,
    isPanning,
    handlePanPointerDown,
    handlePanPointerMove,
    handlePanPointerUp,
  };
}
