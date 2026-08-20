import { describe, expect, it } from "vitest";
import { buildThemeAlgorithms } from "./algorithms";

describe("buildThemeAlgorithms", () => {
  const algorithms = {
    darkAlgorithm: "dark-algo" as const,
    compactAlgorithm: "compact-algo" as const,
  };

  it("returns empty array when both are false", () => {
    expect(buildThemeAlgorithms(false, false, algorithms)).toEqual([]);
  });

  it("includes only darkAlgorithm when dark=true", () => {
    expect(buildThemeAlgorithms(true, false, algorithms)).toEqual(["dark-algo"]);
  });

  it("includes only compactAlgorithm when compact=true", () => {
    expect(buildThemeAlgorithms(false, true, algorithms)).toEqual(["compact-algo"]);
  });

  it("includes both in dark-first order when both are true", () => {
    expect(buildThemeAlgorithms(true, true, algorithms)).toEqual(["dark-algo", "compact-algo"]);
  });
});
