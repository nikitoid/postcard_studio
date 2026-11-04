import '@testing-library/jest-dom/vitest';

// Synchronous mock for ResizeObserver
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

// Synchronous mock for document.fonts
if (typeof document !== 'undefined') {
  Object.defineProperty(document, 'fonts', {
    value: {
      ready: Promise.resolve(),
      check: () => true,
      load: () => Promise.resolve([]),
      add: () => {},
    },
    writable: true,
  });
}

// Synchronous mock for HTMLImageElement.prototype.decode
if (typeof HTMLImageElement !== 'undefined') {
  HTMLImageElement.prototype.decode = () => Promise.resolve();
}
