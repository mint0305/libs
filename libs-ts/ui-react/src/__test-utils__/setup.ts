import { vi } from "vitest";

vi.mock("antd-style", () => ({
  createStyles: () => () => ({
    styles: new Proxy({}, { get: (_target, prop) => `mock-${String(prop)}` }),
    cx: (...args: unknown[]) => args.filter(Boolean).map(String).join(" "),
  }),
}));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

import "@testing-library/jest-dom/vitest";
