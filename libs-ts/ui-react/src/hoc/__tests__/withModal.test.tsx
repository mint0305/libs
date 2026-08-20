import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { withModal } from "../withModal";

vi.mock("../../components/Modal", () => {
  const ModalMock = ({ children, title }: { children?: React.ReactNode; title?: string }) => (
    <div data-testid="mock-modal" data-title={typeof title === "string" ? title : ""}>
      {children}
    </div>
  );
  return { Modal: ModalMock };
});

const TestComponent = ({ value }: { value: number }) => <div data-testid="inner">{value}</div>;
TestComponent.displayName = "TestComponent";

const WrappedComponent = withModal(TestComponent);

describe("withModal", () => {
  it("renders inner component inside modal", () => {
    render(<WrappedComponent value={42} title="Modal Title" />);
    expect(screen.getByTestId("mock-modal")).toBeInTheDocument();
    expect(screen.getByTestId("inner").textContent).toBe("42");
  });

  it("sets displayName correctly", () => {
    expect(WrappedComponent.displayName).toBe("withModal(TestComponent)");
  });

  it("does not leak modal props to inner component", () => {
    render(<WrappedComponent value={1} title="Title" trigger={<span>trigger</span>} />);
    const inner = screen.getByTestId("inner");
    expect(inner.getAttribute("title")).toBeNull();
  });
});
