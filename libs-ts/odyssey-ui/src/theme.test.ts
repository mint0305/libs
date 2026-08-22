import { compileOdysseyPresetCss, odysseyBuiltinPresets, odysseyTokenContract, resolvedThemeToStyle, resolveOdysseyTheme } from "./theme";

describe("Odyssey theme resolver", () => {
  it("derives interaction colors from a seed", () => {
    const theme = resolveOdysseyTheme(odysseyBuiltinPresets.default, "light", "comfortable", { colors: { primary: "#1677ff" } });
    expect(theme.semantic.primary).toBe("#1677ff");
    expect(theme.semantic.primaryHover).toMatch(/^oklch\(/);
    expect(theme.semantic.primaryActive).not.toBe(theme.semantic.primaryHover);
    expect(theme.semantic.ring).toMatch(/^oklch\(/);
  });

  it("composes dark, compact, preset and final overrides in order", () => {
    const theme = resolveOdysseyTheme(odysseyBuiltinPresets["ant-design"], "dark", "compact", undefined, {
      semantic: { primary: "rebeccapurple" },
      components: { card: { shadow: "none" } },
    });
    const style = resolvedThemeToStyle(theme) as Record<string, string>;
    expect(theme.semantic.primary).toBe("rebeccapurple");
    expect(theme.components.card.headerDividerWidth).toBe("1px");
    expect(style["--od-control-height-md"]).toBe("28px");
    expect(style["--od-card-shadow"]).toBe("none");
  });

  it("keeps light and dark semantic surfaces distinct", () => {
    const light = resolveOdysseyTheme(odysseyBuiltinPresets.shadcn, "light", "comfortable");
    const dark = resolveOdysseyTheme(odysseyBuiltinPresets.shadcn, "dark", "comfortable");
    expect(light.semantic.background).not.toBe(dark.semantic.background);
    expect(light.semantic.primary).not.toBe(dark.semantic.primary);
  });

  it("chooses a readable foreground for light brand colors", () => {
    const theme = resolveOdysseyTheme(odysseyBuiltinPresets.default, "light", "comfortable", { colors: { primary: "oklch(0.86 0.16 90)" } });
    expect(theme.semantic.primaryForeground).toBe("oklch(0.19 0.01 264)");
  });

  it("maps typed foundation overrides to CSS variables", () => {
    const theme = resolveOdysseyTheme(odysseyBuiltinPresets.default, "light", "comfortable", undefined, {
      foundation: { focusRingWidth: "2px" },
    });
    const style = resolvedThemeToStyle(theme) as Record<string, string>;
    expect(style["--od-focus-ring-width"]).toBe("2px");
  });

  it("compiles application presets for every theme and density combination", () => {
    const css = compileOdysseyPresetCss({ brand: { seed: { colors: { primary: "#1677ff" } } } });
    expect(css).toContain('data-od-preset="brand"');
    expect(css).toContain('data-od-theme="dark"');
    expect(css).toContain('data-od-density="compact"');
    expect(css).toContain('data-od-color-scheme="system"');
    expect(css).not.toContain(":where([data-od-root]) {");
  });

  it("rejects preset names that cannot be safely emitted as selectors", () => {
    expect(() => compileOdysseyPresetCss({ 'bad"]': {} })).toThrow(/cannot be represented safely/);
  });

  it("exposes a unique CSS variable for every typed token contract entry", () => {
    const variables = [
      ...Object.values(odysseyTokenContract.foundation),
      ...Object.values(odysseyTokenContract.semantic),
      ...Object.values(odysseyTokenContract.components).flatMap((component) => Object.values(component)),
    ];
    expect(new Set(variables).size).toBe(variables.length);
    expect(variables.every((variable) => variable.startsWith("--od-"))).toBe(true);
  });
});
