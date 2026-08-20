import { describe, expect, it } from "vitest";
import { createQueryClient } from "./query";

describe("createQueryClient", () => {
  it("instantiates a runtime QueryClient", () => {
    const client = createQueryClient();
    expect(client).toBeDefined();
    expect(typeof client.getDefaultOptions).toBe("function");
  });

  it("creates QueryClient with default preset", () => {
    const client = createQueryClient();
    const defaults = client.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(5 * 60 * 1000);
    expect(defaults.queries?.gcTime).toBe(10 * 60 * 1000);
    expect(defaults.queries?.retry).toBe(0);
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaults.queries?.refetchOnMount).toBe(true);
    expect(defaults.queries?.refetchOnReconnect).toBe(true);
    expect(defaults.mutations?.retry).toBe(0);
  });

  it("merges custom preset with defaults", () => {
    const client = createQueryClient({ staleTime: 0, gcTime: 0, retry: false });
    const defaults = client.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(0);
    expect(defaults.queries?.gcTime).toBe(0);
    expect(defaults.queries?.retry).toBe(false);
    expect(defaults.mutations?.retry).toBe(false);
    // Unchanged defaults
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
  });
});
