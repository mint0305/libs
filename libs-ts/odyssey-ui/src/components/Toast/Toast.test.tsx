import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../Button/Button";
import { ToastProvider, useToast } from "./Toast";

function Fixture() {
  const toast = useToast();
  return <Button onClick={() => toast.show({ title: "保存成功", description: "内容已经同步" })}>通知</Button>;
}

describe("Toast", () => {
  it("announces and dismisses notifications", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Fixture />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "通知" }));
    expect(screen.getByText("保存成功")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "关闭通知" }));
    expect(screen.queryByText("保存成功")).not.toBeInTheDocument();
  });
});
