import dayjs from "dayjs";
import React from "react";
import type { TableColumnType } from "../types";

// Format cell value by valueType for table display.
export function formatValueByType(
  value: unknown,
  valueType?: string,
  columnProps?: TableColumnType,
  t?: (key: string, opts?: Record<string, unknown>) => string,
  language?: string,
): React.ReactNode {
  if (value === null || value === undefined || value === "") {
    return columnProps?.columnEmptyText || t?.("ui:table.emptyText") || "-";
  }

  if (!valueType || valueType === "text") {
    return String(value);
  }

  switch (valueType) {
    case "date": {
      if (typeof value === "string" || typeof value === "number") {
        const date = dayjs(value);
        return date.isValid() ? date.format("YYYY-MM-DD") : String(value);
      }
      return String(value);
    }

    case "dateTime":
    case "dateTimeRange": {
      if (typeof value === "string" || typeof value === "number") {
        const date = dayjs(value);
        return date.isValid() ? date.format("YYYY-MM-DD HH:mm:ss") : String(value);
      }
      return String(value);
    }

    case "dateRange": {
      if (Array.isArray(value) && value.length === 2) {
        const [start, end] = value;
        const startDate = dayjs(start);
        const endDate = dayjs(end);
        if (startDate.isValid() && endDate.isValid()) {
          return `${startDate.format("YYYY-MM-DD")} ~ ${endDate.format("YYYY-MM-DD")}`;
        }
      }
      return String(value);
    }

    case "money": {
      if (typeof value === "number") {
        const currency = t?.("ui:table.currency") ?? "CNY";
        return `${currency} ${value.toLocaleString(language ?? "zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
      return String(value);
    }

    case "percent": {
      if (typeof value === "number") {
        return `${(value * 100).toFixed(2)}%`;
      }
      return String(value);
    }

    case "digit":
    case "number": {
      if (typeof value === "number") {
        return value.toLocaleString(language ?? "zh-CN");
      }
      return String(value);
    }

    case "textarea": {
      if (typeof value === "string") {
        const lines = value.split("\n");
        let offset = 0;
        return lines.map((line) => {
          const key = `${offset}:${line}`;
          offset += line.length + 1;
          return (
            <React.Fragment key={key}>
              {line}
              {offset <= value.length && <br />}
            </React.Fragment>
          );
        });
      }
      return String(value);
    }

    case "select": {
      if (columnProps?.valueEnum) {
        const valueEnum = typeof columnProps.valueEnum === "function" ? columnProps.valueEnum(undefined) : columnProps.valueEnum;
        if (valueEnum && typeof valueEnum === "object") {
          const enumItem = valueEnum[String(value)];
          if (enumItem) {
            if (typeof enumItem === "string") {
              return enumItem;
            }
            return enumItem.text || enumItem.label || String(value);
          }
        }
      }
      return String(value);
    }

    case "index":
    case "indexBorder":
      return String(value);

    default:
      return String(value);
  }
}

// Add default valueType renderer to column when column.render is not enough.
export function enhanceColumnWithValueType<T = unknown>(
  column: TableColumnType<T>,
  columnEmptyText?: React.ReactNode,
  t?: (key: string, opts?: Record<string, unknown>) => string,
  language?: string,
): TableColumnType<T> {
  const { valueType, render, ...restColumn } = column;

  if (!valueType || valueType === "text") {
    return column;
  }

  if (render) {
    return {
      ...restColumn,
      valueType,
      render: (text, record, index) => {
        const formattedValue = formatValueByType(
          text,
          valueType,
          {
            ...column,
            columnEmptyText,
          } as TableColumnType,
          t,
          language,
        );
        return render(formattedValue, record, index);
      },
    } as TableColumnType<T>;
  }

  return {
    ...restColumn,
    valueType,
    render: (text) => {
      return formatValueByType(
        text,
        valueType,
        {
          ...column,
          columnEmptyText,
        } as TableColumnType,
        t,
        language,
      );
    },
  } as TableColumnType<T>;
}
