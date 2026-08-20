import type { TableProps as AntTableProps } from "antd";
import type { AnyObject } from "antd/es/_util/type";
import { useMemo } from "react";
import type { FilterCondition, TableQuery } from "../types";
import { measureInteractionCommit } from "../utils/interactionMetrics";

type UseTableParamsChangeProps<T extends AnyObject> = {
  onChange: (query: TableQuery & Partial<T>) => void;
};

export const toTableQuery = (
  pagination: Parameters<NonNullable<AntTableProps<AnyObject>["onChange"]>>[0],
  filters: Parameters<NonNullable<AntTableProps<AnyObject>["onChange"]>>[1],
  sorter: Parameters<NonNullable<AntTableProps<AnyObject>["onChange"]>>[2],
): TableQuery => {
  const sortArray = Array.isArray(sorter) ? sorter[0] : sorter;

  return {
    pageIndex: pagination.current ?? 1,
    pageSize: pagination.pageSize ?? 10,
    sortField:
      sortArray && typeof sortArray.field === "string" ? sortArray.field : sortArray && Array.isArray(sortArray.field) ? sortArray.field.join(".") : undefined,
    sortOrder: sortArray?.order === "ascend" ? "asc" : sortArray?.order === "descend" ? "desc" : undefined,
    filters: filters as unknown as FilterCondition[],
  };
};

export const useTableParamsChange = <T extends AnyObject = AnyObject>({ onChange }: UseTableParamsChangeProps<T>) => {
  const onTableChange = useMemo<AntTableProps<T>["onChange"]>(() => {
    return (pagination, filters, sorter) => {
      const query = toTableQuery(pagination, filters, sorter);
      measureInteractionCommit({
        metricName: "table_interaction_commit_ms",
        meta: { trigger: "table_change" },
        action: () => onChange(query as TableQuery & Partial<T>),
      });
    };
  }, [onChange]);

  return {
    onTableChange,
  };
};
