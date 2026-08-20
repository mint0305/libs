import { Space } from "antd";
import type { AnyObject } from "antd/es/_util/type";
import { useTranslation } from "@libs/i18n";
import { SingleSearch } from "./SingleSearch";
import { Table } from "./Table";
import type { SingleSearchTableProps, TableQuery } from "./types";
import { measureInteractionCommit } from "./utils/interactionMetrics";
import { WithTableCard } from "./WithTableCard";

export const buildSingleSearchNextQuery = (currentQuery: Partial<TableQuery> & Record<string, unknown>, field: string, value: unknown) => ({
  ...currentQuery,
  pageIndex: 1,
  [field]: value,
});

export const SearchTable = <T extends AnyObject = AnyObject>(props: SingleSearchTableProps<T>) => {
  const { searchField, searchSchema, onChange, data, columns, loading = false, extra, title, cardProps, wrapCard, ...rest } = props;
  const { t } = useTranslation();
  const searching = loading === true || typeof loading === "object";
  const resolvedSearchField = searchSchema?.[0]?.field ?? searchField;

  if (!resolvedSearchField) {
    throw new Error("SearchTable requires either searchField or searchSchema");
  }

  const columnTitle = columns.find((c) => c.dataIndex === resolvedSearchField)?.title ?? resolvedSearchField;
  const searchPlaceholder =
    searchSchema?.[0]?.placeholder ?? t("ui:form.placeholderInput", { label: String(columnTitle) });

  const toolbar = (
    <Space>
      <SingleSearch
        onSearch={(value) => {
          const nextQuery = buildSingleSearchNextQuery(
            {
              pageSize: data.pageSize,
              sortField: data.sortField,
              sortOrder: data.sortOrder,
            },
            String(resolvedSearchField),
            value,
          );

          measureInteractionCommit({
            metricName: "table_interaction_commit_ms",
            meta: { trigger: "single_search" },
            action: () => onChange(nextQuery as TableQuery & Partial<T>),
          });
        }}
        loading={searching}
        placeholder={searchPlaceholder}
      />
      {extra}
    </Space>
  );

  return (
    <WithTableCard title={title} extra={toolbar} cardProps={cardProps} wrapCard={wrapCard}>
      <Table<T> {...rest} columns={columns} loading={loading} data={data} onChange={onChange} wrapCard={false} />
    </WithTableCard>
  );
};
