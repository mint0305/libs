import { describe, expect, it } from "vitest";
import { z } from "zod";
import { tableSearchSchema } from "./tableSearchSchema";

describe("tableSearchSchema", () => {
  it("adds default pagination and sorting fields", () => {
    const schema = tableSearchSchema({});
    const result = schema.parse({});

    expect(result.pageIndex).toBe(1);
    expect(result.pageSize).toBe(20);
    expect(result.sortField).toBeUndefined();
    expect(result.sortOrder).toBeUndefined();
  });

  it("includes user-defined business fields", () => {
    const schema = tableSearchSchema({
      site: z.string().default(""),
      date: z.string().default(""),
    });

    const result = schema.parse({});

    expect(result.site).toBe("");
    expect(result.date).toBe("");
    expect(result.pageIndex).toBe(1);
    expect(result.pageSize).toBe(20);
  });

  it("accepts valid pagination and sorting values", () => {
    const schema = tableSearchSchema({
      keyword: z.string().default(""),
    });

    const result = schema.parse({
      pageIndex: 3,
      pageSize: 50,
      sortField: "name",
      sortOrder: "desc",
      keyword: "test",
    });

    expect(result).toEqual({
      pageIndex: 3,
      pageSize: 50,
      sortField: "name",
      sortOrder: "desc",
      keyword: "test",
    });
  });

  it("rejects invalid sortOrder", () => {
    const schema = tableSearchSchema({});
    expect(() => schema.parse({ sortOrder: "invalid" })).toThrow();
  });
});

import { tableFilterSchema } from "./tableSearchSchema";

describe("tableFilterSchema", () => {
  it("validates a valid filter condition array", () => {
    const schema = tableFilterSchema({
      name: { type: "text", ops: ["contains", "eq"] },
      status: { type: "select", ops: ["eq", "in"] },
    });

    const result = schema.parse([
      { field: "name", op: "contains", value: "test" },
      { field: "status", op: "eq", value: "active" },
    ]);

    expect(result).toHaveLength(2);
  });

  it("rejects unknown field", () => {
    const schema = tableFilterSchema({
      name: { type: "text", ops: ["contains"] },
    });

    expect(() => schema.parse([{ field: "unknown", op: "eq", value: "test" }])).toThrow();
  });

  it("rejects disallowed operator for field", () => {
    const schema = tableFilterSchema({
      name: { type: "text", ops: ["contains"] },
    });

    expect(() => schema.parse([{ field: "name", op: "between", startValue: 1, endValue: 10 }])).toThrow();
  });

  it("accepts empty filter array", () => {
    const schema = tableFilterSchema({
      name: { type: "text", ops: ["contains"] },
    });

    const result = schema.parse([]);
    expect(result).toEqual([]);
  });

  it("validates between requires startValue and endValue", () => {
    const schema = tableFilterSchema({
      amount: { type: "number", ops: ["between"] },
    });

    const result = schema.parse([{ field: "amount", op: "between", startValue: 10, endValue: 100 }]);

    expect(result[0].startValue).toBe(10);
    expect(result[0].endValue).toBe(100);
  });
});
