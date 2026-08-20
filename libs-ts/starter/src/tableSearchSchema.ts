import type { FilterCondition, FilterOp } from "@libs/ui";
import { z } from "zod";

// Use a generic record type instead of ZodRawShape for cross-version Zod compatibility (v3 & v4)
type ZodShape = Record<string, z.ZodTypeAny>;

export function tableSearchSchema<T extends ZodShape>(fields: T) {
  const filtersField =
    "filters" in fields
      ? (z.preprocess((val) => {
          if (Array.isArray(val)) return val;
          if (val != null && typeof val === "object" && Object.keys(val as Record<string, unknown>).length === 0) return [];
          return val;
        }, fields.filters) as unknown as T["filters"] & z.ZodTypeAny)
      : undefined;

  return z.object({
    pageIndex: z.number().min(1).default(1),
    pageSize: z.number().min(1).max(100).default(20),
    sortField: z.string().optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    ...fields,
    ...(filtersField ? { filters: filtersField } : {}),
  });
}

interface FilterFieldConfig {
  type: string;
  ops: FilterOp[];
  options?: Array<{ label: string; value: unknown }>;
}

type FilterFieldsConfig = Record<string, FilterFieldConfig>;

export function tableFilterSchema(config: FilterFieldsConfig) {
  return z.array(
    z
      .object({
        field: z.string().refine((f) => f in config, { message: "Unknown filter field" }),
        op: z.string(),
        value: z.unknown().optional(),
        values: z.array(z.unknown()).optional(),
        startValue: z.unknown().optional(),
        endValue: z.unknown().optional(),
      })
      .refine(
        (data) => {
          const fieldConfig = config[data.field as keyof typeof config];
          return fieldConfig ? fieldConfig.ops.includes(data.op as FilterOp) : false;
        },
        { message: "Operator not allowed for this field" },
      ),
  ) as z.ZodType<FilterCondition[]>;
}
