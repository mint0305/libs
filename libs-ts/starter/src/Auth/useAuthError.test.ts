import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authErrorBus } from "./EventBus";
import { useAuthError } from "./useAuthError";

describe("useAuthError", () => {
  const navigate = vi.fn();
  const onClearSession = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    navigate.mockReset();
    onClearSession.mockReset();
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
  });

  it("navigates to login on auth-error", () => {
    renderHook(() =>
      useAuthError({
        navigate,
        location: { pathname: "/dashboard" },
        onClearSession,
      }),
    );

    act(() => {
      authErrorBus.emit("auth-error");
    });

    expect(onClearSession).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({
      to: "/login",
      search: { redirect: "/dashboard" },
      replace: true,
    });
  });

  it("does nothing when already on login page", () => {
    renderHook(() =>
      useAuthError({
        navigate,
        location: { pathname: "/login" },
        onClearSession,
      }),
    );

    act(() => {
      authErrorBus.emit("auth-error");
    });

    expect(navigate).not.toHaveBeenCalled();
    expect(onClearSession).not.toHaveBeenCalled();
  });
});
