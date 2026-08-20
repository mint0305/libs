import type { AnyObject } from "@libs/utilities";
import type { TableColumnType } from "../types";
import { enhanceColumnWithValueType } from "./valueType";

export const resolveColumns = <T extends AnyObject>(
  columns: TableColumnType<T>[],
  columnEmptyText?: React.ReactNode,
  t?: (key: string, opts?: Record<string, unknown>) => string,
  language?: string,
): TableColumnType<T>[] => {
  return columns.map((c) => {
    const col = { ...c };
    if (col.hideInTable) {
      col.hidden = true;
    }
    if (col.valueType) {
      const enhanced = enhanceColumnWithValueType(col, columnEmptyText, t, language);
      const { search, valueType, valueEnum, columnEmptyText: _empty, ...rest } = enhanced;
      return rest as TableColumnType<T>;
    }
    const { search, ...rest } = col;
    return rest as TableColumnType<T>;
  });
};
