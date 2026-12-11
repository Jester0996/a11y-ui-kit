import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("ResizeObserver", ResizeObserverStub);

// jsdom does not implement scrollIntoView. Radix calls it when it moves
// focus inside lists, so without a stub those code paths would throw.
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
});
