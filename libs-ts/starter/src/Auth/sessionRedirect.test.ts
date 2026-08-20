import { describe, expect, it } from "vitest";
import { buildLoginRedirectSearch, buildReturnToPath, normalizeRedirectPath, resolvePostLoginPath } from "./sessionRedirect";

describe("normalizeRedirectPath", () => {
  it("returns undefined for empty string", () => {
    expect(normalizeRedirectPath("")).toBeUndefined();
  });

  it("returns undefined for non-absolute paths", () => {
    expect(normalizeRedirectPath("home")).toBeUndefined();
  });

  it("returns undefined for protocol-relative paths", () => {
    expect(normalizeRedirectPath("//evil.com")).toBeUndefined();
  });

  it("returns undefined for login path", () => {
    expect(normalizeRedirectPath("/login")).toBeUndefined();
    expect(normalizeRedirectPath("/login?foo=bar")).toBeUndefined();
    expect(normalizeRedirectPath("/login#section")).toBeUndefined();
  });

  it("returns valid paths unchanged", () => {
    expect(normalizeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(normalizeRedirectPath("/settings/profile")).toBe("/settings/profile");
  });
});

describe("resolvePostLoginPath", () => {
  it("returns fallback for invalid candidate", () => {
    expect(resolvePostLoginPath("/login")).toBe("/");
    expect(resolvePostLoginPath("", "/home")).toBe("/home");
  });

  it("returns valid candidate", () => {
    expect(resolvePostLoginPath("/dashboard")).toBe("/dashboard");
  });
});

describe("buildReturnToPath", () => {
  it("concatenates pathname, search, and hash", () => {
    expect(buildReturnToPath({ pathname: "/settings", search: "?tab=profile", hash: "#security" })).toBe("/settings?tab=profile#security");
  });

  it("handles missing search and hash", () => {
    expect(buildReturnToPath({ pathname: "/home" })).toBe("/home");
  });

  it("supports searchStr alias", () => {
    expect(buildReturnToPath({ pathname: "/home", searchStr: "?q=1" })).toBe("/home?q=1");
  });

  it("ignores non-string search (TanStack Router parsed object) and falls back to searchStr", () => {
    expect(buildReturnToPath({ pathname: "/home", search: { tab: "profile" } as unknown as string, searchStr: "?tab=profile" })).toBe("/home?tab=profile");
  });

  it("ignores non-string search when searchStr is absent", () => {
    expect(buildReturnToPath({ pathname: "/home", search: { tab: "profile" } as unknown as string })).toBe("/home");
  });
});

describe("buildLoginRedirectSearch", () => {
  it("returns redirect search for valid path", () => {
    expect(buildLoginRedirectSearch({ pathname: "/dashboard" })).toEqual({ redirect: "/dashboard" });
  });

  it("returns undefined for login path", () => {
    expect(buildLoginRedirectSearch({ pathname: "/login" })).toBeUndefined();
  });
});
