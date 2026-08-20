import type { ReactNode } from "react";

export type ThemePresetName =
  | "default"
  | "dark"
  | "cartoon"
  | "geek"
  | "illustration"
  | "mui"
  | "shadcn"
  | "bootstrap"
  | "glass"
  | "blossom"
  | "serene"
  | "v4"
  | "lark";

export const PRESET_META: Record<ThemePresetName, { label: string; dark: boolean; icon?: ReactNode }> = {
  default: { label: "默认", dark: false },
  dark: { label: "深色", dark: true },
  cartoon: { label: "卡通", dark: false },
  geek: { label: "极客", dark: true },
  illustration: { label: "插画", dark: false },
  mui: { label: "Material", dark: false },
  shadcn: { label: "shadcn", dark: false },
  bootstrap: { label: "Bootstrap", dark: false },
  glass: { label: "玻璃", dark: false },
  blossom: { label: "桃花缘", dark: false },
  serene: { label: "静谧", dark: false },
  v4: { label: "Ant Design V4", dark: false },
  lark: { label: "知识协作", dark: false },
};

export type AppTheme = {
  compact: boolean;
  happyWork: boolean;
  preset: ThemePresetName;
  availablePresets: ThemePresetName[];
  _defaultsApplied: boolean;
  setCompact: (compact: boolean) => void;
  toggleCompact: () => void;
  setHappyWork: (happyWork: boolean) => void;
  toggleHappyWork: () => void;
  setPreset: (preset: ThemePresetName) => void;
  setAvailablePresets: (presets: ThemePresetName[]) => void;
  applyDefaults: (defaults: Partial<Pick<AppTheme, "compact" | "happyWork" | "preset" | "availablePresets">>) => void;
};

export type AppThemeContextValue = Pick<
  AppTheme,
  "compact" | "happyWork" | "setCompact" | "toggleCompact" | "setHappyWork" | "toggleHappyWork"
> & {
  dark: boolean;
  preset: ThemePresetName;
  setPreset: (preset: ThemePresetName) => void;
};

export type AppThemeDefaults = Partial<Pick<AppTheme, "compact" | "happyWork" | "preset" | "availablePresets">>;
