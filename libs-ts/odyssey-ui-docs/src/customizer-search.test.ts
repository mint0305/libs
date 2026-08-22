import { describe, expect, it } from "vitest";
import { validateCustomizerSearch } from "./customizer-search";

describe("docs customizer search", () => {
  it("restores supported customizations from URL values", () => {
    expect(validateCustomizerSearch({ compact: "true", dark: "1", primary: "rose", radius: "large", theme: "ant-design" })).toEqual({
      compact: true,
      dark: true,
      primary: "rose",
      radius: "large",
      theme: "ant-design",
    });
  });

  it("drops defaults and unsupported values", () => {
    expect(validateCustomizerSearch({ compact: "false", primary: "unknown", radius: "default", theme: "default" })).toEqual({
      compact: undefined,
      dark: undefined,
      primary: undefined,
      radius: undefined,
      theme: undefined,
    });
  });
});
