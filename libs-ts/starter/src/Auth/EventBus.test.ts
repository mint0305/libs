import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authErrorBus } from "./EventBus";

describe("authErrorBus", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
  });

  it("calls registered listeners on emit", () => {
    const listener = vi.fn();
    authErrorBus.on("auth-error", listener);
    authErrorBus.emit("auth-error");
    expect(listener).toHaveBeenCalledTimes(1);
    authErrorBus.off("auth-error", listener);
  });

  it("removes listener on off", () => {
    const listener = vi.fn();
    authErrorBus.on("auth-error", listener);
    authErrorBus.off("auth-error", listener);
    authErrorBus.emit("auth-error");
    expect(listener).not.toHaveBeenCalled();
  });

  it("debounces rapid emits", () => {
    const listener = vi.fn();
    authErrorBus.on("auth-error", listener);
    authErrorBus.emit("auth-error");
    authErrorBus.emit("auth-error");
    authErrorBus.emit("auth-error");
    expect(listener).toHaveBeenCalledTimes(1);
    authErrorBus.off("auth-error", listener);
  });

  it("allows emit again after debounce timeout", () => {
    const listener = vi.fn();
    authErrorBus.on("auth-error", listener);
    authErrorBus.emit("auth-error");
    vi.advanceTimersByTime(2100);
    authErrorBus.emit("auth-error");
    expect(listener).toHaveBeenCalledTimes(2);
    authErrorBus.off("auth-error", listener);
  });
});
