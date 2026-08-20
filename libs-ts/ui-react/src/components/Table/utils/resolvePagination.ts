import type { TableDataSource } from "../types";

type PaginationConfig = {
  current: number;
  pageSize: number;
  total: number;
  showSizeChanger: boolean;
  pageSizeOptions: string[];
  showTotal: (total: number, range: [number, number]) => string;
};

export const resolvePagination = (
  data: TableDataSource | undefined,
  pageSizeOptions?: number[],
  t?: (key: string, opts?: Record<string, unknown>) => string,
): false | PaginationConfig => {
  const currentPageIndex = data?.pageIndex;
  const currentPageSize = data?.pageSize;

  if (!currentPageIndex || !currentPageSize) {
    return false;
  }

  return {
    current: currentPageIndex,
    pageSize: currentPageSize,
    total: data?.totalElements ?? 0,
    showSizeChanger: true,
    pageSizeOptions: (pageSizeOptions ?? [10, 20, 50, 100]).map(String),
    showTotal: (total: number, range: [number, number]) => {
      if (t) return t("ui:pagination.showTotal", { total, start: range[0], end: range[1] });
      return `共 ${total} 条 / 当前 ${range[0]} - ${range[1]} 条`;
    },
  };
};
