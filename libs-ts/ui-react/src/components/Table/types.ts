import type { AnyObject } from "@libs/utilities";
import type { TableColumnType as AntTableColumnType, TableProps as AntTableProps } from "antd";
import type { Key, ReactNode, RefObject } from "react";
import type { CardProps } from "../Card";
import type { FormFieldType } from "../Form/types";

export type DataType = AnyObject;

export interface ListPagedResponse<T = unknown> {
  content: T[];
  totalElements: number;
}

export interface TableQuery {
  pageIndex: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: "asc" | "desc";
  filters?: FilterCondition[];
}

// --- Unified Filter Schema ---

export type FilterOp = "eq" | "ne" | "contains" | "between" | "in" | "ge" | "le" | "isNull" | "isNotNull";

export interface FilterCondition {
  field: string;
  op: FilterOp;
  value?: unknown;
  values?: unknown[];
  startValue?: unknown;
  endValue?: unknown;
}

export interface TableSearchRequest {
  pageIndex: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: "asc" | "desc";
  filters: FilterCondition[];
}

export type FilterType = "select" | "search" | "date" | "dateRange" | "number" | "numberRange";

export interface TableDataSource<T = unknown> {
  content: T[];
  totalElements: number;
  pageIndex?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: "asc" | "desc";
}

export type TablePaginationType = AntTableProps["pagination"];

export interface TableActionType {
  reload: () => void;
}

export interface SearchConfig {
  label?: string;
  placeholder?: string | [string, string];
  valueType?: "text" | "select" | "date" | "dateRange" | "number";
  options?: Array<{ label: string; value: unknown }>;
  [key: string]: unknown;
}

export type ValueEnum = Record<
  string | number,
  | string
  | {
      text: string;
      label?: string;
      status?: string;
      color?: string;
      [key: string]: unknown;
    }
>;

export type TableColumnType<T = AnyObject> = AntTableColumnType<T> & {
  search?: boolean | SearchConfig;
  valueType?: FormFieldType;
  valueEnum?: ValueEnum | ((record?: T) => ValueEnum);
  columnEmptyText?: ReactNode;
  required?: boolean;
  hideInTable?: boolean;
  inputRender?: (record?: T) => ReactNode;
  filterType?: FilterType;
  filterOps?: FilterOp[];
  filterOptions?: Array<{ label: string; value: unknown }>;
};

export type SearchParam<T = AnyObject> = Partial<T> & Partial<TableQuery>;

export type ListPagedFunction<T extends DataType = DataType> = (params: SearchParam<T>) => Promise<ListPagedResponse<T>>;
export type TableChangeHandler<T = AnyObject> = (query: TableQuery & Partial<T>) => void;

type BaseAntTableProps<T = AnyObject> = Pick<
  AntTableProps<T>,
  "scroll" | "size" | "locale" | "expandable" | "components" | "summary" | "sticky" | "tableLayout" | "pagination" | "className" | "style"
>;

type TableLayoutProps = {
  cardProps?: Omit<CardProps, "title" | "extra">;
  title?: CardProps["title"];
  extra?: CardProps["extra"];
  wrapCard?: boolean;
};

type TableCommonBehaviorProps<T = AnyObject> = {
  rowKey?: string | ((record: T, index?: number) => Key);
  columns: TableColumnType<T>[];
  actionRef?: RefObject<TableActionType | undefined>;
  hideHeader?: boolean;
  loading?: boolean;
  pageSizeOptions?: number[];
  columnEmptyText?: ReactNode;
  selectMode?: "single" | "multiple";
  selectedRowKeys?: Key[];
  onSelectChange?: (records: T[]) => void;
  onRow?: AntTableProps<T>["onRow"];
  tableId?: string;
  compact?: boolean;
};

export type ControlledTableBehaviorProps<T = AnyObject> = {
  data: TableDataSource<T>;
  onChange: TableChangeHandler<T>;
  dataSource?: never;
};

export type StaticTableBehaviorProps<T = AnyObject> = {
  dataSource: T[];
  data?: never;
  onChange?: TableChangeHandler<T>;
};

export type TableProps<T = AnyObject> = BaseAntTableProps<T> &
  TableLayoutProps &
  TableCommonBehaviorProps<T> &
  (ControlledTableBehaviorProps<T> | StaticTableBehaviorProps<T>);

export type SearchableTableProps<T = AnyObject> = BaseAntTableProps<T> & TableLayoutProps & TableCommonBehaviorProps<T> & ControlledTableBehaviorProps<T>;

export type SingleSearchTableProps<T = AnyObject> = SearchableTableProps<T> & {
  searchField?: keyof T;
  searchSchema?: Array<{
    field: keyof T;
    label?: string;
    placeholder?: string;
  }>;
};

export type MultiSearchTableProps<T = AnyObject> = Omit<SearchableTableProps<T>, "extra"> & {
  searchValues?: Record<string, unknown>;
  toolbar?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
};

export type ColumnFilterTableProps<T = AnyObject> = Omit<SearchableTableProps<T>, "extra"> & {
  toolbar?: ReactNode;
};
