import { render, screen } from "@testing-library/react";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./Card";

describe("Card", () => {
  it("exposes stable compound anatomy while preserving simple children", () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Workspace</CardTitle>
          <CardDescription>Recent project activity</CardDescription>
          <CardAction>Manage</CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText("Workspace")).toBeVisible();
    for (const slot of ["card", "card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"])
      expect(container.querySelector(`[data-od-slot="${slot}"]`)).toBeInTheDocument();
  });
});
