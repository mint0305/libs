import type { ValidationRule } from "../types";

export function min(minVal: number, message?: string): ValidationRule<number> {
  return {
    validate: (value) => value >= minVal,
    message: message ?? `Must be at least ${minVal}`,
  };
}

export function max(maxVal: number, message?: string): ValidationRule<number> {
  return {
    validate: (value) => value <= maxVal,
    message: message ?? `Must be at most ${maxVal}`,
  };
}

export function integer(message = "Must be an integer"): ValidationRule<number> {
  return {
    validate: (value) => Number.isInteger(value),
    message,
  };
}

export function positive(message = "Must be positive"): ValidationRule<number> {
  return min(0.0001, message);
}
