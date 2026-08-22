import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OdysseyProvider } from "../../OdysseyProvider";
import { Button } from "../Button/Button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "./Drawer";

it("renders in the provider portal and closes with Escape", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <OdysseyProvider>
      <Drawer>
        <DrawerTrigger render={<Button>设置</Button>} />
        <DrawerContent>
          <DrawerTitle>工作台设置</DrawerTitle>
          <DrawerClose render={<Button>完成</Button>} />
        </DrawerContent>
      </Drawer>
    </OdysseyProvider>,
  );
  await user.click(screen.getByRole("button", { name: "设置" }));
  expect(container.querySelector("[data-od-portal-host] [data-od-slot='drawer-popup']")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(screen.queryByText("工作台设置")).not.toBeInTheDocument();
});
