import { createContext, type HTMLAttributes, type ReactNode, type RefObject, useContext, useRef } from "react";
import type { OdysseyColorScheme, OdysseyDensity, OdysseyPresetName } from "./types";

const OdysseyPortalContext = createContext<RefObject<HTMLDivElement | null> | null>(null);
export interface OdysseyProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  children: ReactNode;
  /** Color scheme preference. @defaultValue "system" */
  colorScheme?: OdysseyColorScheme;
  /** Control sizing and spacing. @defaultValue "comfortable" */
  density?: OdysseyDensity;
  /** Selected visual preset. @defaultValue "default" */
  preset?: OdysseyPresetName;
}

export function OdysseyProvider({ children, colorScheme = "system", density = "comfortable", preset = "default", ...props }: OdysseyProviderProps) {
  const portalContainer = useRef<HTMLDivElement>(null);
  return (
    <div data-od-root="" data-od-color-scheme={colorScheme} data-od-theme={colorScheme} data-od-density={density} data-od-preset={preset} {...props}>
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
