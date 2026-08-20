import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useShellTheme } from "../shell/ShellThemeContext";
import { useAppThemeStore } from "./store";

beforeEach(() => {
  useAppThemeStore.setState({
    compact: false,
    preset: "default",
    availablePresets: ["default", "dark", "cartoon", "mui"],
    _defaultsApplied: false,
  });
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  vi.restoreAllMocks();
});

import { ThemeProvider } from "./provider";

describe("ThemeProvider", () => {
  it("renders children", () => {
    render(
      <ThemeProvider>
        <div data-testid="child">hello</div>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("syncs document theme class when preset is dark", () => {
    useAppThemeStore.getState().setPreset("dark");
    render(
      <ThemeProvider>
        <div>child</div>
      </ThemeProvider>,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("syncs document theme class as light for default preset", () => {
    render(
      <ThemeProvider>
        <div>child</div>
      </ThemeProvider>,
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("provides ShellThemeContext to children", () => {
    useAppThemeStore.getState().setPreset("dark");

    const Consumer = () => {
      const { dark, compact } = useShellTheme();
      return (
        <div>
          <span data-testid="dark">{String(dark)}</span>
          <span data-testid="compact">{String(compact)}</span>
        </div>
      );
    };

    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("dark").textContent).toBe("true");
    expect(screen.getByTestId("compact").textContent).toBe("false");
  });

  it("applies defaults when no persisted data exists", () => {
    render(
      <ThemeProvider themeDefaults={{ compact: true, preset: "cartoon" }}>
        <div>child</div>
      </ThemeProvider>,
    );

    expect(useAppThemeStore.getState()._defaultsApplied).toBe(true);
    expect(useAppThemeStore.getState().compact).toBe(true);
    expect(useAppThemeStore.getState().preset).toBe("cartoon");
  });
});
