import { type RenderOptions, render } from "@testing-library/react";
import type { ReactElement } from "react";

/**
 * Custom render for tests that need common providers.
 * Extend this as needed (ConfigProvider, App, etc.).
 */
export const renderWithProviders = (ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) => {
  return render(ui, { ...options });
};
