import type { AnyObject } from "antd/es/_util/type";
import { createStyles } from "antd-style";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormInstanceAdaptor } from "../../adapters/hooks/useFormAdapter";
import { Divider } from "../Divider";
import { Form } from "../Form";
import { formToFilters } from "./filterUtils";
import { SearchForm } from "./SearchForm";
import { Table } from "./Table";
import type { MultiSearchTableProps, TableQuery } from "./types";
import { measureInteractionCommit } from "./utils/interactionMetrics";
import { WithTableCard } from "./WithTableCard";

const useStyles = createStyles(({ css, token }) => ({
  divider: css`
    margin: ${token.marginXS}px 0;
  `,
  toolbar: css`
    display: flex;
    justify-content: flex-end;
    gap: ${token.marginXS}px;
    padding-bottom: ${token.marginXS}px;
  `,
}));

const isEffectiveValue = (v: unknown) => v !== "" && v !== null && v !== undefined;

export const buildMultiSearchNextQuery = (
  currentQuery: Partial<TableQuery> & Record<string, unknown>,
  values: Record<string, unknown>,
  columnMeta?: Record<string, { valueType?: string }>,
) => {
  const effectiveValues = Object.fromEntries(Object.entries(values).filter(([, v]) => isEffectiveValue(v)));
  const result: Record<string, unknown> = {
    ...currentQuery,
    ...effectiveValues,
    pageIndex: 1,
  };

  if (columnMeta) {
    result.filters = formToFilters(values, columnMeta);
  }

  return result;
};

export const MultiSearchTable = <T extends AnyObject = AnyObject>(props: MultiSearchTableProps<T>) => {
  const {
    columns,
    loading = false,
    onChange,
    data,
    title: _title,
    toolbar,
    cardProps,
    wrapCard,
    searchValues,
    collapsible = false,
    defaultCollapsed = false,
    tableId,
    ...rest
  } = props;
  const [form] = Form.useForm();
  const { styles } = useStyles();
  const searching = loading === true || typeof loading === "object";

  const storageKey = tableId ? `table:${tableId}:collapsed` : undefined;
  const [collapsed, setCollapsed] = useState(() => {
    if (storageKey) {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null) return stored === "true";
    }
    return defaultCollapsed;
  });

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      if (storageKey) localStorage.setItem(storageKey, String(next));
      return next;
    });
  }, [storageKey]);

  useEffect(() => {
    if (searchValues) {
      form.setFieldsValue(searchValues);
    }
  }, [form, searchValues]);

  const searchableColumns = useMemo(() => {
    return columns.filter((col) => {
      if (col.search === true) return true;
      if (typeof col.search === "object" && col.search !== null) return true;
      return false;
    });
  }, [columns]);

  const columnMeta = useMemo(() => {
    const meta: Record<string, { valueType?: string }> = {};
    for (const col of searchableColumns) {
      if (typeof col.dataIndex === "string") {
        const searchConfig = typeof col.search === "object" ? col.search : undefined;
        meta[col.dataIndex] = { valueType: searchConfig?.valueType ?? col.valueType };
      }
    }
    return meta;
  }, [searchableColumns]);

  const emptySearchValues = useMemo(
    () =>
      Object.fromEntries(
        searchableColumns
          .map((col) => col.dataIndex)
          .filter((dataIndex): dataIndex is string => typeof dataIndex === "string")
          .map((dataIndex) => [dataIndex, ""]),
      ),
    [searchableColumns],
  );

  const searchForm = (
    <SearchForm<T>
      onSearch={(values) =>
        measureInteractionCommit({
          metricName: "table_interaction_commit_ms",
          meta: { trigger: "multi_search" },
          action: () =>
            onChange(
              buildMultiSearchNextQuery(
                {
                  pageSize: data.pageSize,
                  sortField: data.sortField,
                  sortOrder: data.sortOrder,
                  ...searchValues,
                },
                values as Record<string, unknown>,
                columnMeta,
              ) as TableQuery & Partial<T>,
            ),
        })
      }
      columns={searchableColumns}
      form={form as FormInstanceAdaptor<T>}
      loading={searching}
      collapsed={collapsed}
      collapsible={collapsible}
      onToggleCollapse={toggleCollapse}
      onReset={() =>
        measureInteractionCommit({
          metricName: "table_interaction_commit_ms",
          meta: { trigger: "search_reset" },
          action: () =>
            onChange({
              pageIndex: 1,
              pageSize: data.pageSize ?? 10,
              sortField: data.sortField,
              sortOrder: data.sortOrder,
              ...emptySearchValues,
            } as TableQuery & Partial<T>),
        })
      }
    />
  );

  const table = <Table<T> {...rest} columns={columns} loading={loading} data={data} onChange={onChange} tableId={tableId} wrapCard={false} />;

  const content = (
    <>
      {searchForm}
      {toolbar && (
        <>
          <Divider className={styles.divider} />
          <div className={styles.toolbar}>{toolbar}</div>
        </>
      )}
    </>
  );

  return (
    <WithTableCard title={content} cardProps={cardProps} wrapCard={wrapCard ?? true}>
      {table}
    </WithTableCard>
  );
};
