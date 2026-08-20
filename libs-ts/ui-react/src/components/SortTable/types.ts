import type { AnyObject } from "@libs/utilities";
import type { TableColumnType, TableProps } from "../Table/types";

type DragSortMode = "row" | "handler";

export interface SortTableProps extends Omit<TableProps, "columns" | "query" | "data" | "onQueryChange"> {
  dataSource?: AnyObject[];
  /** 拖拽排序模式：'row' 整行拖拽，'handler' 手柄列拖拽，默认为 'row' */
  dragSortMode?: DragSortMode;
  /** 手柄列的 dataIndex，仅在 dragSortMode='handler' 时生效 */
  dragSortKey?: string;
  /** 拖拽结束回调 */
  onDragSortEnd?: (beforeIndex: number, afterIndex: number, newDataSource: unknown[]) => void;
  columns: TableColumnType[];
}
