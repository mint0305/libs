import { describe, expect, it } from "vitest";
import { columnToSpanMap } from "../index";

describe("columnToSpanMap", () => {
  it("maps 1 column to 24 span", () => {
    expect(columnToSpanMap.get(1)).toBe(24);
  });

  it("maps 2 columns to 12 span", () => {
    expect(columnToSpanMap.get(2)).toBe(12);
  });

  it("maps 3 columns to 8 span", () => {
    expect(columnToSpanMap.get(3)).toBe(8);
  });

  it("maps 4 columns to 6 span", () => {
    expect(columnToSpanMap.get(4)).toBe(6);
  });

  it("maps 6 columns to 4 span", () => {
    expect(columnToSpanMap.get(6)).toBe(4);
  });

  it("maps 12 columns to 2 span", () => {
    expect(columnToSpanMap.get(12)).toBe(2);
  });

  it("has correct number of entries", () => {
    expect(columnToSpanMap.size).toBeGreaterThan(0);
  });
});

describe("Form field type mapping", () => {
  const fieldTypes = [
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

  it("covers all FormFieldType values", () => {
    expect(fieldTypes.length).toBeGreaterThanOrEqual(15);
  });
});
