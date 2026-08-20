import type { ValidationRule } from "../types";
import { pattern } from "./string";

export function phone(message = "Invalid phone number"): ValidationRule<string> {
  return pattern(/^\+?[\d\s\-()]{7,20}$/, message);
}

export function ip(message = "Invalid IP address"): ValidationRule<string> {
  return pattern(/^(\d{1,3}\.){3}\d{1,3}$/, message);
}

export function url(message = "Invalid URL"): ValidationRule<string> {
  return pattern(/^https?:\/\/.+/, message);
}
