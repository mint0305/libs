import { describe, expect, it } from "vitest";
import type { FormFieldType, FormItemDatePickerProps, FormItemProps, FormItemSelectProps, FormProps, FormSchemaFieldProps } from "../types";

describe("Form contract types", () => {
  it("FormProps has required fields", () => {
    const props: FormProps = {
      layout: "horizontal",
    };
    expect(props.layout).toBe("horizontal");
  });

  it("FormProps accepts optional fields", () => {
    const props: FormProps = {
      layout: "vertical",
      readOnly: true,
      labelColSpan: 6,
      colSpan: 18,
      columns: 2,
    };
    expect(props.layout).toBe("vertical");
    expect(props.readOnly).toBe(true);
    expect(props.columns).toBe(2);
  });

  it("FormItemProps accepts tips and readOnly", () => {
    const props: FormItemProps = {
      name: "test",
      tips: "This is a tip",
      readOnly: true,
    };
    expect(props.tips).toBe("This is a tip");
    expect(props.readOnly).toBe(true);
  });

  it("FormSchemaFieldProps supports all field types", () => {
    const field: FormSchemaFieldProps = {
      name: "test",
      type: "text",
      label: "Test Label",
      required: true,
    };
    expect(field.type).toBe("text");
    expect(field.required).toBe(true);
  });

  it("FormItemSelectProps supports options and mode", () => {
    const props: FormItemSelectProps = {
      name: "select",
      options: [
        { label: "Option 1", value: "1" },
        { label: "Option 2", value: "2" },
      ],
      mode: "multiple",
      showSearch: true,
    };
    expect(props.options?.length).toBe(2);
    expect(props.mode).toBe("multiple");
  });

  it("FormItemDatePickerProps supports showTime", () => {
    const props: FormItemDatePickerProps = {
      name: "date",
      showTime: true,
      format: "YYYY-MM-DD HH:mm:ss",
    };
    expect(props.showTime).toBe(true);
  });

  it("accepts all FormFieldType values", () => {
    const types: FormFieldType[] = [
      "select",
      "text",
      "textarea",
      "textArea",
      "number",
      "date",
      "dateRange",
      "time",
      "checkbox",
      "checkboxGroup",
      "radio",
      "radioGroup",
      "switch",
      "treeSelect",
      "dateTime",
      "password",
    ];
    expect(types.length).toBe(16);
  });
});
