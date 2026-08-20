import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PermissionGuard } from "./PermissionGuard";

describe("PermissionGuard", () => {
  it("renders children (passthrough implementation)", () => {
    render(
      <PermissionGuard code="test-permission">
        <span data-testid="guarded-content">Protected Content</span>
      </PermissionGuard>,
    );
    expect(screen.getByTestId("guarded-content")).toHaveTextContent("Protected Content");
  });
});
