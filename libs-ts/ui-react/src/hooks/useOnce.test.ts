import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useOnce } from "./useOnce";

describe("useOnce", () => {
  it("executes callback on first render", () => {
    const callback = vi.fn();
    renderHook(() => useOnce(callback));
    expect(callback).toHaveBeenCalledOnce();
  });

  it("does not execute callback on re-render", () => {
    const callback = vi.fn();
    const { rerender } = renderHook(() => useOnce(callback));
    rerender();
    rerender();
    rerender();
    expect(callback).toHaveBeenCalledOnce();
  });

  it("does not re-execute when callback reference changes", () => {
    const callback1 = vi.fn();
    const callback2 = vi.fn();
    const { rerender } = renderHook(({ cb }) => useOnce(cb), {
      initialProps: { cb: callback1 },
    });
    expect(callback1).toHaveBeenCalledOnce();
    rerender({ cb: callback2 });
    expect(callback1).toHaveBeenCalledOnce();
    expect(callback2).not.toHaveBeenCalled();
  });
});
