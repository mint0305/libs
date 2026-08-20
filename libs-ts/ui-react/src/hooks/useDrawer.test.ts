import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mockConfirm = vi.fn().mockReturnValue({ destroy: vi.fn() });

vi.mock("../adapters/hooks/useConfirmAdapter", () => ({
  useConfirmAdapter: () => mockConfirm,
}));

import { useDrawer } from "./useDrawer";

describe("useDrawer", () => {
  it("returns a confirm function", () => {
    const { result } = renderHook(() => useDrawer());
    expect(typeof result.current).toBe("function");
  });

  it("delegates to confirm adapter with provided props", () => {
    const { result } = renderHook(() => useDrawer());
    result.current({ title: "Delete?", content: "Are you sure?" });
    expect(mockConfirm).toHaveBeenCalledWith({
      title: "Delete?",
      content: "Are you sure?",
    });
  });
});
