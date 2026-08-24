import type { OdysseyColorScheme, OdysseyDensity, OdysseyPresetName } from "@libs/odyssey-ui";
import type { ReactNode } from "react";

export interface AppNavigationItem { key: string; label: string; icon?: ReactNode; disabled?: boolean }
export interface AppShellUser { displayName: string; roleLabel: string; secondaryText?: string }
export interface AppearanceConfig {
  storageKey: string;
  defaultColorScheme?: OdysseyColorScheme;
  defaultPreset?: OdysseyPresetName;
  defaultDensity?: OdysseyDensity;
  presets?: readonly OdysseyPresetName[];
}
