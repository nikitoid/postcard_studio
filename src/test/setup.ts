import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

afterEach(() => {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.clear();
  }
});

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

// Mock for Element Pointer Capture API and PointerEvent
if (typeof window !== 'undefined' && !window.PointerEvent) {
  class MockPointerEvent extends MouseEvent {
    pointerId: number;
    constructor(type: string, params: PointerEventInit = {}) {
      super(type, params);
      this.pointerId = params.pointerId ?? 0;
    }
  }
  window.PointerEvent = MockPointerEvent as unknown as typeof PointerEvent;
}

if (typeof Element !== 'undefined') {
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
}

