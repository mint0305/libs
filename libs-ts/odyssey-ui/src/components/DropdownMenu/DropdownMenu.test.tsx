import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OdysseyProvider } from "../../OdysseyProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";

describe("DropdownMenu", () => {
  it("supports keyboard selection and restores focus", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <OdysseyProvider>
        <DropdownMenu>
          <DropdownMenuTrigger>设置</DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuPositioner>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={onClick}>个人资料</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPositioner>
          </DropdownMenuPortal>
        </DropdownMenu>
      </OdysseyProvider>,
    );
    const trigger = screen.getByRole("button", { name: "设置" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveFocus();
  });

  it("opens a labeled radio group without violating Base UI context", async () => {
    const user = userEvent.setup();
    render(
      <OdysseyProvider>
        <DropdownMenu>
          <DropdownMenuTrigger>主题</DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuPositioner>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup value="system">
                  <DropdownMenuGroupLabel>显示模式</DropdownMenuGroupLabel>
                  <DropdownMenuRadioItem value="system">跟随系统</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenuPositioner>
          </DropdownMenuPortal>
        </DropdownMenu>
      </OdysseyProvider>,
    );

    const trigger = screen.getByRole("button", { name: "主题" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByText("显示模式")).toBeVisible();
    expect(screen.getByRole("menuitemradio", { name: "跟随系统" })).toHaveAttribute("aria-checked", "true");
  });
});
