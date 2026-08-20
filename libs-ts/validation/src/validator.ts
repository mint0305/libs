import type { RuleSet, ValidationError, ValidationSchema } from "./types";

export function validate<T>(field: string, value: T, rules: RuleSet<T>): ValidationError[] {
  const errors: ValidationError[] = [];
  for (const rule of rules) {
    if (!rule.validate(value)) {
      errors.push({ field, message: rule.message });
    }
  }
  return errors;
}

export function validateAll<TFields extends Record<string, unknown>>(data: ValidationSchema<TFields>): ValidationError[] {
  const errors: ValidationError[] = [];
  for (const field of Object.keys(data) as Array<keyof TFields>) {
    const { value, rules } = data[field];
    errors.push(...validate(String(field), value, rules));
  }
  return errors;
}
