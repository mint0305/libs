import { render, screen, waitFor } from "@testing-library/react";
import type { CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { Dialog, DialogContent, DialogTitle } from "./components/Dialog";
import { OdysseyProvider, useOdysseyTokens } from "./OdysseyProvider";

function TokenProbe({ name = "token" }: { name?: string }) {
  const tokens = useOdysseyTokens();
  return <output aria-label={name}>{tokens?.background ?? "unavailable"}</output>;
}

describe("OdysseyProvider", () => {
  it("applies explicit theme and density defaults", () => {
    const { container } = render(
      <OdysseyProvider>
        <span>content</span>
      </OdysseyProvider>,
    );
    const root = container.querySelector("[data-od-root]");
    expect(root).toHaveAttribute("data-od-color-scheme", "system");
    expect(root).toHaveAttribute("data-od-theme", "system");
    expect(root).toHaveAttribute("data-od-density", "comfortable");
    expect(root).toHaveAttribute("data-od-preset", "default");
    expect(root?.getAttribute("style")).toBeNull();
  });

  it("switches arbitrary compiled preset names without inline token state", () => {
    const { container, rerender } = render(<OdysseyProvider preset="brand-a">content</OdysseyProvider>);
    const root = container.querySelector<HTMLElement>("[data-od-root]");
    expect(root).toHaveAttribute("data-od-preset", "brand-a");
    expect(root?.getAttribute("style")).toBeNull();

    rerender(<OdysseyProvider preset="brand-b">content</OdysseyProvider>);
    expect(root).toHaveAttribute("data-od-preset", "brand-b");
    expect(root?.getAttribute("style")).toBeNull();
  });

  it("keeps portals inside the matching nested provider", () => {
    const { container } = render(
      <OdysseyProvider colorScheme="light">
        <OdysseyProvider colorScheme="dark" density="compact">
          <Dialog defaultOpen>
            <DialogContent>
              <DialogTitle>Nested dialog</DialogTitle>content
            </DialogContent>
          </Dialog>
        </OdysseyProvider>
      </OdysseyProvider>,
    );
    const dialog = screen.getByRole("dialog", { name: "Nested dialog" });
    const portalHost = dialog.closest("[data-od-portal-host]");
    expect(portalHost).toBeInTheDocument();
    expect(portalHost?.parentElement).toHaveAttribute("data-od-theme", "dark");
    expect(portalHost?.parentElement).toHaveAttribute("data-od-density", "compact");
    expect(container.contains(dialog)).toBe(true);
  });

  it("reads final token values and follows provider updates", async () => {
    const first = { "--od-background": "#123456" } as CSSProperties;
    const second = { "--od-background": "#abcdef" } as CSSProperties;
    const { rerender } = render(
      <OdysseyProvider colorScheme="light" style={first}>
        <TokenProbe />
      </OdysseyProvider>,
    );
    await waitFor(() => expect(screen.getByRole("status", { name: "token" })).toHaveTextContent("#123456"));

    rerender(
      <OdysseyProvider colorScheme="dark" style={second}>
        <TokenProbe />
      </OdysseyProvider>,
    );
    await waitFor(() => expect(screen.getByRole("status", { name: "token" })).toHaveTextContent("#abcdef"));
  });

  it("reads tokens from the nearest nested provider", async () => {
    render(
      <OdysseyProvider style={{ "--od-background": "outer" } as CSSProperties}>
        <TokenProbe name="outer-token" />
        <OdysseyProvider style={{ "--od-background": "inner" } as CSSProperties}>
          <TokenProbe name="inner-token" />
        </OdysseyProvider>
      </OdysseyProvider>,
    );
    await waitFor(() => expect(screen.getByRole("status", { name: "outer-token" })).toHaveTextContent("outer"));
    await waitFor(() => expect(screen.getByRole("status", { name: "inner-token" })).toHaveTextContent("inner"));
  });

  it("returns no computed values during server rendering", () => {
    const html = renderToString(
      <OdysseyProvider>
        <TokenProbe />
      </OdysseyProvider>,
    );
    expect(html).toContain("unavailable");
  });

  it("subscribes to system color scheme changes", async () => {
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const matchMedia = vi.fn(() => ({ addEventListener, matches: false, removeEventListener }));
    vi.stubGlobal("matchMedia", matchMedia);

    const { unmount } = render(
      <OdysseyProvider colorScheme="system" style={{ "--od-background": "system" } as CSSProperties}>
        <TokenProbe />
      </OdysseyProvider>,
    );
    await waitFor(() => expect(addEventListener).toHaveBeenCalledWith("change", expect.any(Function)));
    unmount();
    vi.unstubAllGlobals();
    expect(matchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
    expect(removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});
