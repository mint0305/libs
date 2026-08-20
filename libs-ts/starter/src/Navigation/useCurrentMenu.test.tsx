import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppMenuContext } from "./AppMenuContext";
import { useCurrentMenu } from "./useCurrentMenu";

describe("useCurrentMenu", () => {
  it("throws when used outside AppMenuProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useCurrentMenu())).toThrow("useCurrentMenu must be used within a AppMenuProvider");
    spy.mockRestore();
  });

  it("returns context value when inside AppMenuProvider", () => {
    const contextValue = { currentMenu: { code: "test-code", title: "Test", path: "/test" } };
    const wrapper = ({ children }: { children: ReactNode }) => <AppMenuContext.Provider value={contextValue}>{children}</AppMenuContext.Provider>;
    const { result } = renderHook(() => useCurrentMenu(), { wrapper });
    expect(result.current.currentMenu?.code).toBe("test-code");
  });
});
