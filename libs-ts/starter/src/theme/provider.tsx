import { type ReactNode, useEffect } from "react";
import { ShellThemeProvider } from "../shell/ShellThemeContext";
import { AppThemeContext } from "./context";
import { useAppThemeStore } from "./store";
import type { AppThemeDefaults } from "./types";
import { PRESET_META } from "./types";

const syncDocumentTheme = (dark: boolean) => {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
};

export const ThemeProvider = ({ themeDefaults, children }: { themeDefaults?: AppThemeDefaults; children: ReactNode }) => {
  const compact = useAppThemeStore((state) => state.compact);
  const happyWork = useAppThemeStore((state) => state.happyWork);
  const preset = useAppThemeStore((state) => state.preset);
  const setCompact = useAppThemeStore((state) => state.setCompact);
  const toggleCompact = useAppThemeStore((state) => state.toggleCompact);
  const setHappyWork = useAppThemeStore((state) => state.setHappyWork);
  const toggleHappyWork = useAppThemeStore((state) => state.toggleHappyWork);
  const setPreset = useAppThemeStore((state) => state.setPreset);
  const applyDefaults = useAppThemeStore((state) => state.applyDefaults);

  const dark = PRESET_META[preset]?.dark ?? false;

  useEffect(() => {
    if (themeDefaults) {
      applyDefaults(themeDefaults);
    }
  }, [applyDefaults, themeDefaults]);

  useEffect(() => {
    syncDocumentTheme(dark);
  }, [dark]);

  const contextValue = { dark, compact, happyWork, preset, setPreset, setCompact, toggleCompact, setHappyWork, toggleHappyWork };
  const shellThemeValue = { dark, compact, toggleCompact };

  return (
    <AppThemeContext.Provider value={contextValue}>
      <ShellThemeProvider value={shellThemeValue}>{children}</ShellThemeProvider>
    </AppThemeContext.Provider>
  );
};
