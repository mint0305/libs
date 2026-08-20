import { ConfigProvider, type ConfigProviderProps, zhCN } from "@libs/ui";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

export interface StaticCoreProvidersConfig {
  queryClient: QueryClient;
  theme?: NonNullable<ConfigProviderProps["theme"]>;
  locale?: NonNullable<ConfigProviderProps["locale"]>;
  configProviderProps?: Omit<ConfigProviderProps, "children" | "locale" | "theme">;
  children: ReactNode;
}

/** Query and UI infrastructure without the persisted theme system. */
export function StaticCoreProviders({ queryClient, theme, locale, configProviderProps, children }: StaticCoreProvidersConfig) {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider {...configProviderProps} locale={locale ?? zhCN} theme={theme}>
        {children}
      </ConfigProvider>
    </QueryClientProvider>
  );
}
