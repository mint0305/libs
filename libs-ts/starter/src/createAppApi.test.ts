import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authErrorBus } from "./Auth/EventBus";
import { createAppApi } from "./createAppApi";

vi.mock("@libs/utilities", () => ({
  createHttpClient: vi.fn((config) => {
    const interceptorHandler = config.on401;
    return {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      instance: {},
      _config: config,
      _simulate401: (error: unknown) => interceptorHandler?.(error),
    };
  }),
}));

describe("createAppApi", () => {
  const queryClient = {
    setQueryData: vi.fn(),
    removeQueries: vi.fn(),
  };
  const onClearSession = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    queryClient.setQueryData.mockReset();
    queryClient.removeQueries.mockReset();
    onClearSession.mockReset();
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
  });

  it("creates HTTP client with given baseURL", () => {
    const api = createAppApi({
      baseURL: "/api/",
      // @ts-expect-error mock
      queryClient,
      sessionQueryKey: ["v1-me"],
    });
    // @ts-expect-error mock internal property
    expect(api._config.baseURL).toBe("/api/");
  });

  it("calls onClearSession and emits auth-error on 401", () => {
    const emitSpy = vi.spyOn(authErrorBus, "emit");
    const api = createAppApi({
      baseURL: "/api/",
      // @ts-expect-error mock
      queryClient,
      sessionQueryKey: ["v1-me"],
      onClearSession,
    });

    // @ts-expect-error mock internal property
    api._simulate401({ config: { url: "/data" }, response: { status: 401 } });

    expect(queryClient.setQueryData).toHaveBeenCalledWith(["v1-me"], { authenticated: false, username: "" });
    expect(queryClient.removeQueries).toHaveBeenCalledWith({ queryKey: ["permission-codes"] });
    expect(emitSpy).toHaveBeenCalledWith("auth-error");
    expect(onClearSession).toHaveBeenCalledTimes(1);

    emitSpy.mockRestore();
  });

  it("skips 401 handling for login path URLs", () => {
    const emitSpy = vi.spyOn(authErrorBus, "emit");
    const api = createAppApi({
      baseURL: "/byproduct-server",
      // @ts-expect-error mock
      queryClient,
      sessionQueryKey: ["v1-me"],
      loginPath: "auth/login",
    });

    // @ts-expect-error mock internal property
    api._simulate401({ config: { url: "auth/login" }, response: { status: 401 } });

    expect(queryClient.setQueryData).not.toHaveBeenCalled();
    expect(emitSpy).not.toHaveBeenCalled();

    emitSpy.mockRestore();
  });
});
