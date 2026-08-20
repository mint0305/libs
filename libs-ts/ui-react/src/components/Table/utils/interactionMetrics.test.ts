import { describe, expect, it, vi } from "vitest";
import { measureInteractionCommit } from "./interactionMetrics";

describe("measureInteractionCommit", () => {
  it("executes the action immediately and emits the measured duration", async () => {
    const raf = vi.fn<(cb: FrameRequestCallback) => number>().mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    const emit = vi.fn();
    const now = vi.fn().mockReturnValueOnce(10).mockReturnValueOnce(26);
    const action = vi.fn(() => "done");

    const result = measureInteractionCommit({
      metricName: "table_interaction_commit_ms",
      action,
      now,
      requestAnimationFrameImpl: raf,
      emit,
      meta: { trigger: "pagination" },
    });

    expect(result).toBe("done");
    expect(action).toHaveBeenCalledTimes(1);

    await Promise.resolve();

    expect(emit).toHaveBeenCalledWith({
      name: "table_interaction_commit_ms",
      duration: 16,
      meta: { trigger: "pagination" },
    });
  });
});
