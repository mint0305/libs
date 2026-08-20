import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WithTableCard } from "../WithTableCard";

describe("WithTableCard", () => {
  it("renders children without card when wrapCard is false and no title/extra", () => {
    const { container } = render(
      <WithTableCard wrapCard={false}>
        <div data-testid="table">Test Table</div>
      </WithTableCard>,
    );

    expect(container.querySelector('[data-testid="table"]')).toBeTruthy();
    expect(container.querySelector(".ant-card")).toBeFalsy();
  });

  it("renders with card when wrapCard is true", () => {
    const { container } = render(
      <WithTableCard wrapCard title="Test Title">
        <div data-testid="table">Test Table</div>
      </WithTableCard>,
    );

    expect(container.querySelector(".ant-card")).toBeTruthy();
    expect(container.querySelector(".ant-card-head-title")?.textContent).toBe("Test Title");
  });

  it("renders with card when title is provided", () => {
    const { container } = render(
      <WithTableCard title="My Table">
        <div>Test</div>
      </WithTableCard>,
    );

    expect(container.querySelector(".ant-card")).toBeTruthy();
    expect(container.querySelector(".ant-card-head-title")?.textContent).toBe("My Table");
  });

  it("renders with card when extra is provided", () => {
    const { container } = render(
      <WithTableCard extra={<button type="button">Extra Button</button>}>
        <div>Test</div>
      </WithTableCard>,
    );

    expect(container.querySelector(".ant-card")).toBeTruthy();
    expect(container.querySelector("button")?.textContent).toBe("Extra Button");
  });

  it("passes cardProps to Card component", () => {
    const { container } = render(
      <WithTableCard wrapCard cardProps={{ className: "custom-card" }}>
        <div>Test</div>
      </WithTableCard>,
    );

    expect(container.querySelector(".ant-card.custom-card")).toBeTruthy();
  });
});
