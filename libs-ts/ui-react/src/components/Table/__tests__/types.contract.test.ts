import { describe, expect, expectTypeOf, it } from "vitest";
import type { FilterCondition, FilterOp, TableDataSource, TableQuery, TableSearchRequest } from "../types";

describe("table contract types", () => {
  it("exposes query and data contracts", () => {
    expectTypeOf<TableQuery>().toMatchTypeOf<{ pageIndex: number; pageSize: number }>();
    expectTypeOf<TableDataSource<{ id: string }>>().toMatchTypeOf<{
      content: { id: string }[];
      totalElements: number;
      pageIndex?: number;
      pageSize?: number;
    }>();
    expect(true).toBe(true);
  });

  it("TableQuery has optional fields", () => {
    const query: TableQuery = { pageIndex: 1, pageSize: 10 };
    expect(query.sortField).toBeUndefined();
    expect(query.sortOrder).toBeUndefined();
    expect(query.filters).toBeUndefined();
  });

  it("TableDataSource structure", () => {
    const data: TableDataSource<{ id: number }> = {
      content: [{ id: 1 }, { id: 2 }],
      totalElements: 2,
      pageIndex: 1,
      pageSize: 10,
    };
    expect(data.content.length).toBe(2);
    expect(data.totalElements).toBe(2);
    expect(data.pageIndex).toBe(1);
    expect(data.pageSize).toBe(10);
  });

  it("TableQuery accepts valid sortOrder values", () => {
    const queryAsc: TableQuery = { pageIndex: 1, pageSize: 10, sortOrder: "asc" };
    const queryDesc: TableQuery = { pageIndex: 1, pageSize: 10, sortOrder: "desc" };
    expect(queryAsc.sortOrder).toBe("asc");
    expect(queryDesc.sortOrder).toBe("desc");
  });
});

describe("filter contract types", () => {
  it("FilterOp includes all operators", () => {
    const ops: FilterOp[] = ["eq", "ne", "contains", "between", "in", "ge", "le", "isNull", "isNotNull"];
    expect(ops).toHaveLength(9);
  });

  it("FilterCondition with value", () => {
    const cond: FilterCondition = { field: "name", op: "eq", value: "test" };
    expect(cond.field).toBe("name");
    expect(cond.op).toBe("eq");
    expect(cond.value).toBe("test");
  });

  it("FilterCondition with between", () => {
    const cond: FilterCondition = { field: "amount", op: "between", startValue: 10, endValue: 100 };
    expect(cond.op).toBe("between");
    expect(cond.startValue).toBe(10);
    expect(cond.endValue).toBe(100);
  });

  it("FilterCondition with in", () => {
    const cond: FilterCondition = { field: "status", op: "in", values: ["a", "b"] };
    expect(cond.op).toBe("in");
    expect(cond.values).toEqual(["a", "b"]);
  });

  it("TableSearchRequest structure", () => {
    const req: TableSearchRequest = {
      pageIndex: 1,
      pageSize: 20,
      sortField: "name",
      sortOrder: "desc",
      filters: [{ field: "name", op: "contains", value: "test" }],
    };
    expect(req.pageIndex).toBe(1);
    expect(req.filters).toHaveLength(1);
  });
});
