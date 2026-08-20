import { describe, expect, it } from "vitest";
import type { TableColumnType } from "../../types";
import { resolveColumns } from "../resolveColumns";

describe("resolveColumns", () => {
  it("strips search property from columns without valueType", () => {
    const columns: TableColumnType[] = [{ title: "Name", dataIndex: "name", search: true }];
    const result = resolveColumns(columns);
    expect(result[0]).toEqual({ title: "Name", dataIndex: "name" });
    expect("search" in result[0]).toBe(false);
  });

  it("sets hidden=true when hideInTable is true", () => {
    const columns: TableColumnType[] = [{ title: "Hidden", dataIndex: "hidden", hideInTable: true }];
    const result = resolveColumns(columns);
    expect(result[0].hidden).toBe(true);
  });

  it("enhances column when valueType is present", () => {
    const columns: TableColumnType[] = [{ title: "Date", dataIndex: "date", valueType: "date" }];
    const result = resolveColumns(columns);
    expect(result[0].valueType).toBeUndefined();
    expect(result[0].render).toBeDefined();
  });

  it("strips search property from columns with valueType", () => {
    const columns: TableColumnType[] = [{ title: "Status", dataIndex: "status", valueType: "select", search: { label: "Status" } }];
    const result = resolveColumns(columns);
    expect("search" in result[0]).toBe(false);
  });

  it("preserves columns without search or valueType", () => {
    const columns: TableColumnType[] = [{ title: "ID", dataIndex: "id" }];
    const result = resolveColumns(columns);
    expect(result[0]).toEqual({ title: "ID", dataIndex: "id" });
  });

  it("handles multiple columns at once", () => {
    const columns: TableColumnType[] = [
      { title: "Name", dataIndex: "name", search: true },
      { title: "Date", dataIndex: "date", valueType: "date" },
      { title: "ID", dataIndex: "id" },
    ];
    const result = resolveColumns(columns);
    expect(result).toHaveLength(3);
  });
});
