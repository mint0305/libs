import type { AnyObject } from "@libs/utilities";
import type { TableProps as AntTableProps } from "antd";
import { ConfigProvider as AntConfigProvider, Table as AntTable, theme as AntTheme } from "antd";

export type TableAdapterProps<T extends AnyObject = AnyObject> = Pick<
  AntTableProps<T>,
  "dataSource" | "columns" | "pagination" | "rowSelection" | "loading" | "size" | "showHeader" | "onChange" | "onRow" | "rowKey" | "scroll"
> & {
  compact?: boolean;
};

export const TableAdapter = <T extends AnyObject = AnyObject>(props: TableAdapterProps<T>) => {
  const { compact, ...tableProps } = props;

  const tableElement = <AntTable<T> styles={{ pagination: { root: { margin: 8, marginRight: 12 } } }} {...tableProps} />;

  if (compact) {
    return <AntConfigProvider theme={{ algorithm: AntTheme.compactAlgorithm }}>{tableElement}</AntConfigProvider>;
  }

  return tableElement;
};
