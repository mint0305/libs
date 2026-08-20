import { describe, expect, it, vi } from "vitest";

const mockCreateRouter = vi.fn().mockReturnValue({ routeTree: "mock" });

vi.mock("@tanstack/react-router", () => ({
  createRouter: (...args: any[]) => mockCreateRouter(...args),
}));

import { createAppRouter } from "./router";

describe("createAppRouter", () => {
  it("calls createRouter with correct options", () => {
    const routeTree = {} as any;
    const queryClient = {} as any;

    const result = createAppRouter({ routeTree, queryClient });

    expect(mockCreateRouter).toHaveBeenCalledWith(
      expect.objectContaining({
        routeTree,
        context: { queryClient },
        defaultPreload: "intent",
        scrollRestoration: true,
      }),
    );
    expect(result).toEqual({ routeTree: "mock" });
  });
});
