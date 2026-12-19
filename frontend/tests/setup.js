import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom has no screen size, and App asks for it. Always answer "not a wide screen",
// so the assistant panel stays closed.
window.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
});

// How long to wait for something to appear. The usual second is short on a busy computer.
configure({ asyncUtilTimeout: 5_000 });

// Every test starts with a clean page, nobody logged in and no fakes.
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
