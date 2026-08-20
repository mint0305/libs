import { ElTable, ElTableColumn, type TableProps } from "element-plus";
import type { ExtractPropTypes } from "vue";

export const Table = ElTable;
export const TableColumn = ElTableColumn;
export type TableColumnProps = ExtractPropTypes<typeof ElTableColumn.props>;
export type { TableProps };
