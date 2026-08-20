import type { ValidationRule } from "../types";

export function required(message = "This field is required"): ValidationRule<string> {
  return {
    validate: (value) => value != null && value.trim().length > 0,
    message,
  };
}

export function minLength(min: number, message?: string): ValidationRule<string> {
  return {
    validate: (value) => value.length >= min,
    message: message ?? `Must be at least ${min} characters`,
  };
}

export function maxLength(max: number, message?: string): ValidationRule<string> {
  return {
    validate: (value) => value.length <= max,
    message: message ?? `Must be at most ${max} characters`,
  };
}

export function pattern(regex: RegExp, message = "Invalid format"): ValidationRule<string> {
  return {
    validate: (value) => regex.test(value),
    message,
  };
}

export function email(message = "Invalid email address"): ValidationRule<string> {
  return pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, message);
}
