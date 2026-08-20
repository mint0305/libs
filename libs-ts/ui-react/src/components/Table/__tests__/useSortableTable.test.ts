import type { DragEndEvent } from "@dnd-kit/core";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSortableTable } from "../useSortableTable";

describe("useSortableTable", () => {
  const dataSource = [
    { id: "1", name: "Alice" },
    { id: "2", name: "Bob" },
    { id: "3", name: "Charlie" },
  ];

  describe("rowKeys", () => {
    it("computes row keys from string rowKey", () => {
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: "id" }));
      expect(result.current.rowKeys).toEqual(["1", "2", "3"]);
    });

    it("computes row keys from function rowKey", () => {
      const { result } = renderHook(() =>
        useSortableTable({
          dataSource,
          rowKey: (record: unknown) => `row-${(record as { id: string }).id}`,
        }),
      );
      expect(result.current.rowKeys).toEqual(["row-1", "row-2", "row-3"]);
    });

    it("falls back to index when rowKey is undefined", () => {
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: undefined }));
      expect(result.current.rowKeys).toEqual(["0", "1", "2"]);
    });
  });

  describe("handleDragEnd", () => {
    it("calls onDragSortEnd with correct indices", () => {
      const onDragSortEnd = vi.fn();
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: "id", onDragSortEnd }));

      const event = {
        active: { id: "1", data: { current: undefined } },
        over: { id: "3", data: { current: undefined } },
        collisions: null,
        delta: { x: 0, y: 0 },
        activatorEvent: null,
      } as unknown as DragEndEvent;

      act(() => {
        result.current.handleDragEnd(event);
      });

      expect(onDragSortEnd).toHaveBeenCalledOnce();
      expect(onDragSortEnd).toHaveBeenCalledWith(0, 2, expect.any(Array));
    });

    it("does not call onDragSortEnd when active and over are the same", () => {
      const onDragSortEnd = vi.fn();
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: "id", onDragSortEnd }));

      const event = {
        active: { id: "1", data: { current: undefined } },
        over: { id: "1", data: { current: undefined } },
        collisions: null,
        delta: { x: 0, y: 0 },
        activatorEvent: null,
      } as unknown as DragEndEvent;

      act(() => {
        result.current.handleDragEnd(event);
      });

      expect(onDragSortEnd).not.toHaveBeenCalled();
    });

    it("does not call onDragSortEnd when over is null", () => {
      const onDragSortEnd = vi.fn();
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: "id", onDragSortEnd }));

      const event = {
        active: { id: "1", data: { current: undefined } },
        over: null,
        collisions: null,
        delta: { x: 0, y: 0 },
        activatorEvent: null,
      } as unknown as DragEndEvent;

      act(() => {
        result.current.handleDragEnd(event);
      });

      expect(onDragSortEnd).not.toHaveBeenCalled();
    });

    it("returns reordered array in onDragSortEnd callback", () => {
      const onDragSortEnd = vi.fn();
      const { result } = renderHook(() => useSortableTable({ dataSource, rowKey: "id", onDragSortEnd }));

      const event = {
        active: { id: "1", data: { current: undefined } },
        over: { id: "2", data: { current: undefined } },
        collisions: null,
        delta: { x: 0, y: 0 },
        activatorEvent: null,
      } as unknown as DragEndEvent;

      act(() => {
        result.current.handleDragEnd(event);
      });

      const [, , newData] = onDragSortEnd.mock.calls[0];
      expect(newData[0].id).toBe("2");
      expect(newData[1].id).toBe("1");
      expect(newData[2].id).toBe("3");
    });
  });
});
