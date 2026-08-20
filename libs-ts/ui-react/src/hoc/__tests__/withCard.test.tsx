import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { withCard } from "../withCard";

vi.mock("antd", async (importOriginal) => {
  const actual = await importOriginal<typeof import("antd")>();
  return {
    ...actual,
    Card: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
      <div data-testid="ant-card" data-title={typeof title === "string" ? title : ""}>
        {children}
      </div>
    ),
  };
});

const TestComponent = ({ message }: { message: string }) => <div data-testid="inner">{message}</div>;
TestComponent.displayName = "TestComponent";

const WrappedComponent = withCard(TestComponent);

describe("withCard", () => {
  it("renders inner component without card when no title/extra/wrapCard", () => {
    render(<WrappedComponent message="hello" />);
    expect(screen.getByTestId("inner").textContent).toBe("hello");
    expect(screen.queryByTestId("ant-card")).toBeNull();
  });

  it("wraps with card when title is provided", () => {
    render(<WrappedComponent message="hello" title="Card Title" />);
    expect(screen.getByTestId("ant-card")).toBeInTheDocument();
    expect(screen.getByTestId("inner").textContent).toBe("hello");
  });

  it("wraps with card when extra is provided", () => {
    render(<WrappedComponent message="hello" extra={<span>extra</span>} />);
    expect(screen.getByTestId("ant-card")).toBeInTheDocument();
  });

  it("wraps with card when wrapCard is true", () => {
    render(<WrappedComponent message="hello" wrapCard />);
    expect(screen.getByTestId("ant-card")).toBeInTheDocument();
  });

  it("does not leak card props to inner component", () => {
    render(<WrappedComponent message="hello" title="Title" />);
    const inner = screen.getByTestId("inner");
    expect(inner.getAttribute("title")).toBeNull();
    expect(inner.getAttribute("wrapCard")).toBeNull();
  });
});
