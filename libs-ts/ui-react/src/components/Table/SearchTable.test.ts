import { describe, expect, it } from "vitest";
import { buildSingleSearchNextQuery } from "./SearchTable";

describe("buildSingleSearchNextQuery", () => {
  it("resets pageIndex and merges field value", () => {
    const next = buildSingleSearchNextQuery({ pageIndex: 3, pageSize: 20, sortField: "name" }, "name", "kube");

    expect(next).toEqual({
      pageIndex: 1,
      pageSize: 20,
      sortField: "name",
      name: "kube",
    });
  });
});
