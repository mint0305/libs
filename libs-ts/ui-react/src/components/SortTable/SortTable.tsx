import type React from "react";
import { SortableTableHandler } from "./SortableTableHandler";
import { SortableTableRow } from "./SortableTableRow";
import type { SortTableProps } from "./types";

/**
 * 组合组件：根据 dragSortMode 自动选择使用整行拖拽或手柄列拖拽
 */
export const SortTable: React.FC<SortTableProps> = ({ dragSortMode = "row", dragSortKey, ...props }) => {
  if (dragSortMode === "handler") {
    if (!dragSortKey) {
      throw new Error("dragSortKey is required when dragSortMode is 'handler'");
    }
    return <SortableTableHandler dragSortKey={dragSortKey} {...props} />;
  }

  return <SortableTableRow {...props} />;
};
