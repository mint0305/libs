import { describe, expect, it } from "vitest";
import { toTableQuery } from "./useTableParamsChange";

describe("toTableQuery", () => {
  it("maps antd table change payload to query contract", () => {
    const result = toTableQuery(
      {
        current: 2,
        pageSize: 20,
      },
      { status: ["Running"] },
      { field: "name", order: "ascend" },
    );

    expect(result).toEqual({
      pageIndex: 2,
      pageSize: 20,
      sortField: "name",
      sortOrder: "asc",
      filters: { status: ["Running"] },
    });
  });
});
