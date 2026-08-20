import { describe, expect, it, vi } from "vitest";
import { createSessionQueries, UNAUTHENTICATED_SESSION } from "./session";

describe("UNAUTHENTICATED_SESSION", () => {
  it("has authenticated=false and empty username", () => {
    expect(UNAUTHENTICATED_SESSION.authenticated).toBe(false);
    expect(UNAUTHENTICATED_SESSION.username).toBe("");
  });
});

describe("createSessionQueries", () => {
  const mockApiClient = {
    get: vi.fn(),
    post: vi.fn(),
  };

  const config = {
    apiClient: mockApiClient as any,
    meEndpoint: "v1/me",
    logoutEndpoint: "v1/logout",
    permissionsEndpoint: "v1/permissions/my-codes",
  };

  it("returns all expected query functions", () => {
    const queries = createSessionQueries(config);
    expect(queries.SESSION_QUERY_KEY).toEqual(["v1/me"]);
    expect(queries.fetchCurrentSession).toBeInstanceOf(Function);
    expect(queries.currentSessionQueryOptions).toBeInstanceOf(Function);
    expect(queries.useCurrentSessionQuery).toBeInstanceOf(Function);
    expect(queries.fetchLogout).toBeInstanceOf(Function);
    expect(queries.fetchPermissionCodes).toBeInstanceOf(Function);
    expect(queries.permissionCodesQueryOptions).toBeInstanceOf(Function);
  });

  it("uses default endpoints when not specified", () => {
    const queries = createSessionQueries({ apiClient: mockApiClient as any });
    expect(queries.SESSION_QUERY_KEY).toEqual(["v1/me"]);
  });

  describe("fetchCurrentSession", () => {
    it("returns session from API response", async () => {
      const queries = createSessionQueries(config);
      mockApiClient.get.mockResolvedValue({
        authenticated: true,
        name: "Alice",
        siteCode: "SH",
        siteLabel: "Shanghai",
      });

      const session = await queries.fetchCurrentSession();
      expect(session).toEqual({
        authenticated: true,
        username: "Alice",
        siteCode: "SH",
        siteLabel: "Shanghai",
      });
    });

    it("falls back to email when name is absent", async () => {
      const queries = createSessionQueries(config);
      mockApiClient.get.mockResolvedValue({ authenticated: true, email: "alice@example.com" });

      const session = await queries.fetchCurrentSession();
      expect(session.username).toBe("alice@example.com");
    });

    it("returns UNAUTHENTICATED_SESSION on 401", async () => {
      const queries = createSessionQueries(config);
      mockApiClient.get.mockRejectedValue({ response: { status: 401 } });

      const session = await queries.fetchCurrentSession();
      expect(session).toEqual(UNAUTHENTICATED_SESSION);
    });

    it("rethrows non-401 errors", async () => {
      const queries = createSessionQueries(config);
      const err = { response: { status: 500 } };
      mockApiClient.get.mockRejectedValue(err);

      await expect(queries.fetchCurrentSession()).rejects.toEqual(err);
    });
  });

  describe("fetchLogout", () => {
    it("calls POST on logout endpoint", () => {
      const queries = createSessionQueries(config);
      queries.fetchLogout();
      expect(mockApiClient.post).toHaveBeenCalledWith("v1/logout");
    });
  });

  describe("permissionCodesQueryOptions", () => {
    it("returns empty array when no username", async () => {
      const queries = createSessionQueries(config);
      const opts = queries.permissionCodesQueryOptions(undefined);
      const result = await opts.queryFn!({} as any);
      expect(result).toEqual([]);
    });

    it("fetches permissions when username provided", async () => {
      const queries = createSessionQueries(config);
      mockApiClient.get.mockResolvedValue(["read", "write"]);
      const opts = queries.permissionCodesQueryOptions("alice");
      const result = await opts.queryFn!({} as any);
      expect(result).toEqual(["read", "write"]);
      expect(mockApiClient.get).toHaveBeenCalledWith("v1/permissions/my-codes");
    });
  });
});
