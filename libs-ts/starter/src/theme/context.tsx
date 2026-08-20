import { createContext, useContext } from "react";
import type { AppThemeContextValue } from "./types";

const noop = () => undefined;

const fallbackTheme: AppThemeContextValue = {
  dark: false,
  compact: false,
  happyWork: true,
  preset: "default",
  setPreset: noop,
  setCompact: noop,
  toggleCompact: noop,
  toggleHappyWork: noop,
  setHappyWork: noop,
};

export const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export const useAppTheme = () => {
  return useContext(AppThemeContext) ?? fallbackTheme;
};
