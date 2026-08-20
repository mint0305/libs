import { describe, expect, it, vi } from "vitest";
import { AssistantStore } from "./store";

describe("AssistantStore", () => {
  const config = {
    appId: "test-app",
    userId: "test-user",
    apiUrl: "http://api.test",
  };

  it("should initialize with state", () => {
    const store = new AssistantStore(config);
    expect(store.getState().messages).toEqual([]);
    expect(store.getState().loading).toBe(false);
    expect(store.getState().open).toBe(false);
  });

  it("should update state with setState", () => {
    const store = new AssistantStore(config);
    store.setState({ loading: true });
    expect(store.getState().loading).toBe(true);
  });

  it("should notify listeners on state change", () => {
    const store = new AssistantStore(config);
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState({ open: true });
    expect(listener).toHaveBeenCalled();
  });

  it("should allow unsubscribing", () => {
    const store = new AssistantStore(config);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.setState({ open: true });
    expect(listener).not.toHaveBeenCalled();
  });
});
