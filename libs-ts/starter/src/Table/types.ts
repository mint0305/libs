export type TableSearchState<TFilters = Record<string, unknown>> = {
  pageIndex: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: "asc" | "desc";
} & TFilters;
