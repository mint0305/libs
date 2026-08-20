import type { FilterCondition, FilterOp, FilterType } from "./types";

const DEFAULT_FILTER_OPS: Record<FilterType, FilterOp[]> = {
  select: ["eq", "in"],
  search: ["contains", "eq"],
  date: ["eq", "between", "ge", "le"],
  dateRange: ["between"],
  number: ["eq", "between", "ge", "le"],
  numberRange: ["between"],
};

export const getDefaultFilterOps = (filterType: FilterType): FilterOp[] => {
  return DEFAULT_FILTER_OPS[filterType];
};

const VALUE_TYPE_TO_OP: Record<string, FilterOp> = {
  text: "contains",
  textarea: "contains",
  textArea: "contains",
  select: "eq",
  number: "eq",
  date: "eq",
  dateRange: "between",
};

interface FieldMeta {
  valueType?: string;
}

const isEffectiveValue = (v: unknown): boolean => v !== "" && v !== null && v !== undefined;

export const formToFilters = (values: Record<string, unknown>, fieldMeta: Record<string, FieldMeta>): FilterCondition[] => {
  const filters: FilterCondition[] = [];

  for (const [field, rawValue] of Object.entries(values)) {
    if (!isEffectiveValue(rawValue)) continue;

    const meta = fieldMeta[field];
    const op = VALUE_TYPE_TO_OP[meta?.valueType ?? "text"] ?? "eq";

    if (op === "between" && Array.isArray(rawValue) && rawValue.length === 2) {
      filters.push({
        field,
        op: "between",
        startValue: rawValue[0],
        endValue: rawValue[1],
      });
    } else {
      filters.push({ field, op, value: rawValue });
    }
  }

  return filters;
};

interface ColumnFilterMeta {
  filterType: FilterType;
}

export const antdFiltersToFilters = (antdFilters: Record<string, unknown>, columnMeta: Record<string, ColumnFilterMeta>): FilterCondition[] => {
  const filters: FilterCondition[] = [];

  for (const [field, rawValue] of Object.entries(antdFilters)) {
    if (rawValue === null || rawValue === undefined) continue;

    const meta = columnMeta[field];
    if (!meta) continue;

    if (meta.filterType === "select" && Array.isArray(rawValue)) {
      if (rawValue.length === 0) continue;
      if (rawValue.length === 1) {
        filters.push({ field, op: "eq", value: rawValue[0] });
      } else {
        filters.push({ field, op: "in", values: rawValue });
      }
    } else if (typeof rawValue === "object" && rawValue !== null && !Array.isArray(rawValue)) {
      const obj = rawValue as Record<string, unknown>;
      if ("op" in obj && "value" in obj) {
        filters.push({ field, op: obj.op as FilterOp, value: obj.value });
      } else if ("startValue" in obj && "endValue" in obj) {
        filters.push({ field, op: "between", startValue: obj.startValue, endValue: obj.endValue });
      }
    }
  }

  return filters;
};
