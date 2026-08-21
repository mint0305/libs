import type { CSSProperties } from "react";

export type OdysseySize = "sm" | "md" | "lg";
export type OdysseyTone = "neutral" | "accent" | "danger";
export type OdysseyTheme = "light" | "dark" | "system";
export type OdysseyDensity = "comfortable" | "compact";
export type OdysseyPreset = "balanced" | "soft" | "sharp";

export interface OdysseyGlobalTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  fontSans: string;
  radius: string;
}

export interface OdysseyButtonTokens {
  radius: string;
  fontWeight: string | number;
}

export interface OdysseyInputTokens {
  radius: string;
}

export interface OdysseyDialogTokens {
  radius: string;
  maxWidth: string;
}

export interface OdysseyTokenOverrides {
  global?: Partial<OdysseyGlobalTokens>;
  components?: {
    button?: Partial<OdysseyButtonTokens>;
    input?: Partial<OdysseyInputTokens>;
    dialog?: Partial<OdysseyDialogTokens>;
  };
}

export interface StyleProps {
  className?: string;
  style?: CSSProperties;
}
