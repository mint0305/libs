import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppThemeContext } from "./context";
import type { AppThemeContextValue } from "./types";

vi.mock("@libs/ui", () => ({
  ConfigProvider: ({ children, theme }: any) => (
    <div data-testid="mock-config-provider" data-algorithm={JSON.stringify(theme?.algorithm)}>
      {children}
    </div>
  ),
  theme: {
    darkAlgorithm: "dark-algo",
    compactAlgorithm: "compact-algo",
  },
  defaultThemeConfig: () => ({}),
  darkThemeConfig: () => ({}),
  blossomThemeConfig: () => ({}),
  bootstrapThemeConfig: () => ({}),
  glassThemeConfig: () => ({}),
  larkThemeConfig: () => ({}),
  sereneThemeConfig: () => ({}),
  shadcnThemeConfig: () => ({}),
  v4ThemeConfig: () => ({}),
  useCartoonStyles: () => ({ styles: { progressTrack: "mock-cartoon-progress" } }),
  cartoonThemeConfig: () => ({
    theme: {
      token: { colorPrimary: "#225555", colorBorder: "#225555" },
      components: { Tooltip: { borderRadius: 6 } },
    },
  }),
  useMuiStyles: () => ({ styles: { buttonIcon: "mock-btn-icon", input: "mock-input", inputAffixWrapper: "mock-affix", selectSelector: "mock-select" } }),
  muiThemeConfig: () => ({
    theme: {
      token: { colorPrimary: "#1976d2" },
    },
    wave: { disabled: true },
  }),
  useGeekStyles: () => ({ styles: { modalContainer: "mock-geek-modal" } }),
  geekThemeConfig: () => ({
    theme: {
      token: { colorPrimary: "#39ff14" },
    },
  }),
  useIllustrationStyles: () => ({ styles: { buttonRoot: "mock-illustration-btn" } }),
  illustrationThemeConfig: () => ({
    theme: {
      token: { colorPrimary: "#52C41A" },
    },
  }),
  useBootstrapStyles: () => ({ styles: {} }),
  useGlassStyles: () => ({ styles: {} }),
  useShadcnStyles: () => ({ styles: {} }),
}));

import { ThemedConfigProvider } from "./ThemedConfigProvider";

const createContextValue = (preset: string, compact: boolean): AppThemeContextValue => ({
  dark: preset === "dark",
  compact,
  happyWork: false,
  preset: preset as AppThemeContextValue["preset"],
  setPreset: vi.fn(),
  setCompact: vi.fn(),
  toggleCompact: vi.fn(),
  setHappyWork: vi.fn(),
  toggleHappyWork: vi.fn(),
});

const renderWithTheme = (preset: string, compact: boolean, theme?: any) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppThemeContext.Provider value={createContextValue(preset, compact)}>{children}</AppThemeContext.Provider>
  );
  return render(
    <ThemedConfigProvider theme={theme}>
      <div data-testid="child">content</div>
    </ThemedConfigProvider>,
    { wrapper },
  );
};

describe("ThemedConfigProvider", () => {
  it("renders children inside ConfigProvider", () => {
    renderWithTheme("default", false);
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("includes darkAlgorithm when preset is dark", () => {
    renderWithTheme("dark", false);
    const provider = screen.getByTestId("mock-config-provider");
    const algorithm = JSON.parse(provider.getAttribute("data-algorithm")!);
    expect(algorithm).toContain("dark-algo");
  });

  it("includes compactAlgorithm when compact=true", () => {
    renderWithTheme("default", true);
    const provider = screen.getByTestId("mock-config-provider");
    const algorithm = JSON.parse(provider.getAttribute("data-algorithm")!);
    expect(algorithm).toContain("compact-algo");
  });

  it("merges external theme algorithm with generated ones", () => {
    renderWithTheme("dark", false, { algorithm: "custom-algo" });
    const provider = screen.getByTestId("mock-config-provider");
    const algorithm = JSON.parse(provider.getAttribute("data-algorithm")!);
    expect(algorithm).toContain("dark-algo");
    expect(algorithm).toContain("custom-algo");
  });
});
