import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { judgeAtlasFlight, setGraphicsMode } from './stage';

/** A stand-in for the browser's storage. */
function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data
  };
}

describe("the atlas's speed watchdog", () => {
  let store: ReturnType<typeof fakeStorage>;
  beforeEach(() => {
    store = fakeStorage();
    vi.stubGlobal('localStorage', store);
  });
  afterEach(() => vi.unstubAllGlobals());

  const frames = (ms: number, n = 40) => Array.from({ length: n }, () => ms / 1000);

  it('leaves a smooth fly-in alone, even with a slow start', () => {
    expect(judgeAtlasFlight([0.3, 0.2, ...frames(17)])).toBe(false);
    expect(store.data.has('guitarknight.slowAtlas')).toBe(false);
  });

  it('remembers a slow fly-in, so the atlas lies flat next time', () => {
    expect(judgeAtlasFlight(frames(60))).toBe(true);
    expect(store.data.has('guitarknight.slowAtlas')).toBe(true);
  });

  it('never overrules a grown-up’s choice, and a choice clears the mark', () => {
    judgeAtlasFlight(frames(60));
    setGraphicsMode('3d');
    expect(store.data.has('guitarknight.slowAtlas')).toBe(false);
    expect(judgeAtlasFlight(frames(60))).toBe(false);
  });

  it('needs enough frames to judge', () => {
    expect(judgeAtlasFlight(frames(60, 5))).toBe(false);
  });
});
