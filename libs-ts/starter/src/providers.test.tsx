import { QueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

// mock @libs/ui — providers 使用 zhCN
vi.mock("@libs/ui", () => ({
  ConfigProvider: ({ children }: any) => <div data-testid="config-provider">{children}</div>,
  zhCN: { locale: "zh-cn" },
}));

// mock @ant-design/happy-work-theme
vi.mock("@ant-design/happy-work-theme", () => ({
  HappyProvider: ({ children, disabled }: any) => (
    <div data-testid="happy-provider" data-disabled={disabled}>
      {children}
    </div>
  ),
}));

// mock @bprogress/react
vi.mock("@bprogress/react", () => ({
  ProgressProvider: ({ children }: any) => <div data-testid="progress-provider">{children}</div>,
}));

// mock theme 子模块
vi.mock("./theme/provider", () => ({
  ThemeProvider: ({ children }: any) => <div data-testid="theme-provider">{children}</div>,
}));
vi.mock("./theme/ThemedConfigProvider", () => ({
  ThemedConfigProvider: ({ children }: any) => <div data-testid="themed-config-provider">{children}</div>,
}));

import { AppProviders, CoreProviders } from "./providers";
import { StaticCoreProviders } from "./staticProviders";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe("CoreProviders", () => {
  it("renders children inside all providers", () => {
    render(
      <CoreProviders queryClient={queryClient}>
        <div data-testid="child">content</div>
      </CoreProviders>,
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
    expect(screen.getByTestId("theme-provider")).toBeInTheDocument();
    expect(screen.getByTestId("themed-config-provider")).toBeInTheDocument();
  });

  it("enables HappyProvider by default", () => {
    render(
      <CoreProviders queryClient={queryClient}>
        <div>content</div>
      </CoreProviders>,
    );
    const hp = screen.getByTestId("happy-provider");
    expect(hp).toBeInTheDocument();
    expect(hp.dataset.disabled).toBe("false");
  });

  it("disables HappyProvider when happyWork=false", () => {
    render(
      <CoreProviders queryClient={queryClient} happyWork={false}>
        <div>content</div>
      </CoreProviders>,
    );
    const hp = screen.getByTestId("happy-provider");
    expect(hp.dataset.disabled).toBe("true");
  });

  it("uses the static UI provider when themed=false", () => {
    render(
      <CoreProviders queryClient={queryClient} themed={false}>
        <div data-testid="child">content</div>
      </CoreProviders>,
    );
    expect(screen.getByTestId("config-provider")).toBeInTheDocument();
    expect(screen.queryByTestId("theme-provider")).not.toBeInTheDocument();
    expect(screen.queryByTestId("happy-provider")).not.toBeInTheDocument();
  });
});

describe("StaticCoreProviders", () => {
  it("renders Query and UI providers without theme infrastructure", () => {
    render(
      <StaticCoreProviders queryClient={queryClient} configProviderProps={{ componentSize: "small" }}>
        <div data-testid="static-child">content</div>
      </StaticCoreProviders>,
    );
    expect(screen.getByTestId("static-child")).toBeInTheDocument();
    expect(screen.getByTestId("config-provider")).toBeInTheDocument();
    expect(screen.queryByTestId("theme-provider")).not.toBeInTheDocument();
  });
});

describe("AppProviders", () => {
  const MockAppWrapper = ({ children }: { children: ReactNode }) => <div data-testid="app-wrapper">{children}</div>;

  it("renders children inside AppWrapper", () => {
    render(
      <AppProviders queryClient={queryClient} AppWrapper={MockAppWrapper}>
        <div data-testid="child">content</div>
      </AppProviders>,
    );
    expect(screen.getByTestId("app-wrapper")).toBeInTheDocument();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("wraps with ProgressProvider by default", () => {
    render(
      <AppProviders queryClient={queryClient} AppWrapper={MockAppWrapper}>
        <div>content</div>
      </AppProviders>,
    );
    expect(screen.getByTestId("progress-provider")).toBeInTheDocument();
  });

  it("skips ProgressProvider when progressBar=false", () => {
    render(
      <AppProviders queryClient={queryClient} AppWrapper={MockAppWrapper} progressBar={false}>
        <div>content</div>
      </AppProviders>,
    );
    expect(screen.queryByTestId("progress-provider")).not.toBeInTheDocument();
  });

  it("renders extraProviders before children", () => {
    render(
      <AppProviders queryClient={queryClient} AppWrapper={MockAppWrapper} extraProviders={<div data-testid="extra-provider">extra</div>}>
        <div data-testid="child">content</div>
      </AppProviders>,
    );
    expect(screen.getByTestId("extra-provider")).toBeInTheDocument();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });
});
