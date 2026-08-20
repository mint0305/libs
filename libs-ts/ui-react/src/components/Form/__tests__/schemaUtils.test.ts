import { describe, expect, it } from "vitest";
import { renderSchemaField } from "../schemaUtils";
import type { FormFieldType } from "../types";

describe("renderSchemaField", () => {
  it("renders FormItemText for type 'text'", () => {
    const element = renderSchemaField({ name: "field1", type: "text", label: "Text" });
    expect(element).toBeTruthy();
    expect(element?.type.displayName ?? element?.type.name).toContain("FormItem");
  });

  it("renders FormItemSelect for type 'select'", () => {
    const element = renderSchemaField({ name: "field2", type: "select", label: "Select" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemNumber for type 'number'", () => {
    const element = renderSchemaField({ name: "field3", type: "number", label: "Number" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemDatePicker for type 'date'", () => {
    const element = renderSchemaField({ name: "field4", type: "date", label: "Date" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemDateRangePicker for type 'dateRange'", () => {
    const element = renderSchemaField({ name: "field5", type: "dateRange", label: "DateRange" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemDateTimePicker for type 'dateTime'", () => {
    const element = renderSchemaField({ name: "field6", type: "dateTime", label: "DateTime" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemTimePicker for type 'time'", () => {
    const element = renderSchemaField({ name: "field7", type: "time", label: "Time" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemCheckbox for type 'checkbox'", () => {
    const element = renderSchemaField({ name: "field8", type: "checkbox", label: "Checkbox" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemCheckbox.Group for type 'checkboxGroup'", () => {
    const element = renderSchemaField({ name: "field9", type: "checkboxGroup", label: "CheckboxGroup" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemRadio for type 'radio'", () => {
    const element = renderSchemaField({ name: "field10", type: "radio", label: "Radio" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemRadio for type 'radioGroup'", () => {
    const element = renderSchemaField({ name: "field11", type: "radioGroup", label: "RadioGroup" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemSwitch for type 'switch'", () => {
    const element = renderSchemaField({ name: "field12", type: "switch", label: "Switch" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemTreeSelect for type 'treeSelect'", () => {
    const element = renderSchemaField({ name: "field13", type: "treeSelect", label: "TreeSelect" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemPassword for type 'password'", () => {
    const element = renderSchemaField({ name: "field14", type: "password", label: "Password" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemTextArea for type 'textarea'", () => {
    const element = renderSchemaField({ name: "field15", type: "textarea", label: "TextArea" });
    expect(element).toBeTruthy();
  });

  it("renders FormItemTextArea for type 'textArea' (alternate casing)", () => {
    const element = renderSchemaField({ name: "field15b", type: "textArea", label: "TextArea" });
    expect(element).toBeTruthy();
  });

  it("falls back to FormItemText for unknown type", () => {
    const element = renderSchemaField({ name: "field16", type: "unknown" as unknown as FormFieldType, label: "Unknown" });
    expect(element).toBeTruthy();
  });

  it("falls back to FormItemText when type is undefined", () => {
    const element = renderSchemaField({ name: "field17", label: "No Type" });
    expect(element).toBeTruthy();
  });

  it("uses valueType as fallback when type is undefined", () => {
    const element = renderSchemaField({ name: "field18", valueType: "select", label: "ValueType" });
    expect(element).toBeTruthy();
  });
});
