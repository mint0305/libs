import type { CSSProperties } from "react";
import type {
  DeepPartial,
  OdysseyColorScheme,
  OdysseyComponentTokens,
  OdysseyDensity,
  OdysseyFoundationTokens,
  OdysseyPresetDefinition,
  OdysseyPresetRegistry,
  OdysseySeedTokens,
  OdysseySemanticTokens,
  OdysseyTokenOverrides,
} from "./types";

export const defaultFoundation: OdysseyFoundationTokens = {
  fontSizeXs: "0.75rem",
  fontSizeSm: "0.875rem",
  fontSizeMd: "0.875rem",
  fontSizeLg: "1rem",
  fontSizeXl: "1.25rem",
  lineHeightTight: 1.25,
  lineHeightNormal: 1.5,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemibold: 600,
  radiusSm: "calc(var(--od-radius) * 0.6)",
  radiusMd: "var(--od-radius)",
  radiusLg: "calc(var(--od-radius) * 1.5)",
  radiusXl: "calc(var(--od-radius) * 2)",
  shadowXs: "0 1px 2px oklch(0.2 0.025 264 / 0.06)",
  shadowSm: "0 1px 3px oklch(0.2 0.025 264 / 0.08), 0 1px 2px oklch(0.2 0.025 264 / 0.04)",
  shadowMd: "0 8px 24px oklch(0.2 0.025 264 / 0.12)",
  shadowLg: "0 18px 50px oklch(0.2 0.025 264 / 0.18)",
  durationNormal: "180ms",
  durationSlow: "240ms",
  easeEmphasized: "cubic-bezier(0.16, 1, 0.3, 1)",
  zPopover: 1000,
  zDialog: 1100,
  zToast: 1200,
  focusRingWidth: "3px",
  shadowEmphasis: "var(--od-shadow-md)",
};

