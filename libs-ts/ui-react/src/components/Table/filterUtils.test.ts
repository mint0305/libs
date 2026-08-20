import { describe, expect, it } from "vitest";
import { antdFiltersToFilters, formToFilters, getDefaultFilterOps } from "./filterUtils";

describe("formToFilters", () => {
  it("converts text field to contains filter", () => {
    const result = formToFilters({ name: "api" }, { name: { valueType: "text" } });
    expect(result).toEqual([{ field: "name", op: "contains", value: "api" }]);
  });

  it("converts select field to eq filter", () => {
    const result = formToFilters({ status: "active" }, { status: { valueType: "select" } });
    expect(result).toEqual([{ field: "status", op: "eq", value: "active" }]);
  });

  it("converts dateRange to between filter with startValue/endValue", () => {
    const result = formToFilters({ dateRange: ["2026-01-01", "2026-12-31"] }, { dateRange: { valueType: "dateRange" } });
    expect(result).toEqual([{ field: "dateRange", op: "between", startValue: "2026-01-01", endValue: "2026-12-31" }]);
  });

  it("converts number field to eq filter", () => {
    const result = formToFilters({ amount: 100 }, { amount: { valueType: "number" } });
    expect(result).toEqual([{ field: "amount", op: "eq", value: 100 }]);
  });

  it("skips empty string values", () => {
    const result = formToFilters({ name: "" }, { name: { valueType: "text" } });
    expect(result).toEqual([]);
  });

  it("skips null and undefined values", () => {
    const result = formToFilters({ name: null, status: undefined }, { name: { valueType: "text" }, status: { valueType: "select" } });
    expect(result).toEqual([]);
  });

  it("handles multiple fields at once", () => {
    const result = formToFilters(
      { name: "api", status: "active", count: 5 },
      { name: { valueType: "text" }, status: { valueType: "select" }, count: { valueType: "number" } },
    );
    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ field: "name", op: "contains", value: "api" });
    expect(result[1]).toEqual({ field: "status", op: "eq", value: "active" });
    expect(result[2]).toEqual({ field: "count", op: "eq", value: 5 });
  });
});

describe("antdFiltersToFilters", () => {
  it("converts select filter (array of values) to in filter", () => {
    const result = antdFiltersToFilters({ status: ["active", "pending"] }, { status: { filterType: "select" } });
    expect(result).toEqual([{ field: "status", op: "in", values: ["active", "pending"] }]);
  });

  it("converts single select to eq filter", () => {
    const result = antdFiltersToFilters({ status: ["active"] }, { status: { filterType: "select" } });
    expect(result).toEqual([{ field: "status", op: "eq", value: "active" }]);
  });

  it("converts search filter with operator", () => {
    const result = antdFiltersToFilters({ name: { op: "contains", value: "api" } }, { name: { filterType: "search" } });
    expect(result).toEqual([{ field: "name", op: "contains", value: "api" }]);
  });

  it("converts number range filter to between", () => {
    const result = antdFiltersToFilters({ amount: { startValue: 10, endValue: 100 } }, { amount: { filterType: "numberRange" } });
    expect(result).toEqual([{ field: "amount", op: "between", startValue: 10, endValue: 100 }]);
  });

  it("skips null filter values", () => {
    const result = antdFiltersToFilters({ name: null }, { name: { filterType: "search" } });
    expect(result).toEqual([]);
  });

  it("skips empty array filter values", () => {
    const result = antdFiltersToFilters({ status: [] }, { status: { filterType: "select" } });
    expect(result).toEqual([]);
  });
});

describe("getDefaultFilterOps", () => {
  it("returns eq and in for select type", () => {
    expect(getDefaultFilterOps("select")).toEqual(["eq", "in"]);
  });

  it("returns contains and eq for search type", () => {
    expect(getDefaultFilterOps("search")).toEqual(["contains", "eq"]);
  });

  it("returns eq, between, ge, le for date type", () => {
    expect(getDefaultFilterOps("date")).toEqual(["eq", "between", "ge", "le"]);
  });

  it("returns between for dateRange type", () => {
    expect(getDefaultFilterOps("dateRange")).toEqual(["between"]);
  });

  it("returns eq, between, ge, le for number type", () => {
    expect(getDefaultFilterOps("number")).toEqual(["eq", "between", "ge", "le"]);
  });

  it("returns between for numberRange type", () => {
    expect(getDefaultFilterOps("numberRange")).toEqual(["between"]);
  });
});
