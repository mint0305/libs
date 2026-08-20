import { describe, expect, it } from "vitest";
import { email, maxLength, minLength, required } from "../rules/string";

describe("string rules", () => {
  it("required rejects empty string", () => {
    expect(required().validate("")).toBe(false);
    expect(required().validate("hello")).toBe(true);
  });

  it("minLength validates length", () => {
    expect(minLength(3).validate("ab")).toBe(false);
    expect(minLength(3).validate("abc")).toBe(true);
  });

  it("maxLength validates length", () => {
    expect(maxLength(5).validate("abcdef")).toBe(false);
    expect(maxLength(5).validate("abc")).toBe(true);
  });

  it("email validates format", () => {
    expect(email().validate("user@example.com")).toBe(true);
    expect(email().validate("not-an-email")).toBe(false);
  });
});
