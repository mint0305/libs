import { describe, expect, it } from "vitest";
import { resolvePagination } from "../resolvePagination";

describe("resolvePagination", () => {
  it("returns false when data is undefined", () => {
    expect(resolvePagination(undefined)).toBe(false);
  });

  it("returns false when pageIndex is missing", () => {
    expect(resolvePagination({ content: [], totalElements: 0, pageSize: 10 })).toBe(false);
  });

  it("returns false when pageSize is missing", () => {
    expect(resolvePagination({ content: [], totalElements: 0, pageIndex: 1 })).toBe(false);
  });

  it("returns pagination config with valid data", () => {
    const result = resolvePagination({
      content: [{ id: 1 }],
      totalElements: 50,
      pageIndex: 2,
      pageSize: 10,
    });
    expect(result).not.toBe(false);
    if (result !== false) {
      expect(result.current).toBe(2);
      expect(result.pageSize).toBe(10);
      expect(result.total).toBe(50);
      expect(result.showSizeChanger).toBe(true);
    }
  });

  it("uses default pageSizeOptions when not provided", () => {
    const result = resolvePagination({
      content: [],
      totalElements: 0,
      pageIndex: 1,
      pageSize: 10,
    });
    if (result !== false) {
      expect(result.pageSizeOptions).toEqual(["10", "20", "50", "100"]);
    }
  });

  it("uses custom pageSizeOptions when provided", () => {
    const result = resolvePagination({ content: [], totalElements: 0, pageIndex: 1, pageSize: 5 }, [5, 15, 30]);
    if (result !== false) {
      expect(result.pageSizeOptions).toEqual(["5", "15", "30"]);
    }
  });

  it("defaults totalElements to 0 when not provided", () => {
    const result = resolvePagination({
      content: [],
      pageIndex: 1,
      pageSize: 10,
    } as unknown as Parameters<typeof resolvePagination>[0]);
    if (result !== false) {
      expect(result.total).toBe(0);
    }
  });
});
