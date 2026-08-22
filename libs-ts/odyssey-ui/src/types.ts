import type { CSSProperties } from "react";
import type { OdysseyInteractionRecipe } from "./interaction-recipes";

export type OdysseySize = "sm" | "md" | "lg";
export type OdysseyTone = "neutral" | "accent" | "danger";
export type OdysseyFeedbackTone = "neutral" | "info" | "success" | "warning" | "danger";
export type OdysseyColorScheme = "light" | "dark" | "system";
export type OdysseyDensity = "comfortable" | "compact";
export type OdysseyPresetName = string;

export interface OdysseySeedTokens {
  colors: { primary: string; neutral: string; danger: string; info: string; success: string; warning: string };
  typography: { fontFamily: string; fontFamilyCode: string; fontSize: number };
  geometry: { radius: number; spacingUnit: number; controlHeight: number; lineWidth: number };
  motion: { enabled: boolean; duration: number; easing: string };
}

export interface OdysseySemanticTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  primaryHover: string;
  primaryActive: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  destructiveHover: string;
  destructiveActive: string;
  info: string;
  infoForeground: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  border: string;
  input: string;
  ring: string;
  disabled: string;
  disabledForeground: string;
  overlayBackdrop: string;
  fontSans: string;
  fontMono: string;
  radius: string;
}

export interface OdysseyFoundationTokens {
  fontSizeXs: string;
  fontSizeSm: string;
  fontSizeMd: string;
  fontSizeLg: string;
  fontSizeXl: string;
  lineHeightTight: string | number;
  lineHeightNormal: string | number;
  fontWeightRegular: string | number;
  fontWeightMedium: string | number;
  fontWeightSemibold: string | number;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  radiusXl: string;
  shadowXs: string;
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  durationNormal: string;
  durationSlow: string;
  easeEmphasized: string;
  zPopover: string | number;
  zDialog: string | number;
  zToast: string | number;
  focusRingWidth: string;
  shadowEmphasis: string;
  lineWidth: string;
  interactiveTargetMin: string;
}

export interface OdysseyComponentTokens {
  button: { radius: string; fontWeight: string | number; shadow: string };
  input: { radius: string; activeShadow: string };
  card: { radius: string; shadow: string; gap: string; headerDividerWidth: string; footerDividerWidth: string };
  dialog: { radius: string; maxWidth: string };
  overlay: { shadow: string; enterScale: string | number };
}

export interface OdysseyTokenOverrides {
  foundation?: Partial<OdysseyFoundationTokens>;
  semantic?: Partial<OdysseySemanticTokens>;
  components?: { [K in keyof OdysseyComponentTokens]?: Partial<OdysseyComponentTokens[K]> };
}
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export interface OdysseyPresetDefinition {
  /** Complete interaction policy reused by this preset. Individual effects are intentionally not configurable. */
  interactions?: OdysseyInteractionRecipe;
  seed?: DeepPartial<OdysseySeedTokens>;
  foundation?: Partial<OdysseyFoundationTokens>;
  components?: OdysseyTokenOverrides["components"];
  schemes?: { light?: OdysseyTokenOverrides; dark?: OdysseyTokenOverrides };
}
export type OdysseyPresetRegistry = Record<string, OdysseyPresetDefinition>;
export function defineOdysseyPreset(definition: OdysseyPresetDefinition): OdysseyPresetDefinition {
  return definition;
}
export function defineOdysseyPresets<const T extends OdysseyPresetRegistry>(presets: T): T {
  return presets;
}
export interface StyleProps {
  className?: string;
  style?: CSSProperties;
}
