import { OdysseyProvider, ToastProvider, TooltipProvider, type OdysseyColorScheme, type OdysseyDensity, type OdysseyPresetName } from "@libs/odyssey-ui";
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { AppearanceConfig } from "./types";

const schemes = ["system", "light", "dark"] as const satisfies readonly OdysseyColorScheme[];
const densities = ["comfortable", "compact"] as const satisfies readonly OdysseyDensity[];
export const defaultPresets = ["default", "shadcn", "ant-design", "material-ui"] as const satisfies readonly OdysseyPresetName[];
interface AppearanceValue { colorScheme: OdysseyColorScheme; preset: OdysseyPresetName; density: OdysseyDensity; presets: readonly OdysseyPresetName[]; setColorScheme: (value: OdysseyColorScheme) => void; setPreset: (value: OdysseyPresetName) => void; setDensity: (value: OdysseyDensity) => void }
const AppearanceContext = createContext<AppearanceValue | null>(null);
const valid = <T extends string>(value: unknown, choices: readonly T[], fallback: T): T => typeof value === "string" && choices.includes(value as T) ? value as T : fallback;

export function OdysseyAppProvider({ appearance, children }: { appearance: AppearanceConfig; children: ReactNode }) {
  const presets = appearance.presets ?? defaultPresets; const defaults = { colorScheme: appearance.defaultColorScheme ?? "system", preset: appearance.defaultPreset ?? "ant-design", density: appearance.defaultDensity ?? "comfortable" } as const;
  const [state, setState] = useState(() => { try { const saved = JSON.parse(localStorage.getItem(appearance.storageKey) ?? "null") as Record<string, unknown> | null; return { colorScheme: valid(saved?.colorScheme, schemes, defaults.colorScheme), preset: valid(saved?.preset, presets, defaults.preset), density: valid(saved?.density, densities, defaults.density) }; } catch { return defaults; } });
  const update = (patch: Partial<typeof state>) => setState(current => { const next = { ...current, ...patch }; localStorage.setItem(appearance.storageKey, JSON.stringify(next)); return next; });
  const value = useMemo<AppearanceValue>(() => ({ ...state, presets, setColorScheme: colorScheme => update({ colorScheme }), setPreset: preset => update({ preset }), setDensity: density => update({ density }) }), [state, presets]);
  return <OdysseyProvider colorScheme={state.colorScheme} preset={state.preset} density={state.density}><TooltipProvider><ToastProvider><AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider></ToastProvider></TooltipProvider></OdysseyProvider>;
}
export function useAppearance() { const value = useContext(AppearanceContext); if (!value) throw new Error("useAppearance must be used inside OdysseyAppProvider"); return value; }
