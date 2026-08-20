import { AssistantStore } from "@ai-copilot/core";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useAssistant } from "./useAssistant";

describe("useAssistant", () => {
  const config = {
    appId: "test-app",
    userId: "test-user",
    apiUrl: "http://api.test",
  };

  it("should sync state with store", () => {
    const store = new AssistantStore(config);
    const { result } = renderHook(() => useAssistant(store));

    expect(result.current.open).toBe(false);

    act(() => {
      store.open();
    });

    expect(result.current.open).toBe(true);
  });
});
