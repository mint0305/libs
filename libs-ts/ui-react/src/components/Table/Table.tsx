import { useTranslation } from "@libs/i18n";
import type { AnyObject } from "@libs/utilities";
import type { TableProps as AntTableProps } from "antd";
import { useEffect, useMemo } from "react";
import { TableAdapter } from "../../adapters/TableAdapter";
import { useSingleRowSelect } from "./hooks/useSingleRowSelect";
import { useTableParamsChange } from "./hooks/useTableParamsChange";
import type { ControlledTableBehaviorProps, TableProps, TableQuery } from "./types";
import { resolveColumns } from "./utils/resolveColumns";
import { resolvePagination } from "./utils/resolvePagination";
import { WithTableCard } from "./WithTableCard";

const isControlledTable = <T extends AnyObject>(props: TableProps<T>): props is TableProps<T> & ControlledTableBehaviorProps<T> => {
  return "data" in props;
};

export const Table = <T extends AnyObject = AnyObject>(props: TableProps<T>) => {
  const { t, i18n } = useTranslation();
  const {
    columns,
    selectMode = "single",
    onSelectChange,
    actionRef,
    selectedRowKeys,
    onRow,
    onChange,
    data,
    pageSizeOptions,
    rowKey,
    hideHeader = false,
    size = "small",
    title,
    extra,
    cardProps,
    wrapCard,
    tableId: _tableId,
    compact,
    ...restProps
  } = props;

  const controlled = isControlledTable(props);
  const controlledOnChange = controlled ? props.onChange : undefined;

  const tableColumns = useMemo(() => resolveColumns(columns, props.columnEmptyText, t, i18n.language), [columns, props.columnEmptyText, t, i18n.language]);

  const { rowSelection: resolvedRowSelection } = useSingleRowSelect<T>({
    selectMode,
    onSelectChange,
    selectedRowKeys,
  });

  const { onTableChange } = useTableParamsChange<T>({
    onChange: controlledOnChange ?? (() => undefined),
  });

  const resolvedPagination = controlled ? resolvePagination(data, pageSizeOptions, t) : false;

  useEffect(() => {
    if (!actionRef || !controlled) return;
    actionRef.current = {
      reload: () => {
        const nextQuery = {
          pageIndex: data?.pageIndex ?? 1,
          pageSize: data?.pageSize ?? 10,
          sortField: data?.sortField,
          sortOrder: data?.sortOrder,
        } as TableQuery & Partial<T>;

        controlledOnChange?.(nextQuery);
      },
    };
  }, [actionRef, controlled, data?.pageIndex, data?.pageSize, data?.sortField, data?.sortOrder, controlledOnChange]);

  const tableNode = (
    <TableAdapter<T>
      dataSource={controlled ? data?.content : props.dataSource}
      showHeader={!hideHeader}
      rowSelection={resolvedRowSelection}
      onRow={onRow}
      rowKey={rowKey}
      loading={props.loading}
      size={size}
      columns={tableColumns as AntTableProps<T>["columns"]}
      pagination={resolvedPagination}
      onChange={controlled ? onTableChange : undefined}
      compact={compact}
      {...restProps}
    />
  );

  return (
    <WithTableCard title={title} extra={extra} cardProps={cardProps} wrapCard={wrapCard}>
      {tableNode}
    </WithTableCard>
  );
};
