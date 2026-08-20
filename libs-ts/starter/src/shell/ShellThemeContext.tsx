import { createContext, useContext } from "react";

export interface ShellTheme {
  dark: boolean;
  compact: boolean;
  toggleCompact: () => void;
}

const fallback: ShellTheme = {
  dark: false,
  compact: false,
  toggleCompact: () => {},
};

const ShellThemeContext = createContext<ShellTheme>(fallback);

export const ShellThemeProvider = ShellThemeContext.Provider;

export const useShellTheme = () => useContext(ShellThemeContext);
