import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../Button/Button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./Dialog";

describe("Dialog", () => {
  it("opens, labels content, and returns focus after closing", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger render={<Button>打开</Button>} />
        <DialogContent>
          <DialogTitle>保存设置</DialogTitle>
          <DialogDescription>确认保存当前设置</DialogDescription>
          设置内容
          <DialogClose render={<Button>取消</Button>} />
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "打开" });
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "保存设置" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
