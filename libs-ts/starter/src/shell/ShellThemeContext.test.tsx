import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ShellThemeProvider, useShellTheme } from "./ShellThemeContext";

describe("useShellTheme", () => {
  it("returns fallback values when outside provider", () => {
    const { result } = renderHook(() => useShellTheme());
    expect(result.current.dark).toBe(false);
    expect(result.current.compact).toBe(false);
    expect(() => result.current.toggleCompact()).not.toThrow();
  });

  it("returns provided values when inside ShellThemeProvider", () => {
    const toggleCompact = vi.fn();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShellThemeProvider value={{ dark: true, compact: true, toggleCompact }}>{children}</ShellThemeProvider>
    );
    const { result } = renderHook(() => useShellTheme(), { wrapper });
    expect(result.current.dark).toBe(true);
    expect(result.current.compact).toBe(true);
    expect(result.current.toggleCompact).toBe(toggleCompact);
  });
});
