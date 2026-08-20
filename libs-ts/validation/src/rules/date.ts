import type { ValidationRule } from "../types";

export function before(date: Date, message?: string): ValidationRule<Date> {
  return {
    validate: (value) => value < date,
    message: message ?? `Must be before ${date.toISOString()}`,
  };
}

export function after(date: Date, message?: string): ValidationRule<Date> {
  return {
    validate: (value) => value > date,
    message: message ?? `Must be after ${date.toISOString()}`,
  };
}

export function between(start: Date, end: Date, message?: string): ValidationRule<Date> {
  return {
    validate: (value) => value >= start && value <= end,
    message: message ?? `Must be between ${start.toISOString()} and ${end.toISOString()}`,
  };
}
