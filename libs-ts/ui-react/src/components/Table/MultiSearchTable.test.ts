import { describe, expect, it } from "vitest";
import { buildMultiSearchNextQuery } from "./MultiSearchTable";

describe("buildMultiSearchNextQuery", () => {
  it("merges form values and resets pageIndex", () => {
    const next = buildMultiSearchNextQuery({ pageIndex: 4, pageSize: 50, sortField: "name" }, { name: "api", status: "active" });

    expect(next).toEqual({
      pageIndex: 1,
      pageSize: 50,
      sortField: "name",
      name: "api",
      status: "active",
    });
  });

  it("produces filters array when columnMeta is provided", () => {
    const next = buildMultiSearchNextQuery(
      { pageIndex: 4, pageSize: 50, sortField: "name" },
      { name: "api", status: "active" },
      { name: { valueType: "text" }, status: { valueType: "select" } },
    );

    expect(next.filters).toEqual([
      { field: "name", op: "contains", value: "api" },
      { field: "status", op: "eq", value: "active" },
    ]);
  });

  it("produces no filters when no columnMeta provided (backward compat)", () => {
    const next = buildMultiSearchNextQuery({ pageIndex: 1, pageSize: 20 }, { name: "test" });

    expect(next.filters).toBeUndefined();
  });
});
