import { createContext, type HTMLAttributes, type ReactNode, type RefObject, useContext, useEffect, useMemo, useRef, useState } from "react";
import { type OdysseyComputedTokens, odysseyCssVariables } from "./token-contract";
import type { OdysseyColorScheme, OdysseyDensity, OdysseyPresetName } from "./types";

const OdysseyPortalContext = createContext<RefObject<HTMLDivElement | null> | null>(null);
interface OdysseyThemeContextValue {
  colorScheme: OdysseyColorScheme;
  density: OdysseyDensity;
  preset: OdysseyPresetName;
  root: RefObject<HTMLDivElement | null>;
}
const OdysseyThemeContext = createContext<OdysseyThemeContextValue | null>(null);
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
  const root = useRef<HTMLDivElement>(null);
  const portalContainer = useRef<HTMLDivElement>(null);
  const themeContext = useMemo(() => ({ colorScheme, density, preset, root }), [colorScheme, density, preset]);
  return (
    <div ref={root} data-od-root="" data-od-color-scheme={colorScheme} data-od-theme={colorScheme} data-od-density={density} data-od-preset={preset} {...props}>
      <OdysseyThemeContext.Provider value={themeContext}>
        <OdysseyPortalContext.Provider value={portalContainer}>
          {children}
          <div ref={portalContainer} data-od-portal-host="" />
        </OdysseyPortalContext.Provider>
      </OdysseyThemeContext.Provider>
    </div>
  );
}

export function useOdysseyPortalContainer() {
  return useContext(OdysseyPortalContext);
}

function readTokens(root: HTMLElement): OdysseyComputedTokens {
  const style = getComputedStyle(root);
  return Object.fromEntries(
    Object.entries(odysseyCssVariables).map(([name, variable]) => [name, style.getPropertyValue(variable).trim()]),
  ) as OdysseyComputedTokens;
}

function tokensEqual(previous: OdysseyComputedTokens | null, next: OdysseyComputedTokens) {
  if (!previous) return false;
  return Object.keys(odysseyCssVariables).every((name) => previous[name as keyof OdysseyComputedTokens] === next[name as keyof OdysseyComputedTokens]);
}

/** Reads final CSS token values from the nearest OdysseyProvider. Returns null during SSR and before the provider root mounts. */
export function useOdysseyTokens(): OdysseyComputedTokens | null {
  const context = useContext(OdysseyThemeContext);
  const [tokens, setTokens] = useState<OdysseyComputedTokens | null>(null);

  useEffect(() => {
    const root = context?.root.current;
    if (!root) {
      setTokens(null);
      return;
    }

    const update = () => {
      const next = readTokens(root);
      setTokens((previous) => (tokensEqual(previous, next) ? previous : next));
    };
    update();

    const observer = new MutationObserver(update);
    observer.observe(root, {
      attributeFilter: ["class", "data-od-color-scheme", "data-od-density", "data-od-preset", "data-od-theme", "style"],
      attributes: true,
    });

    const media = context.colorScheme === "system" && typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    media?.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media?.removeEventListener("change", update);
    };
  }, [context]);

  return tokens;
}
