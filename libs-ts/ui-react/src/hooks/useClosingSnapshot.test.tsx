import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { describe, expect, it } from "vitest";
import { useClosingSnapshot } from "./useClosingSnapshot";

describe("useClosingSnapshot", () => {
  it("stays stable when liveValue object identity changes while open", async () => {
    let renderCount = 0;
    const ReRenderHarness = () => {
      renderCount += 1;
      if (renderCount > 20) {
        throw new Error("render-loop-detected");
      }

      const [tick, setTick] = useState(0);

      useEffect(() => {
        setTick(1);
      }, []);

      const { displayValue } = useClosingSnapshot(true, { label: `tick-${tick}` });

      return <div data-testid="label">{displayValue.label}</div>;
    };

    render(<ReRenderHarness />);

    await waitFor(() => {
      expect(screen.getByTestId("label").textContent).toBe("tick-1");
    });
    expect(renderCount).toBeLessThanOrEqual(20);
  });

  it("returns live value while open", () => {
    const { result, rerender } = renderHook(({ open, liveValue }: { open: boolean; liveValue: string }) => useClosingSnapshot(open, liveValue), {
      initialProps: { open: true, liveValue: "first" },
    });

    expect(result.current.displayValue).toBe("first");
    expect(result.current.isClosing).toBe(false);

    rerender({ open: true, liveValue: "second" });

    expect(result.current.displayValue).toBe("second");
    expect(result.current.isClosing).toBe(false);
  });

  it("returns snapshot value after closing begins", () => {
    const { result, rerender } = renderHook(({ open, liveValue }: { open: boolean; liveValue: string }) => useClosingSnapshot(open, liveValue), {
      initialProps: { open: true, liveValue: "snapshot-val" },
    });

    // Transition from open to closed
    rerender({ open: false, liveValue: "new-val" });

    expect(result.current.isClosing).toBe(true);
    expect(result.current.displayValue).toBe("snapshot-val");
  });

  it("clears isClosing after completeCloseTransition", () => {
    const { result, rerender } = renderHook(({ open, liveValue }: { open: boolean; liveValue: string }) => useClosingSnapshot(open, liveValue), {
      initialProps: { open: true, liveValue: "before-close" },
    });

    // Close to trigger snapshot
    rerender({ open: false, liveValue: "after-close" });
    expect(result.current.isClosing).toBe(true);

    // Complete the transition
    act(() => {
      result.current.completeCloseTransition();
    });

    expect(result.current.isClosing).toBe(false);
    expect(result.current.displayValue).toBe("after-close");
  });
});