export const defaultSeed: OdysseySeedTokens = {
  colors: {
    primary: "oklch(0.56 0.19 275)",
    neutral: "oklch(0.2 0.025 264)",
    danger: "oklch(0.55 0.22 25)",
    success: "oklch(0.52 0.14 155)",
    warning: "oklch(0.72 0.16 75)",
  },
  typography: { fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', fontSize: 14 },
  geometry: { radius: 8, spacingUnit: 4, controlHeight: 36, lineWidth: 1 },
  motion: { enabled: true, duration: 120, easing: "cubic-bezier(0.2, 0, 0, 1)" },
};

export const odysseyBuiltinPresets = {
  default: {},
  shadcn: {
    seed: { colors: { primary: "oklch(0.205 0 0)", neutral: "oklch(0.205 0 0)" }, geometry: { radius: 6 } },
    foundation: { shadowEmphasis: "var(--od-shadow-lg)" },
  },
  "ant-design": {
    seed: {
      colors: { primary: "oklch(0.56 0.21 255)", neutral: "oklch(0.2 0.015 255)" },
      geometry: { radius: 6, controlHeight: 32 },
      motion: { easing: "cubic-bezier(0.215, 0.61, 0.355, 1)" },
    },
    components: {
      button: { fontWeight: 400, shadow: "0 2px 0 color-mix(in oklch, var(--od-primary) 12%, transparent)" },
      card: { shadow: "none", headerDividerWidth: "1px", footerDividerWidth: "1px" },
    },
    foundation: {
      easeEmphasized: "cubic-bezier(0.08, 0.82, 0.17, 1)",
      shadowEmphasis: "0 6px 16px oklch(0.2 0.03 255 / 0.14)",
    },
  },
} satisfies OdysseyPresetRegistry;

type Oklch = { l: number; c: number; h: number };
function parseColor(value: string): Oklch | null {
  const match = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
  if (match) return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
  const hex = value.match(/^#([\da-f]{6})$/i)?.[1];
  if (!hex) return null;
  const [r, g, b] = [0, 2, 4]
    .map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const lr = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mr = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const sr = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * lr + 0.793617785 * mr - 0.0040720468 * sr;
  const a = 1.9779984951 * lr - 2.428592205 * mr + 0.4505937099 * sr;
  const bb = 0.0259040371 * lr + 0.7827717662 * mr - 0.808675766 * sr;
  return { l, c: Math.sqrt(a * a + bb * bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}
function deriveColor(value: string, deltaL: number, chroma = 1) {
  const parsed = parseColor(value);
  if (!parsed) {
    if (import.meta.env?.DEV) console.warn(`[Odyssey UI] Cannot derive ${value}; use #rrggbb or oklch().`);
    return value;
  }
  const lightness = Number(Math.min(0.99, Math.max(0.08, parsed.l + deltaL)).toFixed(3));
  const resolvedChroma = Number((parsed.c * chroma).toFixed(3));
  const hue = Number(parsed.h.toFixed(1));
  return `oklch(${lightness} ${resolvedChroma} ${hue})`;
}
function luminance(value: string) {
  const parsed = parseColor(value);
  if (!parsed) return null;
  const radians = (parsed.h * Math.PI) / 180;
  const a = parsed.c * Math.cos(radians);
  const b = parsed.c * Math.sin(radians);
  const l = (parsed.l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (parsed.l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (parsed.l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const red = Math.min(1, Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s));
  const green = Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s));
  const blue = Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
function readableForeground(background: string) {
  const value = luminance(background);
  if (value === null) return "oklch(0.99 0 0)";
  const whiteContrast = 1.05 / (value + 0.05);
  const darkContrast = (value + 0.05) / 0.058;
  return darkContrast > whiteContrast ? "oklch(0.19 0.01 264)" : "oklch(0.99 0 0)";
}
function mergeSeed(base: OdysseySeedTokens, patch?: DeepPartial<OdysseySeedTokens>): OdysseySeedTokens {
  return {
    colors: { ...base.colors, ...patch?.colors },
    typography: { ...base.typography, ...patch?.typography },
    geometry: { ...base.geometry, ...patch?.geometry },
    motion: { ...base.motion, ...patch?.motion },
  };
}
function mergeOverrides(...items: Array<OdysseyTokenOverrides | undefined>): OdysseyTokenOverrides {
  return items.reduce<OdysseyTokenOverrides>(
    (result, item) => ({
      foundation: { ...result.foundation, ...item?.foundation },
      semantic: { ...result.semantic, ...item?.semantic },
      components: {
        button: { ...result.components?.button, ...item?.components?.button },
        input: { ...result.components?.input, ...item?.components?.input },
        card: { ...result.components?.card, ...item?.components?.card },
        dialog: { ...result.components?.dialog, ...item?.components?.dialog },
        overlay: { ...result.components?.overlay, ...item?.components?.overlay },
      },
    }),
    {},
  );
}

export function resolveOdysseyTheme(
  definition: OdysseyPresetDefinition,
  colorScheme: Exclude<OdysseyColorScheme, "system">,
  density: OdysseyDensity,
  seedPatch?: DeepPartial<OdysseySeedTokens>,
  overrides?: OdysseyTokenOverrides,
) {
  const seed = mergeSeed(mergeSeed(defaultSeed, definition.seed), seedPatch);
  const dark = colorScheme === "dark";
  const foundation: OdysseyFoundationTokens = {
    ...defaultFoundation,
    ...(dark
      ? {
          shadowXs: "0 1px 2px oklch(0 0 0 / 0.2)",
          shadowSm: "0 2px 5px oklch(0 0 0 / 0.28)",
          shadowMd: "0 8px 24px oklch(0 0 0 / 0.32)",
          shadowLg: "0 18px 50px oklch(0 0 0 / 0.45)",
        }
      : undefined),
    ...definition.foundation,
  };
  const primary = dark ? deriveColor(seed.colors.primary, 0.14, 0.82) : seed.colors.primary;
  const semantic: OdysseySemanticTokens = {
    background: dark ? "oklch(0.19 0.015 264)" : "oklch(1 0 0)",
    foreground: dark ? "oklch(0.97 0.006 264)" : "oklch(0.2 0.025 264)",
    card: dark ? "oklch(0.23 0.018 264)" : "oklch(1 0 0)",
    cardForeground: dark ? "oklch(0.97 0.006 264)" : "oklch(0.2 0.025 264)",
    popover: dark ? "oklch(0.23 0.018 264)" : "oklch(1 0 0)",
    popoverForeground: dark ? "oklch(0.97 0.006 264)" : "oklch(0.2 0.025 264)",
    primary,
    primaryForeground: readableForeground(primary),
    primaryHover: deriveColor(primary, dark ? 0.06 : -0.05),
    primaryActive: deriveColor(primary, dark ? -0.06 : -0.1),
    secondary: dark ? "oklch(0.29 0.02 264)" : "oklch(0.955 0.006 264)",
    secondaryForeground: dark ? "oklch(0.96 0.006 264)" : "oklch(0.2 0.025 264)",
    muted: dark ? "oklch(0.26 0.018 264)" : "oklch(0.985 0.003 264)",
    mutedForeground: dark ? "oklch(0.73 0.02 264)" : "oklch(0.47 0.025 264)",
    accent: dark ? deriveColor(primary, -0.38, 0.42) : deriveColor(primary, 0.38, 0.18),
    accentForeground: dark ? "oklch(0.94 0.025 264)" : deriveColor(primary, -0.25, 0.7),
    destructive: dark ? deriveColor(seed.colors.danger, 0.15, 0.82) : seed.colors.danger,
    destructiveForeground: readableForeground(dark ? deriveColor(seed.colors.danger, 0.15, 0.82) : seed.colors.danger),
    destructiveHover: deriveColor(seed.colors.danger, dark ? 0.21 : -0.05),
    destructiveActive: deriveColor(seed.colors.danger, dark ? 0.09 : -0.1),
    success: dark ? deriveColor(seed.colors.success, 0.14, 0.82) : seed.colors.success,
    successForeground: readableForeground(dark ? deriveColor(seed.colors.success, 0.14, 0.82) : seed.colors.success),
    warning: dark ? deriveColor(seed.colors.warning, 0.08, 0.86) : seed.colors.warning,
    warningForeground: readableForeground(dark ? deriveColor(seed.colors.warning, 0.08, 0.86) : seed.colors.warning),
    border: dark ? "oklch(0.35 0.022 264)" : "oklch(0.9 0.01 264)",
    input: dark ? "oklch(0.4 0.025 264)" : "oklch(0.85 0.014 264)",
    ring: deriveColor(primary, dark ? 0.02 : 0.1, 0.8),
    disabled: dark ? "oklch(0.27 0.018 264)" : "oklch(0.955 0.006 264)",
    disabledForeground: dark ? "oklch(0.62 0.02 264)" : "oklch(0.57 0.02 264)",
    fontSans: seed.typography.fontFamily,
    radius: `${seed.geometry.radius / 16}rem`,
  };
  const components: OdysseyComponentTokens = {
    button: { radius: "var(--od-radius-md)", fontWeight: 500, shadow: "var(--od-shadow-xs)" },
    input: { radius: "var(--od-radius-md)", activeShadow: "0 0 0 3px color-mix(in oklch, var(--od-ring) 22%, transparent)" },
    card: { radius: "var(--od-radius-lg)", shadow: "var(--od-shadow-sm)", gap: "var(--od-space-6)", headerDividerWidth: "0px", footerDividerWidth: "0px" },
    dialog: { radius: "var(--od-radius-lg)", maxWidth: "30rem" },
    overlay: { shadow: "var(--od-shadow-lg)", enterScale: 0.98 },
  };
  const merged = mergeOverrides(
    { foundation, semantic, components },
    { foundation: definition.foundation, components: definition.components },
    definition.schemes?.[colorScheme],
    overrides,
  );
  return {
    seed,
    foundation: merged.foundation as OdysseyFoundationTokens,
    semantic: merged.semantic as OdysseySemanticTokens,
    components: merged.components as OdysseyComponentTokens,
    density,
  };
}

export type OdysseyResolvedTheme = ReturnType<typeof resolveOdysseyTheme>;

const semanticVariables = {
  background: "--od-background",
  foreground: "--od-foreground",
  card: "--od-card",
  cardForeground: "--od-card-foreground",
  popover: "--od-popover",
  popoverForeground: "--od-popover-foreground",
  primary: "--od-primary",
  primaryForeground: "--od-primary-foreground",
  primaryHover: "--od-primary-hover",
  primaryActive: "--od-primary-active",
  secondary: "--od-secondary",
  secondaryForeground: "--od-secondary-foreground",
  muted: "--od-muted",
  mutedForeground: "--od-muted-foreground",
  accent: "--od-accent",
  accentForeground: "--od-accent-foreground",
  destructive: "--od-destructive",
  destructiveForeground: "--od-destructive-foreground",
  destructiveHover: "--od-destructive-hover",
  destructiveActive: "--od-destructive-active",
  success: "--od-success",
  successForeground: "--od-success-foreground",
  warning: "--od-warning",
  warningForeground: "--od-warning-foreground",
  border: "--od-border",
  input: "--od-input",
  ring: "--od-ring",
  disabled: "--od-disabled",
  disabledForeground: "--od-disabled-foreground",
  fontSans: "--od-font-sans",
  radius: "--od-radius",
} as const satisfies Record<keyof OdysseySemanticTokens, string>;
const componentVariables = {
  button: { radius: "--od-button-radius", fontWeight: "--od-button-font-weight", shadow: "--od-button-shadow" },
  input: { radius: "--od-input-radius", activeShadow: "--od-input-active-shadow" },
  card: {
    radius: "--od-card-radius",
    shadow: "--od-card-shadow",
    gap: "--od-card-gap",
    headerDividerWidth: "--od-card-header-divider-width",
    footerDividerWidth: "--od-card-footer-divider-width",
  },
  dialog: { radius: "--od-dialog-radius", maxWidth: "--od-dialog-max-width" },
  overlay: { shadow: "--od-overlay-shadow", enterScale: "--od-overlay-enter-scale" },
} as const;
const foundationVariables = {
  fontSizeXs: "--od-font-size-xs",
  fontSizeSm: "--od-font-size-sm",
  fontSizeMd: "--od-font-size-md",
  fontSizeLg: "--od-font-size-lg",
  fontSizeXl: "--od-font-size-xl",
  lineHeightTight: "--od-line-height-tight",
  lineHeightNormal: "--od-line-height-normal",
  fontWeightRegular: "--od-font-weight-regular",
  fontWeightMedium: "--od-font-weight-medium",
  fontWeightSemibold: "--od-font-weight-semibold",
  radiusSm: "--od-radius-sm",
  radiusMd: "--od-radius-md",
  radiusLg: "--od-radius-lg",
  radiusXl: "--od-radius-xl",
  shadowXs: "--od-shadow-xs",
  shadowSm: "--od-shadow-sm",
  shadowMd: "--od-shadow-md",
  shadowLg: "--od-shadow-lg",
  durationNormal: "--od-duration-normal",
  durationSlow: "--od-duration-slow",
  easeEmphasized: "--od-ease-emphasized",
  zPopover: "--od-z-popover",
  zDialog: "--od-z-dialog",
  zToast: "--od-z-toast",
  focusRingWidth: "--od-focus-ring-width",
  shadowEmphasis: "--od-shadow-emphasis",
} as const satisfies Record<keyof OdysseyFoundationTokens, string>;

export const odysseyTokenContract = {
  foundation: foundationVariables,
  semantic: semanticVariables,
  components: componentVariables,
} as const;

type ValueOf<T> = T[keyof T];
type ComponentTokenContract = ValueOf<typeof componentVariables>;
export type OdysseyCssVariable = ValueOf<typeof foundationVariables> | ValueOf<typeof semanticVariables> | ValueOf<ComponentTokenContract>;
export type OdysseyTokenKey =
  | `foundation.${keyof OdysseyFoundationTokens & string}`
  | `semantic.${keyof OdysseySemanticTokens & string}`
  | {
      [Component in keyof OdysseyComponentTokens]: `components.${Component & string}.${keyof OdysseyComponentTokens[Component] & string}`;
    }[keyof OdysseyComponentTokens];
export function resolvedThemeToStyle(theme: ReturnType<typeof resolveOdysseyTheme>): CSSProperties {
  const style: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(theme.foundation)) style[foundationVariables[name as keyof OdysseyFoundationTokens]] = value;
  for (const [name, value] of Object.entries(theme.semantic)) style[semanticVariables[name as keyof OdysseySemanticTokens]] = value;
  for (const [component, values] of Object.entries(theme.components))
    for (const [name, value] of Object.entries(values))
      style[(componentVariables[component as keyof typeof componentVariables] as Record<string, string>)[name]] = value as string | number;
  const unit = theme.seed.geometry.spacingUnit;
  const compact = theme.density === "compact";
  const height = theme.seed.geometry.controlHeight - (compact ? 4 : 0);
  for (const [step, multiplier] of [
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
    [6, 6],
    [8, 8],
  ] as const)
    style[`--od-space-${step}`] = `${unit * multiplier}px`;
  style["--od-duration-fast"] = theme.seed.motion.enabled ? `${theme.seed.motion.duration}ms` : "0ms";
  style["--od-ease-standard"] = theme.seed.motion.easing;
  style["--od-control-height-sm"] = `${height - 4}px`;
  style["--od-control-height-md"] = `${height}px`;
  style["--od-control-height-lg"] = `${height + 4}px`;
  style["--od-control-padding-sm"] = `${unit * (compact ? 2 : 3)}px`;
  style["--od-control-padding-md"] = `${unit * (compact ? 3 : 4)}px`;
  style["--od-control-padding-lg"] = `${unit * (compact ? 4 : 6)}px`;
  style["--od-control-gap"] = `${unit * (compact ? 1 : 2)}px`;
  return style as CSSProperties;
}

export interface CompileOdysseyPresetCssOptions {
  /** Emits the complete default/light/comfortable fallback on data-od-root. */
  includeRoot?: boolean;
  /** Header placed before generated declarations. */
  banner?: string;
}

function resolvedStyleRecord(theme: OdysseyResolvedTheme) {
  return resolvedThemeToStyle(theme) as Record<string, string | number>;
}

function cssDeclarations(values: Record<string, string | number>, baseline?: Record<string, string | number>) {
  return Object.entries(values)
    .filter(([name, value]) => baseline?.[name] !== value)
    .map(([name, value]) => `  ${name}: ${String(value)};`);
}

function presetSelector(name: string, scheme: "light" | "dark", density: OdysseyDensity) {
  return `:where([data-od-root][data-od-preset="${name}"][data-od-theme="${scheme}"][data-od-density="${density}"])`;
}

function systemPresetSelector(name: string, density: OdysseyDensity) {
  return `:where([data-od-root][data-od-preset="${name}"][data-od-theme="system"][data-od-color-scheme="system"][data-od-density="${density}"])`;
}

export function compileOdysseyPresetCss(presets: OdysseyPresetRegistry, options: CompileOdysseyPresetCssOptions = {}) {
  const names = Object.keys(presets).sort();
  for (const name of names) {
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error(`Preset name "${name}" cannot be represented safely in generated CSS.`);
  }

  const base = resolvedStyleRecord(resolveOdysseyTheme(odysseyBuiltinPresets.default, "light", "comfortable"));
  const blocks: string[] = [];
  if (options.banner) blocks.push(options.banner.trimEnd());
  if (options.includeRoot) blocks.push(`:where([data-od-root]) {\n  color-scheme: light;\n${cssDeclarations(base).join("\n")}\n}`);

  for (const name of names) {
    const definition = presets[name];
    if (!definition) continue;
    for (const scheme of ["light", "dark"] as const) {
      for (const density of ["comfortable", "compact"] as const) {
        const values = resolvedStyleRecord(resolveOdysseyTheme(definition, scheme, density));
        const declarations = cssDeclarations(values, base);
        if (scheme === "dark") declarations.unshift("  color-scheme: dark;");
        if (declarations.length) blocks.push(`${presetSelector(name, scheme, density)} {\n${declarations.join("\n")}\n}`);
      }
    }
  }

  const systemBlocks: string[] = [];
  for (const name of names) {
    const definition = presets[name];
    if (!definition) continue;
    for (const density of ["comfortable", "compact"] as const) {
      const light = resolvedStyleRecord(resolveOdysseyTheme(definition, "light", density));
      const dark = resolvedStyleRecord(resolveOdysseyTheme(definition, "dark", density));
      const lightDeclarations = cssDeclarations(light, base);
      if (lightDeclarations.length) blocks.push(`${systemPresetSelector(name, density)} {\n${lightDeclarations.join("\n")}\n}`);
      const declarations = ["    color-scheme: dark;", ...cssDeclarations(dark, light).map((line) => `  ${line}`)];
      systemBlocks.push(`  ${systemPresetSelector(name, density)} {\n${declarations.join("\n")}\n  }`);
    }
  }
  if (systemBlocks.length) blocks.push(`@media (prefers-color-scheme: dark) {\n${systemBlocks.join("\n\n")}\n}`);
  return `${blocks.join("\n\n")}\n`;
}
