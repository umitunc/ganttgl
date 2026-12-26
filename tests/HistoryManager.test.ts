import { describe, expect, it } from 'vitest';
import {
  createHistoryState,
  pushHistorySnapshot,
  redoHistorySnapshot,
  undoHistorySnapshot,
} from '../src/gantt/core/HistoryManager';

describe('HistoryManager', () => {
  it('supports push, undo, redo, and clearing redo branch on new push', () => {
    let h = createHistoryState<number>();
    h = pushHistorySnapshot(h, 1);
    h = pushHistorySnapshot(h, 2);

    const u1 = undoHistorySnapshot(h, 3);
    expect(u1?.value).toBe(2);
    expect(u1?.state.future).toEqual([3]);

    const r1 = redoHistorySnapshot(u1!.state, 2);
    expect(r1?.value).toBe(3);

    const branched = pushHistorySnapshot(u1!.state, 99);
    expect(branched.future).toEqual([]);
  });

  it('enforces maxSteps limit', () => {
    let h = createHistoryState<number>();
    for (let i = 1; i <= 10; i += 1) {
      h = pushHistorySnapshot(h, i, 3);
    }
    expect(h.past).toEqual([8, 9, 10]);
  });
});
