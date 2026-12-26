export interface HistoryState<T> {
  past: T[];
  future: T[];
}

export const DEFAULT_HISTORY_LIMIT = 50;

export function createHistoryState<T>(): HistoryState<T> {
  return { past: [], future: [] };
}

/** Records a snapshot into past history and clears the redo branch. */
export function pushHistorySnapshot<T>(
  state: HistoryState<T>,
  snapshot: T,
  maxSteps = DEFAULT_HISTORY_LIMIT
): HistoryState<T> {
  return {
    past: [...state.past.slice(-(maxSteps - 1)), snapshot],
    future: [],
  };
}

/** Steps backward in history, returning the restored value and updated stack. */
export function undoHistorySnapshot<T>(
  state: HistoryState<T>,
  current: T,
  maxSteps = DEFAULT_HISTORY_LIMIT
): { value: T; state: HistoryState<T> } | null {
  if (state.past.length === 0) return null;
  const value = state.past[state.past.length - 1];
  return {
    value,
    state: {
      past: state.past.slice(0, -1),
      future: [current, ...state.future].slice(0, maxSteps),
    },
  };
}

/** Steps forward in history, returning the restored value and updated stack. */
export function redoHistorySnapshot<T>(
  state: HistoryState<T>,
  current: T,
  maxSteps = DEFAULT_HISTORY_LIMIT
): { value: T; state: HistoryState<T> } | null {
  if (state.future.length === 0) return null;
  const value = state.future[0];
  return {
    value,
    state: {
      past: [...state.past.slice(-(maxSteps - 1)), current],
      future: state.future.slice(1),
    },
  };
}
