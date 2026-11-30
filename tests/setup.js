import { afterEach, vi } from 'vitest';

if (typeof window !== 'undefined') {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = () => {};
  const { cleanup } = await import('@testing-library/react');
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
