import { type CSSProperties, createContext, type HTMLAttributes, type ReactNode, type RefObject, useContext, useRef } from "react";
import type { OdysseyDensity, OdysseyPreset, OdysseyTheme, OdysseyTokenOverrides } from "./types";

const OdysseyPortalContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

export interface OdysseyProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  children: ReactNode;
  /** Theme applied to this subtree. @defaultValue "system" */
  theme?: OdysseyTheme;
  /** Control sizing and spacing applied to this subtree. @defaultValue "comfortable" */
  density?: OdysseyDensity;
  /** Visual language applied independently from theme and density. @defaultValue "balanced" */
  preset?: OdysseyPreset;
  /** Typed convenience API that maps directly to public --od-* variables. */
  tokens?: OdysseyTokenOverrides;
}

const globalTokenVariables = {
  background: "--od-background",
  foreground: "--od-foreground",
  card: "--od-card",
  cardForeground: "--od-card-foreground",
  popover: "--od-popover",
  popoverForeground: "--od-popover-foreground",
  primary: "--od-primary",
  primaryForeground: "--od-primary-foreground",
  secondary: "--od-secondary",
  secondaryForeground: "--od-secondary-foreground",
  muted: "--od-muted",
  mutedForeground: "--od-muted-foreground",
  accent: "--od-accent",
  accentForeground: "--od-accent-foreground",
  destructive: "--od-destructive",
  destructiveForeground: "--od-destructive-foreground",
  border: "--od-border",
  input: "--od-input",
  ring: "--od-ring",
  fontSans: "--od-font-sans",
  radius: "--od-radius",
} as const;

const componentTokenVariables = {
  button: { radius: "--od-button-radius", fontWeight: "--od-button-font-weight" },
  input: { radius: "--od-input-radius" },
  dialog: { radius: "--od-dialog-radius", maxWidth: "--od-dialog-max-width" },
} as const;

export function tokenOverridesToStyle(tokens?: OdysseyTokenOverrides): CSSProperties {
  const style: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(tokens?.global ?? {})) {
    if (value !== undefined) style[globalTokenVariables[key as keyof typeof globalTokenVariables]] = value;
  }
  for (const [component, values] of Object.entries(tokens?.components ?? {})) {
    const variables = componentTokenVariables[component as keyof typeof componentTokenVariables];
    for (const [key, value] of Object.entries(values ?? {})) {
      if (value !== undefined) style[variables[key as keyof typeof variables]] = value;
    }
  }
  return style as CSSProperties;
}

export function OdysseyProvider({ children, density = "comfortable", preset = "balanced", style, theme = "system", tokens, ...props }: OdysseyProviderProps) {
  const portalContainer = useRef<HTMLDivElement>(null);
  return (
    <div
      data-od-root=""
      data-od-theme={theme}
      data-od-density={density}
      data-od-preset={preset}
      style={{ ...tokenOverridesToStyle(tokens), ...style }}
      {...props}
    >
      <OdysseyPortalContext.Provider value={portalContainer}>
        {children}
        <div ref={portalContainer} data-od-portal-host="" />
      </OdysseyPortalContext.Provider>
    </div>
  );
}

export function useOdysseyPortalContainer() {
  return useContext(OdysseyPortalContext);
}
