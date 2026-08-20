import type { AnyObject } from "@libs/utilities";
import { useCallback, useMemo } from "react";
import { FilterDropdownContent } from "./FilterDropdownContent";
import { antdFiltersToFilters, getDefaultFilterOps } from "./filterUtils";
import { Table } from "./Table";
import type { ColumnFilterTableProps, FilterType, TableColumnType, TableQuery } from "./types";
import { measureInteractionCommit } from "./utils/interactionMetrics";
import { WithTableCard } from "./WithTableCard";

export const ColumnFilterTable = <T extends AnyObject = AnyObject>(props: ColumnFilterTableProps<T>) => {
  const { columns, loading = false, onChange, data, title, toolbar, cardProps, wrapCard, tableId, ...rest } = props;

  const columnMeta = useMemo(() => {
    const meta: Record<string, { filterType: FilterType }> = {};
    for (const col of columns) {
      if (col.filterType && typeof col.dataIndex === "string") {
        meta[col.dataIndex] = { filterType: col.filterType };
      }
    }
    return meta;
  }, [columns]);

  const handleTableChange = useCallback(
    (query: TableQuery & Partial<T>) => {
      const filters = antdFiltersToFilters((query.filters ?? {}) as Record<string, unknown>, columnMeta);
      measureInteractionCommit({
        metricName: "table_interaction_commit_ms",
        meta: { trigger: "column_filter" },
        action: () =>
          onChange({
            ...query,
            filters,
          } as TableQuery & Partial<T>),
      });
    },
    [onChange, columnMeta],
  );

  const enhancedColumns = useMemo((): TableColumnType<T>[] => {
    return columns.map((col) => {
      if (!col.filterType || typeof col.dataIndex !== "string") return col;

      const filterType = col.filterType;
      const ops = col.filterOps ?? getDefaultFilterOps(filterType);

      if (filterType === "select") {
        return {
          ...col,
          filters: col.filterOptions?.map((opt) => ({ text: opt.label, value: opt.value as string | number | boolean })),
          filterMultiple: true,
        };
      }

      return {
        ...col,
        filterDropdown: (filterProps) => <FilterDropdownContent filterType={filterType} ops={ops} filterProps={filterProps} />,
        filterMultiple: false,
      };
    });
  }, [columns]);

  const table = <Table<T> {...rest} columns={enhancedColumns} loading={loading} data={data} onChange={handleTableChange} tableId={tableId} wrapCard={false} />;

  return (
    <WithTableCard title={title} extra={toolbar} cardProps={cardProps} wrapCard={wrapCard ?? true}>
      {table}
    </WithTableCard>
  );
};
