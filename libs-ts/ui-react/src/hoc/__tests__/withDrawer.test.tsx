import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { withDrawer } from "../withDrawer";

vi.mock("../../components/Drawer", () => {
  const DrawerMock = ({ children, title }: { children?: React.ReactNode; title?: string }) => (
    <div data-testid="mock-drawer" data-title={typeof title === "string" ? title : ""}>
      {children}
    </div>
  );
  return { Drawer: DrawerMock };
});

const TestComponent = ({ data }: { data: string }) => <div data-testid="inner">{data}</div>;
TestComponent.displayName = "TestComponent";

const WrappedComponent = withDrawer(TestComponent);

describe("withDrawer", () => {
  it("renders inner component inside drawer", () => {
    render(<WrappedComponent data="test" title="Drawer Title" />);
    expect(screen.getByTestId("mock-drawer")).toBeInTheDocument();
    expect(screen.getByTestId("inner").textContent).toBe("test");
  });

  it("sets displayName correctly", () => {
    expect(WrappedComponent.displayName).toBe("withDrawer(TestComponent)");
  });

  it("does not leak drawer props to inner component", () => {
    render(<WrappedComponent data="test" title="Title" trigger={<span>trigger</span>} />);
    const inner = screen.getByTestId("inner");
    expect(inner.getAttribute("title")).toBeNull();
    expect(inner.getAttribute("trigger")).toBeNull();
  });
});
