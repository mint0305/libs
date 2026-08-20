import { describe, expect, it } from "vitest";
import { Form } from "../Form";

describe("Form", () => {
  it("exports Form.Item", () => {
    expect(Form.Item).toBeDefined();
  });

  it("exports Form.useForm", () => {
    expect(Form.useForm).toBeDefined();
  });
});
