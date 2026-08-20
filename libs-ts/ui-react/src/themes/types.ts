import type { ConfigProviderProps } from "antd";

export interface ThemePreset {
  name: string;
  label: string;
  description: string;
  useTheme: (dark: boolean) => Partial<ConfigProviderProps>;
}
