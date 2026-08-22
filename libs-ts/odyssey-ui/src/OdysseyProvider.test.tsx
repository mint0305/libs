import { render, screen } from "@testing-library/react";
import { Dialog, DialogContent, DialogTitle } from "./components/Dialog";
import { OdysseyProvider } from "./OdysseyProvider";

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
});
