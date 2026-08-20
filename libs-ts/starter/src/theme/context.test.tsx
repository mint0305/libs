import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppThemeContext, useAppTheme } from "./context";

describe("useAppTheme", () => {
  it("returns fallback noop when outside provider", () => {
    const { result } = renderHook(() => useAppTheme());
    expect(result.current.dark).toBe(false);
    expect(result.current.compact).toBe(false);
    expect(result.current.happyWork).toBe(true);
    expect(result.current.preset).toBe("default");
    expect(() => result.current.toggleCompact()).not.toThrow();
    expect(() => result.current.setCompact(true)).not.toThrow();
    expect(() => result.current.setPreset("cartoon")).not.toThrow();
    expect(() => result.current.toggleHappyWork()).not.toThrow();
  });

  it("returns actual value when inside provider", () => {
    const mockValue = {
      dark: true,
      compact: true,
      happyWork: false,
      preset: "dark" as const,
      setPreset: vi.fn(),
      setCompact: vi.fn(),
      toggleCompact: vi.fn(),
      setHappyWork: vi.fn(),
      toggleHappyWork: vi.fn(),
    };
    const wrapper = ({ children }: { children: ReactNode }) => <AppThemeContext.Provider value={mockValue}>{children}</AppThemeContext.Provider>;
    const { result } = renderHook(() => useAppTheme(), { wrapper });
    expect(result.current.dark).toBe(true);
    expect(result.current.compact).toBe(true);
    expect(result.current.preset).toBe("dark");
  });
});
