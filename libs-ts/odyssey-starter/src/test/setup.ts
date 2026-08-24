import "@testing-library/jest-dom/vitest";

const memory = new Map<string, string>();
const localStorageMock: Storage = {
  get length() { return memory.size; },
  clear: () => memory.clear(),
  getItem: key => memory.get(key) ?? null,
  key: index => [...memory.keys()][index] ?? null,
  removeItem: key => void memory.delete(key),
  setItem: (key, value) => void memory.set(key, value),
};
Object.defineProperty(window, "localStorage", { configurable: true, value: localStorageMock });
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: localStorageMock });
