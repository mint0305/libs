import type { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import React from "react";

interface UseSortableTableOptions {
  dataSource: readonly unknown[] | unknown[];
  rowKey: string | number | ((record: unknown, index?: number) => React.Key) | undefined;
  onDragSortEnd?: (beforeIndex: number, afterIndex: number, newDataSource: unknown[]) => void;
}

export const useSortableTable = ({ dataSource, rowKey, onDragSortEnd }: UseSortableTableOptions) => {
  // 获取行的 key 值
  const getRowKeyValue = React.useCallback(
    (item: unknown, index: number): string => {
      if (typeof rowKey === "function") {
        return String(rowKey(item, index));
      }
      if (typeof rowKey === "string") {
        return String((item as Record<string, unknown>)[rowKey]);
      }
      if (typeof rowKey === "number") {
        return String((item as Record<number, unknown>)[rowKey]);
      }
      return String((item as { key?: string }).key ?? index);
    },
    [rowKey],
  );

  // 获取所有行的 key 值
  const rowKeys = React.useMemo(() => dataSource.map((item, index) => getRowKeyValue(item, index)), [dataSource, getRowKeyValue]);

  // 处理拖拽结束
  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) {
        return;
      }

      const activeIndex = dataSource.findIndex((item, index) => getRowKeyValue(item, index) === active.id);
      const overIndex = dataSource.findIndex((item, index) => getRowKeyValue(item, index) === over.id);

      if (activeIndex === -1 || overIndex === -1) {
        return;
      }

      // 创建可变数组副本以支持 readonly 数组
      const mutableDataSource = [...dataSource];
      const newData = arrayMove(mutableDataSource, activeIndex, overIndex);
      onDragSortEnd?.(activeIndex, overIndex, newData);
    },
    [dataSource, getRowKeyValue, onDragSortEnd],
  );

  return { rowKeys, handleDragEnd };
};
