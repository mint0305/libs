import { HappyProvider } from "@ant-design/happy-work-theme";
import { ProgressProvider } from "@bprogress/react";
import { ConfigProvider, type ConfigProviderProps, zhCN } from "@libs/ui";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ComponentType, ReactNode } from "react";
import { ThemeProvider } from "./theme/provider";
import { useAppThemeStore } from "./theme/store";
import { ThemedConfigProvider } from "./theme/ThemedConfigProvider";
import type { AppThemeDefaults } from "./theme/types";

type ThemeConfig = NonNullable<ConfigProviderProps["theme"]>;
type Locale = NonNullable<ConfigProviderProps["locale"]>;

// CoreProviders: pure infrastructure, no biz dependency
export interface CoreProvidersConfig {
  queryClient: QueryClient;
  theme?: ThemeConfig;
  locale?: Locale;
  themeDefaults?: AppThemeDefaults;
  happyWork?: boolean;
  /** Disable the persisted theme system while retaining Query and UI providers. */
  themed?: boolean;
  configProviderProps?: Omit<ConfigProviderProps, "children" | "locale" | "theme">;
  children: ReactNode;
}

export function CoreProviders({ queryClient, theme, locale, themeDefaults, happyWork, themed = true, configProviderProps, children }: CoreProvidersConfig) {
  if (!themed) {
    return (
      <QueryClientProvider client={queryClient}>
        <ConfigProvider {...configProviderProps} locale={locale ?? zhCN} theme={theme}>
          {children}
        </ConfigProvider>
      </QueryClientProvider>
    );
  }

  return (
    <ThemedCoreProviders
      queryClient={queryClient}
      theme={theme}
      locale={locale}
      themeDefaults={themeDefaults}
      happyWork={happyWork}
      configProviderProps={configProviderProps}
    >
      {children}
    </ThemedCoreProviders>
  );
}

function ThemedCoreProviders({ queryClient, theme, locale, themeDefaults, happyWork, configProviderProps, children }: Omit<CoreProvidersConfig, "themed">) {
  const happyWorkEnabled = useAppThemeStore((state) => state.happyWork);
  const mergedThemeDefaults = happyWork === undefined ? themeDefaults : { ...themeDefaults, happyWork };
  const effectiveHappyWork = happyWork ?? happyWorkEnabled;

  return (
    <HappyProvider disabled={!effectiveHappyWork}>
      <ThemeProvider themeDefaults={mergedThemeDefaults}>
        <QueryClientProvider client={queryClient}>
          <ThemedConfigProvider {...configProviderProps} locale={locale ?? zhCN} theme={theme}>
            {children}
          </ThemedConfigProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </HappyProvider>
  );
}

// AppWrapper interface — apps pass LibApp from @libs/biz
export interface AppWrapperProps {
  children: ReactNode;
}

// Progress bar configuration
export interface ProgressBarConfig {
  color?: string;
  height?: string;
  showSpinner?: boolean;
}

// AppProviders: full stack, accepts AppWrapper from @libs/biz
export interface AppProvidersConfig extends CoreProvidersConfig {
  extraProviders?: ReactNode;
  AppWrapper: ComponentType<AppWrapperProps>;
  /** Progress bar config. Pass `false` to disable. Defaults to Ant Design blue (#1677ff). */
  progressBar?: ProgressBarConfig | false;
}

const defaultProgressBar: ProgressBarConfig = {
  color: "#1677ff",
  height: "2px",
  showSpinner: false,
};

export function AppProviders({
  queryClient,
  theme,
  locale,
  themeDefaults,
  happyWork,
  themed,
  configProviderProps,
  extraProviders,
  AppWrapper,
  progressBar,
  children,
}: AppProvidersConfig) {
  const barConfig = progressBar === false ? null : { ...defaultProgressBar, ...progressBar };

  const content = (
    <CoreProviders
      queryClient={queryClient}
      theme={theme}
      locale={locale}
      themeDefaults={themeDefaults}
      happyWork={happyWork}
      themed={themed}
      configProviderProps={configProviderProps}
    >
      <AppWrapper>
        {extraProviders ? (
          <>
            {extraProviders}
            {children}
          </>
        ) : (
          children
        )}
      </AppWrapper>
    </CoreProviders>
  );

  if (barConfig) {
    return (
      <ProgressProvider color={barConfig.color} height={barConfig.height} options={{ showSpinner: barConfig.showSpinner ?? false }}>
        {content}
      </ProgressProvider>
    );
  }

  return content;
}
