import { describe, expect, it } from "vitest";
import { email, required } from "../rules/string";
import { validate, validateAll } from "../validator";

describe("validate", () => {
  it("returns errors for failed rules", () => {
    const errors = validate("email", "", [required(), email()]);
    expect(errors).toHaveLength(2);
    expect(errors[0].field).toBe("email");
  });

  it("returns empty for passing rules", () => {
    const errors = validate("email", "a@b.com", [required(), email()]);
    expect(errors).toHaveLength(0);
  });
});

describe("validateAll", () => {
  it("validates multiple fields", () => {
    const errors = validateAll({
      name: { value: "", rules: [required()] },
      email: { value: "bad", rules: [required(), email()] },
    });
    expect(errors).toHaveLength(2);
  });
});
