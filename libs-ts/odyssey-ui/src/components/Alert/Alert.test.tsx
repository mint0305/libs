import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Alert, AlertDescription, AlertTitle } from "./Alert";

it("announces feedback with its semantic tone", async () => {
  const { container } = render(
    <Alert tone="warning">
      <AlertTitle>连接异常</AlertTitle>
      <AlertDescription>正在重试</AlertDescription>
    </Alert>,
  );
  expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "warning");
  expect(await axe(container)).toHaveNoViolations();
});
