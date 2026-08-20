import { act, renderHook } from "@testing-library/react";
import type { Key } from "react";
import { describe, expect, it, vi } from "vitest";
import { useSingleRowSelect } from "./useSingleRowSelect";

describe("useSingleRowSelect", () => {
  it("returns undefined rowSelection when selectMode is single (default)", () => {
    const { result } = renderHook(() => useSingleRowSelect({}));

    expect(result.current.rowSelection).toBeUndefined();
  });

  it("returns rowSelection object for multiple mode", () => {
    const { result } = renderHook(() =>
      useSingleRowSelect({
        selectMode: "multiple",
        onSelectChange: vi.fn(),
      }),
    );

    expect(result.current.rowSelection).toBeDefined();
    expect(result.current.rowSelection).toHaveProperty("type", "checkbox");
    expect(result.current.rowSelection).toHaveProperty("selectedRowKeys");
  });

  it("updates selectedRowKeys on selection change", () => {
    const onSelectChange = vi.fn();
    const { result } = renderHook(() =>
      useSingleRowSelect({
        selectMode: "multiple",
        onSelectChange,
      }),
    );

    act(() => {
      result.current.rowSelection?.onChange?.([1, 2], [{ id: 1 }, { id: 2 }], { type: "multiple" });
    });

    expect(result.current.rowSelection?.selectedRowKeys).toEqual([1, 2]);
  });

  it("calls onSelectChange callback", () => {
    const onSelectChange = vi.fn();
    const records = [{ id: 1 }, { id: 2 }];

    const { result } = renderHook(() =>
      useSingleRowSelect({
        selectMode: "multiple",
        onSelectChange,
      }),
    );

    act(() => {
      result.current.rowSelection?.onChange?.([1, 2], records, { type: "multiple" });
    });

    expect(onSelectChange).toHaveBeenCalledWith(records);
  });

  it("syncs with propSelectedRowKeys", () => {
    const onSelectChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ selectedRowKeys }) =>
        useSingleRowSelect({
          selectMode: "multiple",
          selectedRowKeys,
          onSelectChange,
        }),
      { initialProps: { selectedRowKeys: [1] as Key[] } },
    );

    expect(result.current.rowSelection?.selectedRowKeys).toEqual([1]);

    rerender({ selectedRowKeys: [1, 2] as Key[] });

    expect(result.current.rowSelection?.selectedRowKeys).toEqual([1, 2]);
  });
});
