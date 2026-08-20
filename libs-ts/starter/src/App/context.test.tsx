import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppContext } from "./context";
import { useApp } from "./hooks";

describe("useApp (App/hooks)", () => {
  it("returns context value from AppContext.Provider", () => {
    const mockMessage = { success: vi.fn() };
    const mockApp = {
      message: mockMessage as any,
      notification: {} as any,
      modal: {} as any,
    };
    const wrapper = ({ children }: { children: ReactNode }) => <AppContext.Provider value={mockApp}>{children}</AppContext.Provider>;
    const { result } = renderHook(() => useApp(), { wrapper });
    expect(result.current.message).toBe(mockApp.message);
  });
});
