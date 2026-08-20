import { afterEach, describe, expect, it, vi } from "vitest";
import { getSafeLocalStorage, getSystemDarkMode, noopStorage } from "./storage";

describe("noopStorage", () => {
  it("returns null for getItem", () => {
    expect(noopStorage.getItem("any-key")).toBeNull();
  });

  it("returns undefined for setItem", () => {
    expect(noopStorage.setItem("key", "value")).toBeUndefined();
  });

  it("returns undefined for removeItem", () => {
    expect(noopStorage.removeItem("key")).toBeUndefined();
  });
});

describe("getSafeLocalStorage", () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    // 恢复 window（jsdom 环境已有）
    if (originalWindow) {
      globalThis.window = originalWindow;
    }
  });

  it("returns noopStorage when window is undefined (SSR)", () => {
    // @ts-expect-error — 临时移除 window 模拟 SSR
    delete globalThis.window;
    expect(getSafeLocalStorage()).toBe(noopStorage);
    globalThis.window = originalWindow;
  });

  it("returns localStorage when available", () => {
    const storage = getSafeLocalStorage();
    // jsdom 环境中 localStorage 可用，返回的不是 noopStorage
    expect(storage).not.toBe(noopStorage);
  });

  it("returns noopStorage when localStorage throws (privacy mode)", () => {
    const originalLocalStorage = window.localStorage;
    // 模拟 localStorage 抛异常
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("SecurityError");
      },
    });

    expect(getSafeLocalStorage()).toBe(noopStorage);

    // 恢复
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => originalLocalStorage,
    });
  });
});

describe("getSystemDarkMode", () => {
  it("returns matchMedia result when available", () => {
    // jsdom 默认 matchMedia 可能不完整，使用 vi.spyOn 模拟
    const mockMatchMedia = vi.fn().mockReturnValue({ matches: true });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: mockMatchMedia,
    });

    expect(getSystemDarkMode()).toBe(true);
    expect(mockMatchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
  });

  it("returns false when matchMedia returns no match", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockReturnValue({ matches: false }),
    });

    expect(getSystemDarkMode()).toBe(false);
  });

  it("returns false when matchMedia is not a function", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: undefined,
    });

    expect(getSystemDarkMode()).toBe(false);
  });
});
