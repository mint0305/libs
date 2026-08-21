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
    expect(root).toHaveAttribute("data-od-theme", "system");
    expect(root).toHaveAttribute("data-od-density", "comfortable");
    expect(root).toHaveAttribute("data-od-preset", "balanced");
  });

  it("maps typed token overrides to CSS variables", () => {
    const { container } = render(
      <OdysseyProvider preset="soft" tokens={{ global: { primary: "hotpink" }, components: { dialog: { maxWidth: "42rem" } } }}>
        content
      </OdysseyProvider>,
    );
    const root = container.querySelector<HTMLElement>("[data-od-root]");
    expect(root).toHaveAttribute("data-od-preset", "soft");
    expect(root?.style.getPropertyValue("--od-primary")).toBe("hotpink");
    expect(root?.style.getPropertyValue("--od-dialog-max-width")).toBe("42rem");
  });

  it("keeps portals inside the matching nested provider", () => {
    const { container } = render(
      <OdysseyProvider theme="light">
        <OdysseyProvider theme="dark" density="compact">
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
